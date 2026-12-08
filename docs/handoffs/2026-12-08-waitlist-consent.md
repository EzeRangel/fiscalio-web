# Handoff: persistir `source` y consentimiento de marketing en la waitlist

**Fecha:** 2026-12-08
**Repo:** `fiscalio-web`
**Para:** agente frontend / full-stack que implemente el cambio
**Estado:** listo para implementar; bloqueo único: campos de Airtable. La página de privacidad la crea Ezequiel.

## Contexto

La campaña de beta de diciembre dejó dos problemas de datos:

1. `saveToWaitlist` solo guarda `Email` y `Created at`. El `source` que llega por query param se usa para elegir la plantilla del correo, pero **nunca se persiste**. Por eso hay leads "sin cohorte" que no se pueden atribuir.
2. El formulario no captura consentimiento para marketing. Resend exige opt-in explícito para broadcasts; sin esto no se puede nutrir la lista sin arriesgar la cuenta.

**Objetivo:** persistir `source` y un consentimiento de marketing opcional (checkbox desmarcado) en cada alta, con fecha y texto exacto, sin romper los flujos actuales.

## Alcance

**Incluye:**

- `lib/airtable.ts`: nueva firma de `saveToWaitlist` y escritura de campos nuevos.
- `actions/signupWaitlist.ts`: aceptar `marketingConsent`, sanitizar `source` y pasarlo a Airtable.
- `components/waitlist-dialog.tsx`: checkbox opcional, link al aviso de privacidad y envío del consentimiento.
- `actions/sendTaxReport.ts`: persistir `source: "calculadora_resico"` y `marketingConsent` desde los dos formularios de la calculadora.
- `lib/constants.ts`: constantes de consentimiento y URL de privacidad.
- Mismo checkbox en `components/tax-calculator/send-report-dialog.tsx` e `inline-report-form.tsx`.
- `components/footer.tsx`: link al aviso de privacidad (la página la crea Ezequiel).

**No incluye:**

- Importar contactos a Resend, crear segmentos/topics ni mandar el correo de re-permiso.
- Backfill de `source` o consentimiento para registros históricos.
- Deduplicación de emails.
- Cambios al correo de confirmación (salvo que se pida).

## Bloqueos y dependencias (resolver antes de mergear)

1. **Campos de Airtable.** La tabla `Waitlist` debe tener estos campos antes de desplegar; si no existen, `create` falla con `UNKNOWN_FIELD_NAME`:
   - `Source` — Single line text
   - `Consent marketing` — Checkbox
   - `Consent date` — Date (include time)
   - `Consent text` — Long text
   - Opcionales para operación: `Status` (Single select: `waitlist`, `lead_magnet`, `cold`, `customer`, `unsubscribed`), `Unsubscribed at` (Date)
   - No renombrar `Email` ni `Created at` (tienen esos nombres exactos; `Created at` lleva espacio).
2. **Página de privacidad (dependencia, no la implementa el agente).** Ezequiel crea el aviso y su URL. El agente asume `PRIVACY_URL` con default `/privacidad` (o `NEXT_PUBLIC_PRIVACY_URL` si es externa) y agrega el link en el checkbox y en el footer. **No inventar el texto legal.** Hasta que la página exista, el link no debe salir a producción.

## Modelo de datos

| Campo Airtable | Tipo | Cuándo se escribe | Ejemplo |
|---|---|---|---|
| `Email` | Email | Siempre | `lead@example.com` |
| `Created at` | Single line text (existente) | Siempre | `2026-12-08` |
| `Source` | Single line text | Siempre | `blog_exportacion_servicios` |
| `Consent marketing` | Checkbox | Siempre | `true` / `false` |
| `Consent date` | Date (include time) | Solo si `true` | `2026-12-08T18:30:00.000Z` |
| `Consent text` | Long text | Solo si `true` | `Sí, quiero recibir novedades y contenido de Fiscalio.` |
| `Status` | Single select | Opcional (ops) | `waitlist` |
| `Unsubscribed at` | Date | Opcional (ops) | — |

`Created at` es un string `YYYY-MM-DD`; no cambiarlo. `Consent date` sí puede ser fecha con hora.

## Mapa de archivos y cambios

### 1. `lib/airtable.ts`

Hoy:

```ts
export async function saveToWaitlist(email: string): Promise<string> {
  // ...
  base("Waitlist").create(
    {
      Email: email,
      "Created at": formatDate(date, "YYYY-MM-DD"),
    },
    // ...
  );
}
```

Cambiar a una entrada con objeto:

```ts
interface WaitlistInput {
  email: string;
  source: string;
  marketingConsent: boolean;
  consentText?: string;
}

export async function saveToWaitlist(input: WaitlistInput): Promise<string> {
  const base = configureAirtable();
  if (!base) {
    throw new Error("No fue posible configurar la base de datos de leads.");
  }

  const date = new Date();
  const fields: Record<string, unknown> = {
    Email: input.email,
    "Created at": formatDate(date, "YYYY-MM-DD"),
    Source: input.source,
    "Consent marketing": input.marketingConsent,
  };

  if (input.marketingConsent && input.consentText) {
    fields["Consent date"] = date.toISOString();
    fields["Consent text"] = input.consentText;
  }

  return new Promise<string>((resolve, reject) => {
    base("Waitlist").create(fields, (err, record) => {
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

- Mantener `formatDate` y el estilo de callback.
- Escribir `Consent date` y `Consent text` solo cuando el consentimiento sea `true`.
- Sin comentarios en el código (convención del repo).

### 2. `actions/signupWaitlist.ts`

- Extender `SignupWaitlistRequest` con `marketingConsent?: boolean`.
- Importar `resolveWaitlistSource` de `@/lib/waitlist-source` y `MARKETING_CONSENT_TEXT` de `@/lib/constants`.
- Sanitizar el `source` una sola vez y usarlo tanto para la plantilla como para Airtable.

```ts
const source = resolveWaitlistSource(params.source, "direct");
const marketingConsent = params.marketingConsent ?? false;

const record = await saveToWaitlist({
  email: params.email,
  source,
  marketingConsent,
  consentText: marketingConsent ? MARKETING_CONSENT_TEXT : undefined,
});

const isExportSource = source === "blog_exportacion_servicios";
```

Mantener `await delay(2)` y el try/catch de Resend tal como están.

### 3. `components/waitlist-dialog.tsx`

El diálogo se monta en landing, blog, calculadora y novedades; el checkbox aparecerá en todos esos puntos. Es el mismo componente, así que un solo cambio cubre todos.

- Importar `useState` y `resolveWaitlistSource`.
- Sanitizar el source para copy y envío:

```ts
const source = resolveWaitlistSource(searchParams.get("source") ?? undefined, "direct");
```

Ojo: `resolveWaitlistSource` tiene fallback `"calculator"` por defecto; aquí hay que pasar `"direct"` explícito. `searchParams.get` devuelve `string | null`, por eso el `?? undefined`.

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

- Agregar el checkbox entre el input de email y el botón de submit. Propuesta visual:

```tsx
<div className="flex items-start gap-3">
  <Checkbox
    id="marketing-consent"
    checked={marketingConsent}
    onCheckedChange={(value) => setMarketingConsent(value === true)}
  />
  <div className="text-[11px] leading-relaxed text-muted-foreground">
    <label htmlFor="marketing-consent">
      Sí, quiero recibir novedades y contenido de Fiscalio.
    </label>{" "}
    <a
      href={PRIVACY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2"
    >
      Aviso de privacidad
    </a>
  </div>
</div>
```

- El checkbox es **opcional y desmarcado por defecto**. No usar `required`.
- El link va **fuera** del `<label>` para que abrir el aviso no marque el consentimiento. Si se deja dentro, hay que hacer `preventDefault()` y `stopPropagation()`.
- No existe `components/ui/checkbox.tsx`; `@radix-ui/react-checkbox` ya está instalado. Agregar el componente shadcn (new-york) en `components/ui/checkbox.tsx` o usar un `<input type="checkbox">` nativo con el mismo `name`/estado. Si se usa Radix, el estado controlado evita depender del input oculto.
- Agregar `marketing_consent: marketingConsent` al evento `waitlist_signup` de GA (opcional, pero sirve para medir opt-in).
- Mantener el copy en español y la caja de microcopy existente.

### 4. `actions/sendTaxReport.ts`

- Agregar `marketingConsent?: boolean` a `SendTaxReportRequest`.
- Cambiar la llamada:

```ts
await saveToWaitlist({
  email: params.email,
  source: "calculadora_resico",
  marketingConsent: params.marketingConsent ?? false,
  consentText: params.marketingConsent ? MARKETING_CONSENT_TEXT : undefined,
});
```

Los dos formularios de la calculadora pasan `marketingConsent`; el default `false` queda solo como salvaguarda.

### 5. Calculadora (incluido)

- `components/tax-calculator/send-report-dialog.tsx`: agregar el mismo checkbox (mismo componente y copy) y pasar `marketingConsent` a `sendTaxReport`.
- `components/tax-calculator/inline-report-form.tsx`: igual.
- Ambos formularios ya tienen su propio estado de email; agregar `const [marketingConsent, setMarketingConsent] = useState(false)` y pasarlo.
- El link al aviso también va en ambos.

### 6. `lib/constants.ts`

```ts
export const MARKETING_CONSENT_TEXT =
  "Sí, quiero recibir novedades y contenido de Fiscalio.";

export const MARKETING_CONSENT_VERSION = "2026-12-08";

export const PRIVACY_URL =
  process.env.NEXT_PUBLIC_PRIVACY_URL || "/privacidad";
```

Si `PRIVACY_URL` se usa en un componente cliente, la variable debe ser `NEXT_PUBLIC_` y estar configurada en Vercel. Cuando Ezequiel cree la página local, `/privacidad` es suficiente.

### 7. Página de privacidad y footer

- La página la crea Ezequiel. El agente no inventa el texto legal.
- Si la URL es local, `PRIVACY_URL` default `/privacidad`; si es externa, configurar `NEXT_PUBLIC_PRIVACY_URL`.
- Agregar el link en `components/footer.tsx` (columna de marca o nueva columna "Legal").

## Comportamiento y edge cases

- **Sin checkbox:** `Consent marketing = false`; no se escriben `Consent date` ni `Consent text`.
- **Con checkbox:** `true`, fecha ISO y texto exacto.
- **Source inválido:** el patrón de `resolveWaitlistSource` es `^[a-z0-9_]{1,64}$`. En el diálogo, inválido → `direct`; en la calculadora, `calculadora_resico`.
- **Email duplicado:** el comportamiento actual crea otra fila. No se cambia aquí; anotarlo para ops.
- **Error de Airtable:** mantener el error genérico actual.
- **Error de Resend:** no debe bloquear la escritura en Airtable; el código actual ya loguea y sigue.
- **Registros históricos:** quedan con campos vacíos/false. No inferir consentimiento ni source.

## Verificación

1. `npm run lint`
2. `npx tsc --noEmit`
3. `npm run build` (se tocan server actions y, si aplica, una ruta nueva)
4. Prueba manual:
   - Alta sin checkbox → registro con `Source`, `Consent marketing = false`, sin fecha/texto.
   - Alta con checkbox → `true`, fecha ISO, texto exacto.
   - `?source=blog_exportacion_servicios` → `Source` persistido y plantilla de exportación correcta.
   - `?source=../../x` → `Source = direct`.
   - Calculadora (dialog e inline) → `Source = calculadora_resico`; sin checkbox `false`, con checkbox `true` + fecha/texto.
   - `download-pdf?id=...` sigue funcionando (solo lee el registro).
   - El correo de confirmación de Resend sigue saliendo.

## Definition of Done

- [ ] Campos de Airtable creados y verificados con un registro de prueba.
- [ ] `saveToWaitlist` persiste `Source`, `Consent marketing`, `Consent date`, `Consent text`.
- [ ] El diálogo y los dos formularios de la calculadora muestran checkbox opcional, desmarcado, con link real al aviso.
- [ ] `signupWaitlist` y `sendTaxReport` compilan con la nueva firma.
- [ ] `lint`, `tsc --noEmit` y `build` pasan.
- [ ] Prueba manual de los dos estados + source inválido.
- [ ] No se renombraron `Email` ni `Created at`.

## Preguntas abiertas

- ¿Los campos de Airtable van en inglés (propuestos) o en español?
- ¿Guardamos `Consent version` además del texto?
- ¿Deduplicamos por email en esta iteración?
