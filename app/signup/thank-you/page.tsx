import type { Metadata } from "next";
import type { SignupPlacement } from "@/components/cal-inline";
import { readOriginalUtmParams } from "@/lib/campaign-params";
import { CAL_COM_DEMO_URL } from "@/lib/constants";
import { getSignupIntent } from "@/lib/signup-intent";
import { resolveWaitlistSource } from "@/lib/waitlist-source";
import { ThankYouContent } from "./thank-you-content";

export const metadata: Metadata = {
  title: "Registro guardado — Fiscalio",
  robots: { index: false, follow: false },
};

const RECORD_ID_PATTERN = /^rec[A-Za-z0-9]{14}$/;

interface ThankYouPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ThankYouPage({
  searchParams,
}: ThankYouPageProps) {
  const query = await searchParams;
  const id = Array.isArray(query.id) ? query.id[0] : query.id;
  const source = resolveWaitlistSource(query.source);
  const placement: SignupPlacement =
    query.placement === "signup_email" ? "signup_email" : "signup_thank_you";

  return (
    <ThankYouContent
      leadId={id && RECORD_ID_PATTERN.test(id) ? id : ""}
      source={source}
      intent={getSignupIntent(source)}
      placement={placement}
      originalUtms={readOriginalUtmParams(query)}
      bookingEnabled={Boolean(CAL_COM_DEMO_URL)}
    />
  );
}
