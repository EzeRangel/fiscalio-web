# Handoff: agenda directa desde el alta beta y nueva oferta del home

**Fecha:** 2026-12-23 · **Versión:** 2 (reemplaza por completo a la primera)
**Repo:** `fiscalio-web` (público: no agregar aquí correos de leads ni resultados comerciales)
**Para:** agente de Desarrollo (frontend / full-stack)
**Estado:** Pendiente de implementación. El código puede avanzar; el despliegue depende de las [compuertas](#compuertas-de-despliegue).

## Contexto

Quien pide la beta recibe un “te avisaremos pronto” y ninguna forma de agendar. La oferta real es una sesión gratuita en la que se arma el borrador de su declaración mensual RESICO con sus CFDIs.

**Objetivo:** que un alta con intención de beta elija horario en el mismo flujo, sin perder la atribución de campaña y sin prometer algo que la sesión no cumple.

**Qué no afirma este handoff:** que el flujo sea la única causa de la falta de ventas. La campaña anterior no permitió evaluar el copy, y el volumen de altas es bajo. Este cambio quita fricción; no genera demanda. El detalle comercial vive en `~/Projects/home/docs/fiscalio/sales/beta-diciembre/`.

## Decisiones

| Tema | Decisión |
|---|---|
| Duración | **30 minutos.** El guion de llamada suma 25–30. Se conserva el evento `demo-fiscalio`; cambia su duración. |
| Agenda | Calendario **inline** en el thank-you. El lead elige; nunca se autoagenda. |
| Correo | Su botón lleva al thank-you, no a cal.com, para que toda reserva pase por el mismo tracking. |
| Atribución | Se conservan los `utm_*` originales. La ubicación viaja en `metadata[placement]`, **nunca** en `utm_*`. |
| Identidad | El correo se prellena y el ID del Lead viaja en `metadata[lead_id]`. No se pregunta “¿con qué correo te registraste?”. |
| Fuentes | Lista de permitidos. Un `source` desconocido **no** recibe oferta de sesión. |
| Calculadora | El CTA de beta usa `calculadora_resico_beta`; el informe conserva `calculadora_resico`. |
| Lead magnet | Entrega la plantilla y deja de prometer beta. La pregunta de calificación es una fase posterior. |
| Consentimiento | El correo de confirmación es transaccional. No cambia la lógica del checkbox. |
| Precio | **“$486 IVA incluido, pago único”** durante la beta. Sin precio en el diálogo, el thank-you ni el correo. |
| Precio público | **“$599 IVA incluido”** al lanzamiento. Confirmado por Ezequiel. |
| CFDIs de la sesión | El lead los envía por correo antes de la sesión. Ezequiel los procesa en una instancia efímera de Fiscalio y elimina todo al terminar. |
| Código fuente | No se entrega. Se retira el claim. |
| Beta | Se conserva como estado del producto, no como acción del usuario. |
| Vocabulario | “Sesión”, nunca “demo”. “Borrador de declaración”, nunca “declaración” a secas cuando es el borrador. |

El precio incluye IVA porque el art. 7 Bis de la LFPC exige informar el monto total con impuestos. $419 + IVA da $486.04: configurar el cobro en **$486.00** para que coincida con lo publicado.

## Compuertas de despliegue

Las resuelve Ezequiel. El agente no las da por hechas.

### Antes de desplegar la Fase 1

- [x] **Release de la app.** v1.0.7 ya genera el borrador, pero marca como `invalid` toda factura con advertencia y la declaración solo suma las `active`. Una factura a persona moral sin retención de ISR de 1.25% queda fuera del borrador. El arreglo es `3a13530` en `fiscalio-app`, posterior al tag `v1.0.07`. Publicar un release que lo incluya, instalarlo en `/Applications` (es la app que abre `demo:reset`) y comprobar un borrador con ese caso.
- [x] **Procedimiento de CFDIs** probado una vez de principio a fin con datos de ejemplo (ver [Manejo de CFDIs](#manejo-de-cfdis)).
- [x] **Aviso de privacidad.** Hoy declara solo el correo electrónico. Agregar los datos de la reserva, el teléfono opcional y los CFDIs (que incluyen datos de clientes y proveedores del lead): finalidad, recepción por correo, proveedores que intervienen y eliminación al terminar la sesión. Si cambia `CONSENT_VERSION`, actualizar ambos lugares. Texto final a cargo de Ezequiel.
- [x] **Cal.com, evento `demo-fiscalio`:**
  - 30 minutos, título “Sesión gratuita de 30 minutos”, sin la palabra “demo”;
  - pregunta obligatoria: “¿Estás en RESICO como persona física y emites tus propias facturas?”;
  - pregunta obligatoria: “¿Qué mes quieres preparar?”;
  - WhatsApp opcional, con su finalidad explicada;
  - recordatorios, buffer y límite semanal según capacidad real;
  - confirmación con cómo descargar los XML del SAT y la instrucción de enviarlos a `ezequiel@fiscalio.app` a más tardar 24 horas antes;
  - aviso mínimo de 48 horas para reservar, para que dé tiempo de enviarlos;
  - disponibilidad revisada para el 4–15 de enero.
- [x] **`CAL_COM_DEMO_URL`** existe en producción y staging. No confundir con `CAL_COM_BOOKING_URL`.
- [x] **Instalación** de la app probada en macOS y Windows desde una descarga real. Comprometida por Ezequiel, junto con Cal.com, antes del 4 de enero.

### Antes de desplegar la Fase 2

- [x] Stripe cobra $486.00 y el Payment Link acepta `client_reference_id`.
- [x] El precio público de $599 se comunica siempre como “IVA incluido”.
- [ ] Features y escenas de producto aprobadas (ver sección 11). Actualización 2026-12-26: la captura se sustituye por componentes de la app portados y animados. La entrega 1 lleva los textos y el borrador en el hero; la entrega 2, carga de XML, clasificación y lista negra del SAT.
- [ ] Retirados o verificados los claims de la sección 12.
- [ ] Una sola versión para comunicar. Ventas dice v0.7 y la app va en v1.0.7. Mientras tanto, usar “versión temprana”, sin número.

## Fase 1: agenda directa

### 1. `lib/signup-intent.ts` (nuevo)

Única fuente de la regla. Sin dependencias de servidor, para usarla en ambos lados.

```ts
export type SignupIntent = "session" | "template" | "guide";

const SESSION_SOURCES = new Set([
  "direct",
  "hero",
  "nav",
  "footer",
  "calculadora_resico_beta",
  "modelo_3_bovedas",
  "modelo_retenciones",
  "blog_sat_no_precarga",
  "blog_pue_vs_ppd",
  "blog_declaracion_mensual",
  "blog_deducciones_resico",
]);

export function getSignupIntent(source: string): SignupIntent {
  if (source === "blog_exportacion_servicios") return "template";
  if (SESSION_SOURCES.has(source) || source.startsWith("novedad_")) {
    return "session";
  }
  return "guide";
}
```

- `calculadora_resico` y cualquier fuente no registrada resuelven a `guide`: correo y guía actuales, sin sesión.
- `resolveWaitlistSource` convierte lo ausente o inválido en `direct`. Se mantiene: en el diálogo genérico la oferta visible es la sesión.
- Al crear un CTA nuevo, registrar su `source` aquí.

### 2. Corregir los `source` de origen

- **`app/novedades/[slug]/page.tsx`:** hoy envía `novedad_${slug}` con guiones. `SOURCE_PATTERN` no los acepta y la fuente se guarda como `direct`. Convertir guiones a guiones bajos y verificar el máximo de 64 caracteres.
- **`components/waitlist-cta.tsx`:** fallback `calculadora_resico_beta`, también en `<Suspense>`. Si la URL trae `source=calculadora_resico`, convertirlo a `calculadora_resico_beta`: ese botón siempre pide la beta. Conservar cualquier otro source válido.
- **`actions/sendTaxReport.ts`:** no tocar.

### 3. Conservar la campaña

Hoy solo `PageView` llama `rememberCampaignParams()` y solo existe en `/demo-resico`. En el home, `?dialog=open&source=hero` reemplaza la query y pierde los `utm_*`.

- Crear un componente cliente sin UI que llame `rememberCampaignParams()` al montar e incluirlo una vez en `app/layout.tsx`.
- No agregar `utm_*` a enlaces internos.
- Respetar el contrato GTM §4: `utm_content` es el `content_id`, llega a la reserva y se copia al `client_reference_id` de Stripe. Un valor como `signup_thank_you` ahí atribuiría la venta a una pieza inexistente.

### 4. `components/waitlist-dialog.tsx`

Copy por defecto y para toda fuente `session`:

- **Título:** “Prepara tu borrador gratis”
- **Descripción:** “Sesión gratuita de 30 minutos. Elige un horario y armamos el borrador de tu declaración mensual con tus CFDIs.”
- **Botón:** “Continuar”

Se puede conservar un título contextual por fuente, pero la descripción y el botón deben expresar esta misma oferta. Retirar “Declara en 5 minutos sin errores” y “Conectamos tus facturas y auditamos…”.

Otras fuentes:

- **`template`:** conserva título y botón. Descripción: “Ingresa tu correo para recibir la plantilla CFDI 4.0 para facturar servicios al extranjero con IVA 0%.” Sin mención de la beta.
- **`guide`:** título “Recibe la guía RESICO”, descripción “Te enviamos la guía práctica en PDF a tu correo.”, botón “Recibir la guía”.

Microcopy para `session`: “Te enviaremos un correo para elegir tu horario y la guía RESICO gratuita. El boletín, solo si marcas la casilla.” En los demás casos, omitir la sesión.

Al completar el alta:

1. Guardar el correo en `sessionStorage` (`fiscalio_signup_email`), con `try/catch`. **Nunca** ponerlo en la URL: llegaría a GA4 y Meta.
2. Enviar a la server action los `utm_*` de `getCampaignParams()`.
3. Mantener la redirección a `/signup/thank-you?id=<record>&source=<source>`.

No cambiar el checkbox, `lib/consent.ts` ni la evidencia guardada.

### 5. `actions/signupWaitlist.ts`

- Resolver `source` una sola vez y calcular `getSignupIntent(source)`.
- Plantilla: `session` → nueva; `template` → `EmailExportTemplate`; `guide` → `EmailTemplate`.
- Aceptar solo `utm_source`, `utm_medium`, `utm_campaign`, `utm_term` y `utm_content`; validar que sean texto y limitar cada uno a 200 caracteres.
- Construir el enlace del correo con `URL` y `URLSearchParams`:

```text
{APP_URL}/signup/thank-you?id=<record>&source=<source>&placement=signup_email
```

- Agregar los UTMs originales como `o_source`, `o_medium`, `o_campaign`, `o_term` y `o_content`. No usar `utm_*`: abrir el correo contaría como otra visita de la pieza original en GA4.
- Si falta `CAL_COM_DEMO_URL`, registrar el error y enviar el correo con la guía, sin botón de agenda. El alta no debe fallar.
- **Aviso interno:** para `session`, enviar a `ezequiel@fiscalio.app` un correo de texto con email, source, `utm_content` y fecha. Si falla, registrar el error sin afectar el alta.
- Conservar `await delay(2)`. Un error de Airtable detiene el flujo; uno de Resend no.

### 6. `components/emails/email-thankyou-session.tsx` (nuevo)

Props: `recordId` y `bookingUrl?`. Diseño sobrio, cercano a un correo personal, sin cajas de beneficios.

**Asunto:** `Elige tu sesión para preparar tu borrador RESICO`

> Hola, soy Ezequiel, de Fiscalio. Tu registro quedó guardado.
>
> El siguiente paso es elegir un horario. En una sesión gratuita de 30 minutos armamos el borrador de tu declaración mensual con tus CFDIs.
>
> **[Elegir mi horario]**
>
> Después de reservar, envíame los XML del mes por correo. Los uso solo para tu borrador y los elimino al terminar la sesión. No te pido e.firma ni contraseñas, y no tienes que comprar nada.
>
> ¿Ningún horario te funciona? Responde este correo.
>
> También puedes descargar la guía RESICO.
>
> Ezequiel

- Máximo 120 palabras. Sin precio, “demo”, “lista de espera” ni “te avisaremos”.
- Sin `bookingUrl`, sustituir el paso de agenda por: “Responde este correo y acordamos un horario.”
- No decir que los CFDIs no salen de la computadora del lead: en la sesión sí salen, por correo.

En `email-export-template.tsx`, quitar “hemos guardado tu lugar para la beta privada”. Conservar el resto.

### 7. Thank-you

Hoy la página es client component. Ahí `CAL_COM_DEMO_URL` siempre llega vacía porque no es `NEXT_PUBLIC_`, y reutilizar `DemoCta` mostraría “Próximamente”.

- `app/signup/thank-you/page.tsx` pasa a **server component**: lee `searchParams` (es una `Promise`), resuelve source e intent y pasa props serializables, incluido `bookingEnabled={Boolean(CAL_COM_DEMO_URL)}`.
- Mover la interacción a `app/signup/thank-you/thank-you-content.tsx`.
- Agregar metadata con `robots: { index: false, follow: false }`.
- Eliminar el estado `email` que nunca se llena.

**Para `session`, en este orden:**

1. H1: “Elige el horario de tu sesión”.
2. “Tu registro quedó guardado. En 30 minutos armamos el borrador de tu declaración mensual con tus CFDIs.”
3. Calendario inline.
4. “¿Ningún horario te funciona? Escríbeme a ezequiel@fiscalio.app.”
5. Qué preparar: enviar los XML del mes a `ezequiel@fiscalio.app` a más tardar 24 horas antes y saber qué facturas ya cobró. Debajo: “Uso tus CFDIs solo para preparar tu borrador y los elimino al terminar la sesión.” Aclarar que Fiscalio no pide e.firma ni contraseñas, pero que para descargar los XML del SAT sí necesita entrar a su cuenta.
6. Guía RESICO, como acción secundaria y sin “Mientras liberamos accesos…”.

Si `bookingEnabled` es falso, sustituir el calendario por el contacto por correo. Nunca mostrar “Próximamente”.

**Para `template`:** H1 “Tu plantilla está lista”, descarga primero, sin agenda, beta ni precio fundador.
**Para `guide`:** H1 “Tu guía está lista”, descarga primero, sin agenda.

### 8. `components/cal-inline.tsx` (nuevo)

Usar el componente `Cal` de `@calcom/embed-react`, con namespace `demo-fiscalio` y `calLink="ezerangel/demo-fiscalio"`. No convertir el popup de `/demo-resico`.

Pasar en `config`, omitiendo lo vacío:

```ts
{
  layout: "month_view",
  email,
  utm_source, utm_medium, utm_campaign, utm_term, utm_content,
  "metadata[lead_id]": id,
  "metadata[signup_source]": source,
  "metadata[placement]": placement,
}
```

- UTMs: tomar `o_*` de la URL; si no existen, usar `getCampaignParams()`. Al llegar por correo sin campaña en sesión, guardar los originales en `sessionStorage` con sus nombres `utm_*`.
- `placement`: solo `signup_thank_you` (default) o `signup_email`.
- No reenviar automáticamente la query del thank-you: contiene el `id` que permite descargar los PDF. Usar solo `config`.
- `window.Cal.config.forwardQueryParams` es global. Verificar que `/demo-resico` lo siga aplicando al navegar entre ambas páginas.
- Leer `sessionStorage` antes de montar el calendario, para no iniciarlo sin el correo.
- Reservar altura mínima y revisar móvil a 375 px.

### 9. Tracking

| Evento | Cuándo | Parámetros nuevos |
|---|---|---|
| `waitlist_signup` | Alta guardada (existente) | — |
| `calendar_view` | Calendario listo | `placement`, `signup_source` |
| `demo_booked` | Reserva exitosa | `page`, `placement`, `signup_source` |

- Extraer los listeners de `cal-embed.tsx` a un módulo compartido. No registrar dos veces los del mismo namespace.
- `trackBookingOnce` debe aceptar el contexto. Los valores actuales de `/demo-resico` siguen siendo el default.
- El calendario inline no emite `cta_click`: no hay clic que medir.
- Conservar `Schedule` con `eventID = booking uid`, la deduplicación y la redirección a `/demo-resico/gracias?uid=…`.
- Cal.com es la fuente de verdad de las reservas; GA4 puede perder eventos por bloqueadores.

### 10. Alinear la duración y el preview

La Fase 1 no puede salir con dos duraciones publicadas.

- `app/demo-resico/page.tsx`: metadata, OG, hero, ficha, botones y cronograma. Nuevo cronograma: **00–05** situación, **05–22** borrador, **22–30** resultado y siguiente paso.
- `app/demo-resico/page.tsx`: quitar “Subir tus datos a ninguna nube” de “Y no hace falta”. Con el envío por correo es falso. Sustituir “Trae tus CFDIs” por el envío previo y agregar que se eliminan al terminar.
- `app/demo-resico/gracias/page.tsx`: duración, pedir XML, no “XML o PDF”, y hacer del envío por correo el paso principal, con dirección y plazo.
- `lib/brand.ts`, `app/admin/brandbook/page.tsx` y `app/admin/meta-creatives/page.tsx`.
- Fuera de este repo, a cargo de Ezequiel: `BRANDBOOK.md`, `call-script.md` y los creativos exportados que dicen “15 min”.
- **No cambiar** los “15 minutos” de `app/blog/como-hacer-declaracion-mensual-resico`: hablan de otra cosa.
- `/admin/email-preview`: permitir ver las tres intenciones.

En el brandbook, “Sitio, captura de correo” pasa de “Unirme a la beta privada” a “Prepara tu borrador gratis”.

## Fase 2: home y consistencia

Publicar primero hero, precio, FAQ y claims. El rediseño de otras secciones espera a lo que se aprenda en las primeras sesiones.

### 11. `app/page.tsx`: oferta

- **Badge:** conservar “ACCESO ANTICIPADO: BETA PRIVADA”.
- **H1:** “Tu borrador RESICO del mes, con tus CFDIs”.
- **Subcopy:** “En una sesión gratuita de 30 minutos armamos el borrador de tu declaración mensual. Sin e.firma, sin contraseñas y sin obligación de comprar.”
- **CTA principal:** “Prepara tu borrador gratis”. En la navegación: “AGENDAR”.
- **Metadata:** actualizar título y descripción de la página con la misma oferta, conservando “RESICO” y “CFDI”.
- **Proceso:** cargar los XML; revisar la clasificación sugerida; obtener el borrador con ISR, IVA y retenciones. Quitar “Memoria adaptativa” y “Eventualmente sabrá…”.
- **PUE/PPD:** explicar que facturado no es cobrado. Actualización 2026-12-26: Ezequiel decidió no incluirlo en el home.
- **Captura:** mostrar el borrador, no la lista de facturas. `snapshot.png` es de abril y `detalle-declaracion.png` no muestra la línea de IVA retenido. Pedir una captura nueva, con datos de ejemplo y cifras coherentes.
- **CTA final:** “Prepara tu borrador del mes”. Nota: “Sesión gratuita de 30 minutos. Si decides seguir, el precio beta es de $486 IVA incluido, pago único.”

**No anunciar** facturas en USD con IVA 0% hasta probar un CFDI con receptor `XEXX010101000`, objeto 02, IVA 0% y moneda USD, desde la carga hasta el borrador.

### 12. `app/page.tsx`: claims

| Hoy | Acción |
|---|---|
| Costo mensual `$0` | “Sin mensualidad” |
| Costo anual `$0` | “$486 una sola vez” |
| Costo a 3 años `$599 MXN` | “$486 IVA incluido” y, en nota, “$599 IVA incluido al lanzamiento”; aclarar que una versión 2.0 se compra aparte |
| Ahorro `$10,000+` | Quitar, salvo que se publiquen fuente, fecha y cálculo |
| Precios de apps en la nube | Verificar con fuente y fecha, o quitar |
| “El precio aumenta: Nunca” | Quitar: el precio beta sí cambiará |
| “Código fuente: Incluido” | Quitar la fila. Confirmado: no se entrega |
| “Dueño del software: Tú” | “Licencia: pago único” |
| “Cero posibilidad de auditoría…” | Quitar. Es falso como garantía y usa un encuadre vetado |
| “Tus datos nunca saldrán de tu computadora” | “La app guarda tus datos en tu computadora”. En la sesión los CFDIs llegan por correo: no extender este claim a la sesión |
| Hero: “sin subir tus datos a la nube” | Quitar del hero, que ahora ofrece la sesión |
| “Quién usa Fiscalio” | “Para quién es Fiscalio” |

### 13. `components/faqs.tsx`

- **¿La sesión tiene costo?** No. Pagas solo si después decides usar Fiscalio.
- **¿Cuánto cuesta Fiscalio?** Durante la beta, $486 IVA incluido, en un solo pago y sin mensualidad. Al lanzamiento público costará $599 IVA incluido.
- **¿Qué me llevo de la sesión?** El borrador de tu declaración mensual y la guía RESICO. El borrador se revisa antes de presentarlo; Fiscalio no declara por ti.
- **¿Qué necesito tener listo?** Envía los XML del mes por correo a más tardar 24 horas antes y ten claro qué facturas ya cobraste.
- **¿Qué pasa con mis CFDIs?** Me los envías por correo y los uso solo para preparar tu borrador, en una instalación temporal de Fiscalio en mi computadora. Al terminar la sesión elimino los archivos, el correo con el que los enviaste y esa instalación. Si después usas Fiscalio, la app guarda tus datos en tu propia computadora.
- **¿Puedo usarlo si tengo contador?** Sí, para ordenar tu información. La sesión es para quien prepara su propia declaración.
- **¿Por qué hay horarios limitados?** Ezequiel atiende cada sesión. Publicar un número solo si coincide con Cal.com.
- Conservar la respuesta sobre 1.x y 2.0. En soporte, explicar que no hay equipo dedicado y qué ayuda de instalación existe.
- Retirar la ventana de 48 horas, las actualizaciones cada dos semanas y los “accesos progresivos”.

### 14. Otros textos

- `app/novedades/[slug]/page.tsx`: cambiar “lista de espera” y “Reservar mi lugar” por la oferta de sesión.
- `components/contextual-pain-cta.tsx`: “Beta privada con cupo limitado” → “Sesión gratuita de 30 minutos”.
- Blog PUE/PPD: “Cuidado con pagar impuestos de más” → “Facturado no es cobrado”; “Proteger mi dinero” → “Prepara tu borrador gratis”.
- Blog declaración mensual: “Quiero declarar rápido y sin errores” → “Prepara tu borrador gratis”.
- Calculadora: “Cupo limitado con precio fundador disponible” → “Sesión gratuita de 30 minutos”.

## Fase posterior: calificar el lead magnet

No implementar ahora. Se habilita cuando pase la prueba de USD con IVA 0%.

Después de entregar la plantilla, preguntar en el thank-you: “¿Estás en RESICO y emites tus propias facturas?”. Con “Sí”, mostrar el calendario; con “No”, mantener solo la descarga. No enviar una oferta por correo ni interpretar la descarga como consentimiento.

## Manejo de CFDIs

Procedimiento de Ezequiel. Lo que publica el sitio depende de que se cumpla completo.

**Antes**

1. El lead envía sus XML, sueltos o en ZIP, a más tardar 24 horas antes. Si no llegan, se le recuerda una vez y se ofrece mover la sesión.
2. Ejecutar `pnpm demo:reset` en `fiscalio-app` para arrancar una instancia vacía.
3. Guardar los adjuntos en una carpeta exclusiva de ese lead, fuera de carpetas sincronizadas con la nube.
4. Cargar los XML y revisar el borrador antes de la llamada, para no gastar la sesión en errores de carga.

**Al terminar**

1. Entregar el borrador en PDF y confirmar que el lead lo recibió.
2. Ejecutar `pnpm demo:reset`: borra la base, los respaldos y los logs de la instancia. **No borra los adjuntos descargados, los PDF exportados ni el correo.**
3. Eliminar la carpeta del lead, los PDF exportados y vaciar la Papelera.
4. Eliminar el correo con los XML y el envío del PDF, también de la papelera del buzón y de otros dispositivos sincronizados.
5. Anotar la fecha de eliminación en el registro, sin RFC, montos ni datos de facturas.

Aplicar la misma eliminación si el lead cancela o no asiste y no reagenda. No grabar la sesión. Verificar cuánto tiempo conserva el proveedor de correo los mensajes eliminados y reflejarlo en el aviso de privacidad; no prometer un borrado “inmediato” en sus respaldos.

## Operación

- **Alta sin reserva:** Ezequiel escribe un correo personal en menos de 24 horas. Un solo seguimiento, sin secuencia.
- **Conciliación:** revisar altas `session` contra reservas de Cal.com por `lead_id`, a diario durante el lanzamiento.
- **Venta:** el Payment Link lleva `client_reference_id=<utm_content>` de la reserva, o `unattributed`.
- **Después de cada sesión:** registrar asistencia, borrador correcto, oferta, compra y motivo literal.
- **Fechas:** la declaración de diciembre vence el 17 de enero de 2027, que es domingo. Confirmar el día hábil aplicable antes de comunicarlo. No usar el vencimiento como amenaza.

## Medición

Metas iniciales, no benchmarks. Con menos de 20 altas se leen como señal cualitativa.

| Paso | Meta | Fuente |
|---|---|---|
| Alta `session` → reserva | ≥ 30% | Airtable + Cal.com |
| Reserva → CFDIs recibidos a tiempo | ≥ 80% | Registro de sesiones |
| Reserva → asistencia | ≥ 70% | Cal.com |
| Asistencia → borrador correcto | ≥ 80% | Registro de sesiones |
| Borrador correcto → compra | ≥ 25% | Stripe |

Revisar después de 10–15 sesiones. Hasta entonces, no invertir en anuncios ni automatizar.

## Fuera de alcance

- Checkout nuevo, descarga pública, onboarding autoservicio o salida de la beta.
- Campos nuevos en Airtable, backfill, deduplicación o webhook de Cal.com.
- Campañas, secuencias o reintentos a la lista vieja.
- Resolver la entregabilidad en Microsoft. El calendario inmediato y el WhatsApp opcional reducen la dependencia del correo.
- Cambiar `/descarga` o `CAL_COM_BOOKING_URL`.
- Pruebas automatizadas: el repo no tiene suite.

## Verificación

1. `npm run lint`
2. `npx tsc --noEmit`
3. `npm run build`
4. Prueba manual:

| Caso | Resultado esperado |
|---|---|
| Home con UTMs de prueba → hero → alta → reserva | `Source = hero`; Cal.com recibe los UTMs originales, `lead_id` y placement; correo prellenado |
| Abrir el correo en otro navegador → reserva | Mismos UTMs originales; `placement = signup_email`; sin `utm_*` en la URL |
| Alta sin campaña | Reserva sin UTMs inventados |
| Novedad | `Source = novedad_…`, no `direct` |
| CTA de la calculadora | `calculadora_resico_beta` y calendario |
| Informe de la calculadora | `calculadora_resico`, sin oferta de sesión |
| Plantilla de exportación | Plantilla, sin beta ni calendario |
| Source válido pero desconocido | Guía, sin calendario |
| Sin `CAL_COM_DEMO_URL` | El alta funciona; aparece el contacto por correo |
| Fallo de Resend | El alta y el calendario funcionan |
| `/demo-resico` con UTMs → reserva | Funciona como antes, con 30 minutos |

En cada reserva, comprobar un solo `demo_booked`, un solo `Schedule` y la llegada a `/demo-resico/gracias`. GA4 y Meta solo cargan en producción: ahí se verifican. **Cancelar todas las reservas de prueba.**

Revisar también el correo en Gmail y Outlook, el calendario a 375 px y que el correo del lead no aparezca en ninguna URL.

## Definition of Done

**Fase 1**

- [ ] Compuertas de la Fase 1 cerradas.
- [ ] `getSignupIntent` es la única regla y falla hacia “sin oferta”.
- [ ] El calendario inline aparece en el thank-you, con correo prellenado.
- [ ] `utm_content` original llega a la reserva desde la web y desde el correo.
- [ ] `demo_booked` distingue `signup_thank_you`, `signup_email` y `/demo-resico`.
- [ ] El lead magnet y el informe no prometen beta ni sesión.
- [ ] Ezequiel recibe aviso de cada alta con intención de sesión.
- [ ] La sesión dura 30 minutos en todo el sitio.
- [ ] Thank-you, correo, `/demo-resico` y gracias explican cómo enviar los CFDIs y que se eliminan al terminar.
- [ ] Ningún texto sobre la sesión dice que los CFDIs no salen de la computadora del lead.

**Fase 2**

- [ ] Compuertas de la Fase 2 cerradas.
- [ ] Todo precio visible es el total con IVA y coincide con Stripe.
- [ ] Los claims de la sección 12 están corregidos o retirados.
- [ ] La captura corresponde a la versión publicada y usa datos de ejemplo.
- [ ] Home, FAQ, diálogo, correo y thank-you no se contradicen.

**Ambas**

- [ ] `lint`, `tsc --noEmit` y `build` pasan.
- [ ] Prueba manual completa y reservas de prueba canceladas.
