export const AIRTABLE_ACCESS_TOKEN = process.env.AIRTABLE_ACCESS_TOKEN || "";
export const AIRTABLE_BASE = process.env.AIRTABLE_BASE || "";

function normalizeAppUrl(value: string | undefined): string {
  const url = value?.trim().replace(/\/+$/, "");
  if (!url) return "https://fiscalio.app";
  if (/^https?:\/\//i.test(url)) return url;
  return /^(localhost|127\.0\.0\.1)(:|$)/.test(url)
    ? `http://${url}`
    : `https://${url}`;
}

export const APP_URL = normalizeAppUrl(process.env.NEXT_PUBLIC_APP_URL);

export const PRODUCTION_URL =
  process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL || "";

export const PUBLIC_GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";

export const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "";

export const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";
export const GITHUB_RELEASES_REPO = process.env.GITHUB_RELEASES_REPO || "";

export const CAL_COM_BOOKING_URL = process.env.CAL_COM_BOOKING_URL || "";

export const CAL_COM_DEMO_URL = process.env.CAL_COM_DEMO_URL || "";

export const PUBLIC_META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
