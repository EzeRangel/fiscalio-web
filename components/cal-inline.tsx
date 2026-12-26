"use client";

import { useEffect, useState } from "react";
import Cal from "@calcom/embed-react";
import { getCampaignParams, storeCampaignParams } from "@/lib/analytics";
import {
  CAL_LINK,
  CAL_NAMESPACE,
  prepareCal,
  setCalContext,
} from "@/lib/cal-events";
import { sanitizeUtmParams, type UtmParams } from "@/lib/campaign-params";
import { getSignupEmail } from "@/lib/signup-email-storage";

export type SignupPlacement = "signup_thank_you" | "signup_email";

interface CalInlineProps {
  leadId: string;
  source: string;
  placement: SignupPlacement;
  originalUtms: UtmParams;
}

function resolveUtms(originalUtms: UtmParams): UtmParams {
  const current = getCampaignParams();
  if (Object.keys(originalUtms).length === 0) return sanitizeUtmParams(current);
  if (Object.keys(current).length === 0) storeCampaignParams(originalUtms);
  return originalUtms;
}

export function CalInline({
  leadId,
  source,
  placement,
  originalUtms,
}: CalInlineProps) {
  const [config, setConfig] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    let cancelled = false;

    const email = getSignupEmail();
    const nextConfig: Record<string, string> = {
      layout: "month_view",
      ...(email && { email }),
      ...resolveUtms(originalUtms),
      ...(leadId && { "metadata[lead_id]": leadId }),
      "metadata[signup_source]": source,
      "metadata[placement]": placement,
    };

    setCalContext({
      page: "signup-thank-you",
      placement,
      signupSource: source,
      calendarViewKey: `fiscalio_calendar_view_${placement}`,
    });

    prepareCal({ forwardQueryParams: false }).then(() => {
      if (!cancelled) setConfig(nextConfig);
    });

    return () => {
      cancelled = true;
    };
  }, [leadId, source, placement, originalUtms]);

  return (
    <div className="min-h-[640px] w-full border border-border bg-card">
      {config ? (
        <Cal
          namespace={CAL_NAMESPACE}
          calLink={CAL_LINK}
          config={config}
          className="min-h-[640px] w-full overflow-auto"
        />
      ) : (
        <p
          role="status"
          className="flex min-h-[640px] items-center justify-center text-sm text-muted-foreground"
        >
          Cargando horarios…
        </p>
      )}
    </div>
  );
}
