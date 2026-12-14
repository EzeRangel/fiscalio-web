# Handoff: persistir `Source` y consentimiento de marketing en la waitlist

**Fecha:** 2026-12-08
**Repo:** `fiscalio-web`
**Para:** agente frontend / full-stack que implemente el cambio
**Estado:** Fase A y Fase B implementadas. Pendiente verificación manual de los flujos antes de desplegar.

## Contexto

La campaña de beta de diciembre dejó dos problemas de datos:

1. `saveToWaitlist` solo guarda `Email` y `Created at`. El `source` que llega por query param se usa para elegir el copy y la plantilla del correo, pero **nunca se persiste**. Por eso hay leads “sin cohorte” que no se pueden atribuir.
2. El formulario no captura consentimiento para marketing. Resend exige opt-in explícito para broadcasts; sin esto no se puede nutrir la lista sin arriesgar la cuenta.

**Objetivo:** persistir `Source` y un consentimiento de marketing opcional (checkbox desmarcado) en cada alta, con fecha, texto exacto y versión del aviso, sin romper los flujos actuales.

## Decisiones cerradas

| Tema | Decisión |
|---|---|
| Entidad | **Lead**. La tabla `Waitlist` conserva su nombre por compatibilidad; es un nombre legado. |
| `source` | Clave de atribución de campaña/contenido. La calculadora y su CTA usan `calculadora_resico`; el diálogo sin source usa `direct`. |
| Consentimiento | Opt-in explícito y opcional. Solicitar el PDF, la guía o la plantilla **no** es consentimiento de marketing. |
| Evidencia | `Consent marketing`, `Consent date`, `Consent text` y `Consent version`. |
| Suscripción | Vive en Resend. Airtable guarda evidencia y datos del Lead, no el estado de suscripción. |
| Aviso | Página local `/privacidad`, creada por Ezequiel. Sin variable de entorno por ahora. |
| Checkbox | Componente shadcn/Radix, desmarcado por defecto, link al aviso fuera del `<label>`. |
| Deduplicación | Fuera de alcance. Cada envío crea una fila; Resend deduplica por email. |
| `Status` / `Unsubscribed at` | Existen en Airtable, pero este cambio no los escribe. Son campos de ops. |

## Alcance

### Fase A — Atribución (desplegable ya)

- `lib/waitlist-source.ts`: cambiar el fallback por defecto de `"calculator"` a `"direct"`.
- `components/waitlist-cta.tsx`: usar `calculadora_resico` como fallback del CTA de la calculadora.
- `lib/airtable.ts`: renombrar `saveToWaitlist` → `saveLead` y `WaitlistInput` → `LeadInput`; persistir `Source`.
- `actions/signupWaitlist.ts`: sanitizar `source` una sola vez y pasarlo a `saveLead`.
- `actions/sendTaxReport.ts`: persistir `source: "calculadora_resico"`.
- `lib/consent.ts`: texto, versión y URL del aviso en un módulo cliente-seguro. Se crea en Fase A para que `saveLead` compile; la UI lo consume en Fase B.

### Fase B — Consentimiento (bloqueada hasta que existan `Consent version` y `/privacidad`)

- `components/ui/checkbox.tsx`: componente shadcn/Radix.
- `components/waitlist-dialog.tsx`: checkbox, copy nuevo y envío de `marketingConsent`.
- `components/tax-calculator/send-report-dialog.tsx`: mismo checkbox y copy.
- `components/tax-calculator/inline-report-form.tsx`: mismo checkbox y copy.
- `components/footer.tsx`: link a `/privacidad`.
- `actions/signupWaitlist.ts` y `actions/sendTaxReport.ts`: ya preparados en Fase A; la UI empieza a enviar `marketingConsent`.
- `lib/airtable.ts`: la escritura de consentimiento ya está implementada en Fase A; se activa cuando la UI envía el boolean.

### No incluye

- Importar contactos a Resend, crear segmentos/topics ni mandar el correo de re-permiso.
- Doble opt-in.
- Backfill de `source` o consentimiento para registros históricos.
- Deduplicación de emails.
- Escribir `Status` o `Unsubscribed at`.
- Renombrar la tabla `Waitlist` de Airtable.
- Redactar el texto legal de `/privacidad`.
- Cambios al correo de confirmación (salvo que se pida).

## Bloqueos y dependencias (resolver antes de mergear la Fase B)

1. **Campo `Consent version`.** La tabla `Waitlist` debe tener `Consent version` como Single line text. El token actual no puede crear campos por API; lo crea Ezequiel/ops desde la UI. Sin este campo, `create` falla con `UNKNOWN_FIELD_NAME`.
2. **Página `/privacidad`.** Creada a partir de `docs/aviso-privacidad.txt`, con la versión `CONSENT_VERSION` visible. Si el texto legal cambia, actualizar ambos.
3. **Tipos de Airtable confirmados.** `Source` Single line text, `Consent marketing` Checkbox, `Consent date` Date (include time), `Consent text` Long text, `Status` Single select, `Unsubscribed at` Date. No renombrar `Email` ni `Created at` (`Created at` lleva espacio).
4. **Sin sincronización con Resend.** No inferir bajas desde Airtable ni consentimiento desde Resend. La suscripción se gestiona en Resend.

## Modelo de datos

| Campo Airtable | Tipo | Fase | Cuándo se escribe | Ejemplo |
|---|---|---|---|---|
| `Email` | Email | A/B | Siempre | `lead@example.com` |
| `Created at` | Single line text | A/B | Siempre | `2026-12-08` |
| `Source` | Single line text | A | Siempre | `blog_exportacion_servicios` |
| `Consent marketing` | Checkbox | B | Siempre que `marketingConsent` esté presente | `true` / `false` |
| `Consent date` | Date (include time) | B | Solo si `true` | `2026-12-08T18:30:00.000Z` |
| `Consent text` | Long text | B | Solo si `true` | Texto exacto del checkbox |
| `Consent version` | Single line text | B | Solo si `true` | `2026-12-08` |
| `Status` | Single select | — | No se escribe | `waitlist` |
| `Unsubscribed at` | Date | — | No se escribe | — |

`Created at` es un string `YYYY-MM-DD`; no cambiarlo. `Consent date` sí es fecha con hora, en ISO UTC.

## Contrato de evidencia

- El cliente solo envía un boolean (`marketingConsent`). **Nunca** envía texto ni versión.
- `saveLead` deriva `Consent text` y `Consent version` de `lib/consent.ts`; así el texto guardado es exactamente el que vio la persona.
- `Consent text` es el texto visible del checkbox, no el microcopy que lo acompaña.
- Si `marketingConsent` es `true` pero el texto o la versión están vacíos, se escribe `Consent marketing = false` y se loguea; nunca se registra consentimiento sin evidencia.
- Desmarcar la casilla en un alta posterior **no revoca** un consentimiento anterior. La revocación es una baja explícita y vive en Resend.
- Una fila con `Consent marketing = true` es evidencia de consentimiento aunque existan filas posteriores con `false`. Al exportar a Resend, se deduplica por email y se respeta la baja de Resend.

## Mapa de archivos y cambios

### Fase A

#### 1. `lib/waitlist-source.ts`

Cambiar el fallback por defecto:

```ts
const SOURCE_PATTERN = /^[a-z0-9_]{1,64}$/;

export function resolveWaitlistSource(
  value: string | string[] | undefined,
  fallback = "direct",
): string {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate) return fallback;
  return SOURCE_PATTERN.test(candidate) ? candidate : fallback;
}
```

Hoy el único caller que depende del default es `components/waitlist-cta.tsx`; se actualiza en el paso 2.

#### 2. `components/waitlist-cta.tsx`

El CTA solo se monta en la calculadora. Debe usar `calculadora_resico`, no el viejo `"calculator"`. El copy no cambia: `CONTEXTUAL_COPY` no tiene una entrada para `calculadora_resico`, así que sigue usando el fallback genérico; solo cambia la atribución.

```tsx
function CtaWithSource() {
  const params = useSearchParams();

  return (
    <CtaLink
      source={resolveWaitlistSource(
        params.get("source") ?? undefined,
        "calculadora_resico",
      )}
    />
  );
}

export function WaitlistCta() {
  return (
    <Suspense fallback={<CtaLink source="calculadora_resico" />}>
      <CtaWithSource />
    </Suspense>
  );
}
```

#### 3. `lib/airtable.ts`

Renombrar la función y el tipo. Mantener `configureAirtable`, `formatDate` y el estilo de callback.

```ts
import airtable from "airtable";
import { AIRTABLE_ACCESS_TOKEN, AIRTABLE_BASE } from "./constants";
import { CONSENT_VERSION, MARKETING_CONSENT_TEXT } from "./consent";

const LEADS_TABLE = "Waitlist";

interface LeadInput {
  email: string;
  source: string;
  marketingConsent?: boolean;
}

export async function saveLead(input: LeadInput): Promise<string> {
  const base = configureAirtable();
  if (!base) {
    throw new Error("No fue posible configurar la base de datos de leads.");
  }

  const date = new Date();
  const fields: Record<string, unknown> = {
    Email: input.email,
    "Created at": formatDate(date, "YYYY-MM-DD"),
    Source: input.source,
  };

  if (input.marketingConsent !== undefined) {
    const hasConsentEvidence = Boolean(
      input.marketingConsent &&
        MARKETING_CONSENT_TEXT &&
        CONSENT_VERSION,
    );

    fields["Consent marketing"] = hasConsentEvidence;

    if (input.marketingConsent && !hasConsentEvidence) {
      console.error(
        "Consentimiento de marketing sin texto o versión; se registra como false.",
      );
    }

    if (hasConsentEvidence) {
      fields["Consent date"] = date.toISOString();
      fields["Consent text"] = MARKETING_CONSENT_TEXT;
      fields["Consent version"] = CONSENT_VERSION;
    }
  }

  return new Promise<string>((resolve, reject) => {
    base(LEADS_TABLE).create(fields, (err, record) => {
      if (err || !record) {
        console.error("Error al guardar en Airtable:", err);
        reject(err || new Error("No se pudo crear el registro en la lista de espera."));
        return;
      }

      resolve(record.getId());
    });
  });
}
```

Notas:

- En Fase A los llamadores no pasan `marketingConsent`; no se escriben campos de consentimiento.
- En Fase B los formularios siempre pasan un boolean; se escribe `Consent marketing` y, solo si es `true`, fecha, texto y versión.
- Sin comentarios en el código (convención del repo).

#### 4. `actions/signupWaitlist.ts`

- Importar `resolveWaitlistSource` y `saveLead`.
- Extender `SignupWaitlistRequest` con `marketingConsent?: boolean`.
- Sanitizar el `source` una sola vez y usarlo tanto para la plantilla como para Airtable.

```ts
const source = resolveWaitlistSource(params.source, "direct");

const record = await saveLead({
  email: params.email,
  source,
  marketingConsent: params.marketingConsent,
});

const isExportSource = source === "blog_exportacion_servicios";
```

Mantener `await delay(2)` y el try/catch de Resend tal como están.

#### 5. `actions/sendTaxReport.ts`

- Agregar `marketingConsent?: boolean` a `SendTaxReportRequest`.
- Cambiar la llamada:

```ts
await saveLead({
  email: params.email,
  source: "calculadora_resico",
  marketingConsent: params.marketingConsent,
});
```

Los dos formularios de la calculadora pasan `marketingConsent` en Fase B; en Fase A el campo queda `undefined` y no se escribe consentimiento.

#### 6. `lib/consent.ts`

Módulo cliente-seguro. **No** agregar estas constantes a `lib/constants.ts`, que contiene secretos de servidor.

```ts
export const MARKETING_CONSENT_TEXT =
  "Sí, quiero recibir correos de marketing de Fiscalio (novedades, guías y contenido). Puedo darme de baja cuando quiera.";

export const CONSENT_VERSION = "2026-12-08";

export const PRIVACY_URL = "/privacidad";
```

`CONSENT_VERSION` debe coincidir con la fecha de “última actualización” que muestre `/privacidad`. Cuando el aviso cambie, se actualizan ambos.

### Fase B

#### 7. `components/ui/checkbox.tsx`

Agregar el componente shadcn (new-york) usando `@radix-ui/react-checkbox`, el icono `Check` de `lucide-react` y `cn` de `@/lib/utils`. No existe hoy; el paquete de Radix ya está instalado.

#### 8. `components/waitlist-dialog.tsx`

- Importar `useState`, `Link`, `resolveWaitlistSource`, `Checkbox`, `MARKETING_CONSENT_TEXT` y `PRIVACY_URL`.
- Sanitizar el source con fallback explícito:

```ts
const source = resolveWaitlistSource(searchParams.get("source") ?? undefined, "direct");
```

- Estado del checkbox:

```ts
const [marketingConsent, setMarketingConsent] = useState(false);
```

- Pasar el valor al action:

```ts
const response = await signupWaitlist({
  email: formElements.email.value,
  source,
  marketingConsent,
});
```

- Agregar el checkbox entre el input de email y el botón de submit:

```tsx
<div className="flex items-start gap-3">
  <Checkbox
    id="waitlist-marketing-consent"
    checked={marketingConsent}
    onCheckedChange={(value) => setMarketingConsent(value === true)}
    disabled={isPending}
    className="mt-0.5"
  />
  <div className="text-[11px] leading-relaxed text-muted-foreground">
    <label htmlFor="waitlist-marketing-consent" className="cursor-pointer">
      {MARKETING_CONSENT_TEXT}
    </label>{" "}
    <Link
      href={PRIVACY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2"
    >
      Aviso de privacidad
    </Link>
  </div>
</div>
```

- El checkbox es **opcional y desmarcado por defecto**. No usar `required`.
- El link va **fuera** del `<label>` para que abrir el aviso no marque el consentimiento.
- Deshabilitar el checkbox mientras `isPending`.
- Resetear `marketingConsent` a `false` cuando el diálogo se cierre, para que un cierre y reapertura no conserve una casilla marcada.
- Agregar `marketing_consent: marketingConsent` al evento `waitlist_signup` de GA.
- Actualizar el microcopy (ver sección de copy).

#### 9. `components/tax-calculator/send-report-dialog.tsx`

- Agregar `const [marketingConsent, setMarketingConsent] = useState(false)`.
- Pasar `marketingConsent` a `sendTaxReport`.
- Agregar el mismo checkbox entre el email y el botón, con `id="report-marketing-consent"`.
- Deshabilitar el checkbox mientras `isPending`.
- Resetear el estado al cerrar el diálogo y al enviar con éxito.
- Agregar `marketing_consent` al evento GA `tax_report_sent`.
- Actualizar el microcopy.

#### 10. `components/tax-calculator/inline-report-form.tsx`

- Agregar el estado y pasarlo a `sendTaxReport`.
- Reestructurar el formulario: el actual `flex flex-col sm:flex-row` se convierte en un contenedor con el email y el botón en una fila, y el checkbox debajo, antes del microcopy.
- Usar `id="inline-marketing-consent"`.
- Deshabilitar el checkbox mientras `isPending`.
- Resetear el estado tras el éxito.
- Agregar `marketing_consent` al evento GA `tax_report_sent`.
- Actualizar el microcopy.

#### 11. `components/footer.tsx`

- Importar `PRIVACY_URL` desde `@/lib/consent`.
- Agregar el link “Aviso de privacidad” en la columna de marca, arriba del copyright:

```tsx
<div className="space-y-2 text-[10px] tracking-tight text-secondary/40">
  <Link
    href={PRIVACY_URL}
    className="block hover:text-white transition-colors uppercase"
  >
    Aviso de privacidad
  </Link>
  <div>© {new Date().getFullYear()} TODOS LOS DERECHOS RESERVADOS</div>
</div>
```

#### 12. `app/privacidad/page.tsx`

- Creada a partir del texto legal provisto por Ezequiel en `docs/aviso-privacidad.txt`; el agente no redactó contenido legal.
- Muestra la versión de `CONSENT_VERSION` en el encabezado y al final del aviso.
- Incluye identidad y domicilio del responsable, datos recabados, finalidades, transferencias, derechos ARCO, revocación, tecnologías de rastreo y cambios al aviso.
- El link del checkbox y el del footer apuntan a esta ruta.

## Copy aprobado

- **Checkbox:** “Sí, quiero recibir correos de marketing de Fiscalio (novedades, guías y contenido). Puedo darme de baja cuando quiera.”
- **Link:** “Aviso de privacidad”.
- **Microcopy del diálogo de waitlist:** “* Recibirás un email de confirmación y acceso a la guía RESICO gratuita. El boletín solo si marcas la casilla.”
- **Microcopy de la calculadora (diálogo e inline):** “* Te enviaremos tu reporte a este correo. Si además quieres recibir novedades y contenido de Fiscalio, marca la casilla de marketing.”
- **Footer:** “Aviso de privacidad”.

El texto guardado en `Consent text` debe ser exactamente el texto del checkbox, no el microcopy.

## Comportamiento y edge cases

- **Sin checkbox (Fase B):** `Consent marketing = false`; no se escriben `Consent date`, `Consent text` ni `Consent version`.
- **Con checkbox:** `true`, fecha ISO UTC, texto exacto y versión.
- **Fase A:** no se escriben campos de consentimiento; solo `Source`.
- **Source válido:** patrón `^[a-z0-9_]{1,64}$`.
- **Source inválido en el diálogo:** `direct`.
- **Source inválido en la calculadora:** `calculadora_resico` (hardcodeado).
- **CTA de la calculadora sin query param:** `calculadora_resico`, no `calculator`.
- **Email duplicado:** se crea otra fila. No se cambia aquí. Una fila `true` sigue siendo evidencia aunque otra fila posterior diga `false`.
- **Revocación:** solo por baja explícita en Resend. Desmarcar la casilla en un alta posterior no revoca.
- **Error de Airtable:** mantener el error genérico actual. Si falla Airtable, no se manda el correo (comportamiento actual).
- **Error de Resend:** no bloquea la escritura en Airtable; el código actual ya loguea y sigue.
- **Registros históricos:** quedan con campos vacíos/false. No inferir consentimiento ni source.
- **`Status` y `Unsubscribed at`:** no se escriben en este cambio.

## Verificación

### Fase A

1. `npm run lint`
2. `npx tsc --noEmit`
3. `npm run build`
4. Prueba manual:
   - `?source=blog_exportacion_servicios` → `Source` persistido y plantilla de exportación correcta.
   - `?source=../../x` → `Source = direct`.
   - `?source=modelo_3_bovedas` → `Source` persistido y copy contextual.
   - Calculadora (dialog e inline) → `Source = calculadora_resico`.
   - CTA de la calculadora → `Source = calculadora_resico`.
   - `download-pdf?id=...` sigue funcionando.
   - El correo de confirmación de Resend sigue saliendo.

### Fase B

1. `npm run lint`
2. `npx tsc --noEmit`
3. `npm run build`
4. Prueba manual:
   - Alta sin checkbox → `Consent marketing = false`, sin fecha/texto/versión.
   - Alta con checkbox → `true`, fecha ISO, texto exacto, versión `2026-12-08`.
   - Calculadora (dialog e inline) → mismo comportamiento.
   - El checkbox aparece en landing, blog, calculadora y novedades.
   - El link abre `/privacidad` en pestaña nueva y no marca la casilla.
   - Cerrar y reabrir el diálogo deja la casilla desmarcada.
   - El footer linkea a `/privacidad`.
   - `Status` y `Unsubscribed at` quedan vacíos.
   - Los eventos GA incluyen `marketing_consent`.

## Definition of Done

### Fase A

- [ ] `saveLead` reemplaza a `saveToWaitlist` y `LeadInput` a `WaitlistInput`.
- [ ] `Source` se persiste en waitlist y calculadora.
- [ ] `resolveWaitlistSource` usa `direct` por defecto y el CTA de la calculadora usa `calculadora_resico`.
- [ ] `lint`, `tsc --noEmit` y `build` pasan.
- [ ] Prueba manual de source válido, inválido y calculadora.
- [ ] No se renombraron `Email` ni `Created at`.

### Fase B

- [ ] `Consent version` existe en Airtable.
- [ ] `/privacidad` existe y muestra la versión de `CONSENT_VERSION`.
- [ ] `lib/consent.ts` es la única fuente del texto, versión y URL.
- [ ] El diálogo y los dos formularios de la calculadora muestran el checkbox opcional, desmarcado y con link real al aviso.
- [ ] `signupWaitlist` y `sendTaxReport` propagan `marketingConsent`.
- [ ] `saveLead` escribe `Consent marketing`, `Consent date`, `Consent text` y `Consent version` correctamente.
- [ ] El microcopy de la calculadora ya no dice “te suscribes”.
- [ ] El footer linkea a `/privacidad`.
- [ ] `Status` y `Unsubscribed at` no se escriben.
- [ ] `lint`, `tsc --noEmit` y `build` pasan.
- [ ] Prueba manual de los dos estados y de los tres formularios.

## Preguntas resueltas

- **¿Campos en inglés o español?** Se usan los nombres existentes: `Source`, `Consent marketing`, `Consent date`, `Consent text`, `Consent version`. No se renombran.
- **¿Guardamos `Consent version`?** Sí, como Single line text.
- **¿Deduplicamos?** No en esta iteración. Airtable es evidencia; Resend es dueño de la suscripción.
- **¿Aviso local o externo?** Local, `/privacidad`, sin variable de entorno por ahora.
- **¿`Status` y `Unsubscribed at`?** Existen, pero este cambio no los escribe.
