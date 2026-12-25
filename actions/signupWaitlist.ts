"use server";

import type { ReactElement } from "react";
import { Resend } from "resend";
import { delay } from "@/lib/utils";
import { EmailTemplate } from "@/components/emails/email-thankyou";
import { EmailSessionTemplate } from "@/components/emails/email-thankyou-session";
import { EmailExportTemplate } from "@/components/emails/email-export-template";
import { saveLead } from "@/lib/airtable";
import {
  appendOriginalUtmParams,
  sanitizeUtmParams,
  type UtmParams,
} from "@/lib/campaign-params";
import { APP_URL, CAL_COM_DEMO_URL } from "@/lib/constants";
import { getSignupIntent, type SignupIntent } from "@/lib/signup-intent";
import { resolveWaitlistSource } from "@/lib/waitlist-source";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM = "Ezequiel de Fiscalio <ezequiel@fiscalio.app>";
const INTERNAL_RECIPIENT = "ezequiel@fiscalio.app";

interface SignupWaitlistRequest {
  email: string;
  source?: string;
  marketingConsent?: boolean;
  utms?: UtmParams;
}

function buildBookingUrl(record: string, source: string, utms: UtmParams) {
  if (!CAL_COM_DEMO_URL) {
    console.error(
      "Falta CAL_COM_DEMO_URL: el correo de sesión sale sin botón de agenda.",
    );
    return undefined;
  }

  const url = new URL("/signup/thank-you", APP_URL);
  url.searchParams.set("id", record);
  url.searchParams.set("source", source);
  url.searchParams.set("placement", "signup_email");
  appendOriginalUtmParams(url.searchParams, utms);
  return url.toString();
}

function buildConfirmation(
  intent: SignupIntent,
  email: string,
  record: string,
  source: string,
  utms: UtmParams,
): { subject: string; react: ReactElement } {
  if (intent === "session") {
    return {
      subject: "Tu sesión gratuita para preparar tu borrador RESICO",
      react: EmailSessionTemplate({
        recordId: record,
        bookingUrl: buildBookingUrl(record, source, utms),
      }),
    };
  }

  if (intent === "template") {
    return {
      subject: "Confirmación: Aquí tienes tu Plantilla de Factura Extranjera",
      react: EmailExportTemplate({ email, recordId: record }),
    };
  }

  return {
    subject: "Aquí tienes tu guía RESICO",
    react: EmailTemplate({ email, recordId: record }),
  };
}

async function sendConfirmation(
  email: string,
  build: () => { subject: string; react: ReactElement },
) {
  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: [email],
      ...build(),
    });
    if (error) console.error("Resend error in signupWaitlist:", error);
  } catch (error) {
    console.error("Resend exception in signupWaitlist:", error);
  }
}

async function notifySessionSignup(
  email: string,
  source: string,
  utms: UtmParams,
) {
  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: [INTERNAL_RECIPIENT],
      subject: "Nueva alta con intención de sesión",
      text: [
        `Email: ${email}`,
        `Source: ${source}`,
        `utm_content: ${utms.utm_content ?? "sin dato"}`,
        `Fecha: ${new Date().toISOString()}`,
      ].join("\n"),
    });
    if (error) console.error("Resend error in session notice:", error);
  } catch (error) {
    console.error("Resend exception in session notice:", error);
  }
}

export async function signupWaitlist(params: SignupWaitlistRequest) {
  try {
    await delay(2);

    const source = resolveWaitlistSource(params.source, "direct");
    const intent = getSignupIntent(source);
    const utms = sanitizeUtmParams(params.utms);

    const record = await saveLead({
      email: params.email,
      source,
      marketingConsent: params.marketingConsent,
    });

    await Promise.all([
      sendConfirmation(params.email, () =>
        buildConfirmation(intent, params.email, record, source, utms),
      ),
      intent === "session"
        ? notifySessionSignup(params.email, source, utms)
        : undefined,
    ]);

    return { record };
  } catch (error) {
    console.error("Error in signupWaitlist:", error);
    return {
      error: "No fue posible guardar tus datos, inténtalo en otra ocasión",
    };
  }
}
