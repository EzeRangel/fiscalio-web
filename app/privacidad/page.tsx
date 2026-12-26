import { Navigation } from "@/components/navigation";
import { CONSENT_VERSION } from "@/lib/consent";

export const metadata = {
  title: "Aviso de privacidad - Fiscalio",
  description:
    "Aviso de privacidad integral de Fiscalio: datos personales que recabamos, finalidades, transferencias, derechos ARCO y uso de tecnologías de rastreo.",
};

export default function PrivacidadPage() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />

      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="max-w-3xl mx-auto space-y-12">
            <header className="space-y-4 border-b border-border pb-8">
              <span className="text-[10px] tracking-[0.3em] text-muted-foreground font-mono block">
                [LEGAL] AVISO DE PRIVACIDAD
              </span>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-medium tracking-tight leading-[1.1]">
                Aviso de privacidad integral
              </h1>
              <p className="text-xs text-muted-foreground font-mono">
                Última actualización: {CONSENT_VERSION}
              </p>
            </header>

            <div className="space-y-10 text-sm leading-relaxed text-muted-foreground tracking-wide">
              <p>
                Ezequiel Rangel Ibarra bajo el software comercialmente conocido
                como Fiscalio, con domicilio en Calle Tulipán 7520, Fracc. Las
                Flores Mazatlán Sinaloa México, CP 82090, es el responsable del
                uso y protección de sus datos personales, y al respecto le
                informamos lo siguiente:
              </p>

              <section className="space-y-4">
                <h2 className="text-lg font-display font-medium text-foreground">
                  ¿Qué datos personales recabamos?
                </h2>
                <p>
                  Para llevar a cabo las finalidades descritas en el presente
                  aviso de privacidad, utilizaremos los siguientes datos
                  personales, según los servicios que solicite:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    Al registrarse: correo electrónico y la página o campaña
                    desde la que llegó.
                  </li>
                  <li>
                    Al reservar una sesión gratuita: nombre, correo electrónico,
                    fecha y horario elegidos, zona horaria y las respuestas al
                    formulario de reserva, como su régimen fiscal y el mes que
                    quiere preparar.
                  </li>
                  <li>
                    Al preparar la sesión: los CFDIs (archivos XML) que usted
                    decida enviarnos por correo electrónico.
                  </li>
                  <li>
                    Después de la sesión: el registro de su asistencia y, en su
                    caso, de su compra.
                  </li>
                </ul>
                <p>
                  Los CFDIs contienen información fiscal y patrimonial, como RFC,
                  nombre o razón social, conceptos, montos e impuestos. También
                  incluyen datos de sus clientes y proveedores, que utilizaremos
                  únicamente para preparar el borrador que usted solicita.
                </p>
                <p>
                  No le pediremos su e.firma ni sus contraseñas del SAT; le
                  pedimos no enviarlas. Fiscalio no solicita datos personales
                  sensibles.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-lg font-display font-medium text-foreground">
                  ¿Para qué fines utilizaremos sus datos personales?
                </h2>
                <p>
                  Los datos personales que recabamos de usted los utilizaremos
                  para las siguientes finalidades que son necesarias para el
                  servicio que solicita (Finalidades Primarias):
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    Crear y gestionar su cuenta o registro dentro de nuestra
                    plataforma/servicio.
                  </li>
                  <li>
                    Proveerle los servicios, herramientas o información
                    solicitada a Fiscalio.
                  </li>
                  <li>
                    Enviar notificaciones operativas, administrativas o de
                    soporte técnico relacionadas con su servicio.
                  </li>
                  <li>
                    Agendar, confirmar, reprogramar y realizar la sesión gratuita
                    que reserve.
                  </li>
                  <li>
                    Preparar el borrador de su declaración mensual con los CFDIs
                    que nos envíe y entregárselo.
                  </li>
                </ul>
                <p>
                  De manera adicional, utilizaremos su información personal para
                  las siguientes finalidades secundarias que no son necesarias
                  para el servicio solicitado, pero que nos permiten y facilitan
                  brindarle una mejor atención:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    Envío de boletines informativos (newsletters), promociones,
                    descuentos y comunicaciones de mercadotecnia o publicidad
                    sobre productos y servicios de Fiscalio.
                  </li>
                  <li>
                    Prospección comercial y análisis de preferencias de consumo.
                  </li>
                </ul>
                <p>
                  Los CFDIs y su contenido no se utilizan para ninguna finalidad
                  secundaria.
                </p>
                <p>
                  En caso de que no desee que sus datos personales sean tratados
                  para estas finalidades secundarias, desde este momento usted
                  nos lo puede comunicar enviando un correo electrónico a{" "}
                  <a
                    href="mailto:ezequiel@fiscalio.app"
                    className="text-foreground underline underline-offset-2"
                  >
                    ezequiel@fiscalio.app
                  </a>{" "}
                  indicando en el asunto &quot;Negativa finalidades
                  secundarias&quot;, o haciendo clic en el enlace de
                  &quot;Cancelar suscripción&quot; (Unsubscribe) incluido en la
                  parte inferior de cada correo promocional. La negativa para el
                  uso de sus datos personales para estas finalidades no podrá
                  ser un motivo para que le neguemos los servicios y productos
                  que solicita con nosotros.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-lg font-display font-medium text-foreground">
                  ¿Con quién compartimos su información personal y para qué
                  fines?
                </h2>
                <p>
                  Le informamos que sus datos personales podrán ser transferidos
                  o remitidos a proveedores tecnológicos encargados del
                  tratamiento de datos para el envío de comunicaciones
                  electrónicas, alojamiento en la nube y gestión de campañas
                  publicitarias (como plataformas de email marketing y redes
                  publicitarias como Meta Platforms, Inc.), quienes actúan bajo
                  nuestras instrucciones y medidas de seguridad para cumplir con
                  las finalidades antes descritas.
                </p>
                <p>Para la sesión gratuita intervienen, en particular:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Cal.com: reserva y administración del horario.</li>
                  <li>Google Meet: videollamada.</li>
                  <li>
                    Zoho Mail: recepción de los CFDIs y entrega del borrador por
                    correo electrónico.
                  </li>
                </ul>
                <p>
                  Los CFDIs no se comparten con Meta ni con otras redes
                  publicitarias.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-lg font-display font-medium text-foreground">
                  ¿Cómo tratamos sus CFDIs y cuánto tiempo los conservamos?
                </h2>
                <p>
                  Procesamos sus CFDIs en una instalación temporal de Fiscalio en
                  la computadora del responsable. No grabamos la sesión.
                </p>
                <p>
                  Al terminar la sesión eliminamos los archivos recibidos, la
                  instalación temporal, las copias del borrador y los correos que
                  los contienen, incluida la papelera del buzón. Hacemos lo mismo
                  si usted cancela o no asiste y no reagenda.
                </p>
                <p>
                  Nuestro proveedor de correo, Zoho Mail, puede conservar los
                  mensajes eliminados hasta 30 días más en sus servidores y,
                  después, hasta 3 meses en sus respaldos, conforme a su{" "}
                  <a
                    href="https://www.zoho.com/mail/help/data-deletion-policy.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground underline underline-offset-2"
                  >
                    política de eliminación
                  </a>
                  . Durante ese plazo no los utilizaremos.
                </p>
                <p>
                  Después de la sesión conservamos únicamente su correo
                  electrónico, los datos de la reserva y el registro de
                  asistencia y compra, sin RFC, montos ni datos de sus facturas.
                  Puede solicitar su eliminación mediante los derechos ARCO.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-lg font-display font-medium text-foreground">
                  ¿Cómo puede acceder, rectificar o cancelar sus datos
                  personales, u oponerse a su uso (Derechos ARCO)?
                </h2>
                <p>
                  Usted tiene derecho a conocer qué datos personales tenemos de
                  usted, para qué los utilizamos y las condiciones del uso que
                  les damos (Acceso). Asimismo, es su derecho solicitar la
                  corrección de su información personal en caso de que esté
                  desactualizada, sea inexacta o incompleta (Rectificación); que
                  la eliminemos de nuestros registros o bases de datos cuando
                  considere que la misma no está siendo utilizada adecuadamente
                  (Cancelación); así como oponerse al uso de sus datos
                  personales para fines específicos (Oposición).
                </p>
                <p>
                  Para el ejercicio de cualquiera de los derechos ARCO, o para
                  revocar su consentimiento, usted deberá presentar la solicitud
                  respectiva enviando un correo electrónico a{" "}
                  <a
                    href="mailto:ezequiel@fiscalio.app"
                    className="text-foreground underline underline-offset-2"
                  >
                    ezequiel@fiscalio.app
                  </a>{" "}
                  incluyendo:
                </p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>
                    Nombre completo o correo electrónico registrado para
                    identificar su cuenta.
                  </li>
                  <li>
                    Descripción clara y precisa de los datos respecto de los que
                    busca ejercer alguno de los derechos ARCO.
                  </li>
                  <li>
                    Documento que acredite su identidad (ej. identificación
                    oficial vigente).
                  </li>
                </ol>
                <p>
                  Daremos respuesta a su solicitud en un plazo máximo de 20 días
                  hábiles contados desde la fecha en que se recibió la solicitud,
                  a través del mismo medio electrónico por el cual nos contactó.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-lg font-display font-medium text-foreground">
                  El uso de tecnologías de rastreo en nuestro portal de internet
                </h2>
                <p>
                  Le informamos que en nuestra página de internet utilizamos
                  cookies, web beacons y otras tecnologías a través de las cuales
                  es posible monitorear su comportamiento como usuario de
                  internet, brindarle un mejor servicio y experiencia al navegar
                  en nuestra página, así como ofrecerle nuevos productos y
                  servicios basados en sus preferencias.
                </p>
                <p>En específico, utilizamos:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    Google Analytics 4 (GA4): Para medir el tráfico,
                    interacciones y rendimiento de nuestro sitio web de forma
                    estadística.
                  </li>
                  <li>
                    Meta Pixel (Facebook Pixel): Para medir la eficacia de
                    nuestra publicidad, optimizar campañas y mostrarle anuncios
                    relevantes en plataformas de Meta (Facebook e Instagram).
                  </li>
                </ul>
                <p>
                  Los datos personales que recabamos a través de estas
                  tecnologías de rastreo son: identificador de dispositivo,
                  dirección IP, tipo de navegador, páginas visitadas y acciones
                  realizadas dentro del sitio. Usted puede deshabilitar el uso de
                  estas tecnologías en cualquier momento a través de la
                  configuración de privacidad de su navegador de internet.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-lg font-display font-medium text-foreground">
                  ¿Cómo puede conocer los cambios en este aviso de privacidad?
                </h2>
                <p>
                  El presente aviso de privacidad puede sufrir modificaciones,
                  cambios o actualizaciones derivadas de nuevos requerimientos
                  legales o de nuestras propias necesidades. Nos comprometemos a
                  mantenerlo informado sobre los cambios que pueda sufrir el
                  presente aviso a través de nuestro sitio web{" "}
                  <a
                    href="https://www.fiscalio.app"
                    className="text-foreground underline underline-offset-2"
                  >
                    https://www.fiscalio.app
                  </a>
                  .
                </p>
                <p className="text-xs font-mono">
                  Última actualización: {CONSENT_VERSION}.
                </p>
              </section>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
