import airtable from "airtable";
import { AIRTABLE_ACCESS_TOKEN, AIRTABLE_BASE } from "./constants";
import { CONSENT_VERSION, MARKETING_CONSENT_TEXT } from "./consent";

const LEADS_TABLE = "Waitlist";

function configureAirtable() {
  try {
    airtable.configure({
      endpointUrl: "https://api.airtable.com",
      apiKey: AIRTABLE_ACCESS_TOKEN,
    });

    const base = airtable.base(AIRTABLE_BASE);
    return base;
  } catch (error) {
    console.error("Error al configurar Airtable:", error);
    return null;
  }
}

function formatDate(date: Date, format: string) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return format
    .replace("YYYY", `${year}`)
    .replace("MM", month)
    .replace("DD", day);
}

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
  const fields: Record<string, string | boolean> = {
    Email: input.email,
    "Created at": formatDate(date, "YYYY-MM-DD"),
    Source: input.source,
  };

  if (input.marketingConsent !== undefined) {
    const hasConsentEvidence = Boolean(
      input.marketingConsent && MARKETING_CONSENT_TEXT && CONSENT_VERSION
    );

    fields["Consent marketing"] = hasConsentEvidence;

    if (input.marketingConsent && !hasConsentEvidence) {
      console.error(
        "Consentimiento de marketing sin texto o versión; se registra como false."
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
        reject(
          err || new Error("No se pudo crear el registro en la lista de espera.")
        );
        return;
      }

      resolve(record.getId());
    });
  });
}
