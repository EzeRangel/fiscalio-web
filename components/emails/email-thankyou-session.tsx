import * as React from "react";
import {
  Body,
  Container,
  Head,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import { APP_URL } from "@/lib/constants";

interface EmailSessionTemplateProps {
  recordId: string;
  bookingUrl?: string;
}

const main = {
  backgroundColor: "#ffffff",
  fontFamily: "system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
  padding: "32px 0",
};

const container = {
  margin: "0 auto",
  padding: "0 20px",
  width: "560px",
  maxWidth: "100%",
};

const paragraph = {
  color: "#262626",
  fontSize: "16px",
  lineHeight: "26px",
  margin: "0 0 20px",
};

const button = {
  backgroundColor: "#262626",
  color: "#ffffff",
  padding: "14px 28px",
  textDecoration: "none",
  fontSize: "15px",
  fontWeight: "500",
  display: "inline-block",
};

const link = {
  color: "#b34d3d",
  textDecoration: "underline",
};

export function EmailSessionTemplate({
  recordId,
  bookingUrl,
}: EmailSessionTemplateProps) {
  const guideUrl = `${APP_URL}/api/download-pdf?id=${recordId}`;

  return (
    <Html lang="es">
      <Head />
      <Preview>
        En 30 minutos armamos el borrador de tu declaración mensual.
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={paragraph}>
            Hola, soy Ezequiel, de Fiscalio. Tu registro quedó guardado.
          </Text>
          <Text style={paragraph}>
            {bookingUrl
              ? "Si aún no agendas tu sesión gratuita de 30 minutos, puedes hacerlo aquí. En ella armamos"
              : "Responde este correo y acordamos un horario. En una sesión gratuita de 30 minutos armamos"}{" "}
            el borrador de tu declaración mensual con tus CFDIs.
          </Text>
          {bookingUrl && (
            <Section style={{ margin: "0 0 24px" }}>
              <Link href={bookingUrl} style={button}>
                Elegir mi horario
              </Link>
            </Section>
          )}
          <Text style={paragraph}>
            {bookingUrl ? "Después de reservar" : "Cuando tengamos fecha"},
            envíame los XML del mes por correo. Los uso solo para tu borrador y
            los elimino al terminar la sesión. No te pido e.firma ni
            contraseñas, y no tienes que comprar nada.
          </Text>
          {bookingUrl && (
            <Text style={paragraph}>
              ¿Ningún horario te funciona? Responde este correo.
            </Text>
          )}
          <Text style={paragraph}>
            También puedes{" "}
            <Link href={guideUrl} style={link}>
              descargar la guía RESICO
            </Link>
            .
          </Text>
          <Text style={{ ...paragraph, margin: "0" }}>Ezequiel</Text>
        </Container>
      </Body>
    </Html>
  );
}
