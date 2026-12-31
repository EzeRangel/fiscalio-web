"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { signupWaitlist } from "@/actions/signupWaitlist";
import { getCampaignParams, trackEvent } from "@/lib/analytics";
import { sanitizeUtmParams } from "@/lib/campaign-params";
import { rememberSignupEmail } from "@/lib/signup-email-storage";

interface WaitlistSignup {
  email: string;
  source: string;
  marketingConsent: boolean;
}

export function useWaitlistSignup() {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const signup = ({ email, source, marketingConsent }: WaitlistSignup) => {
    startTransition(async () => {
      const response = await signupWaitlist({
        email,
        source,
        marketingConsent,
        utms: sanitizeUtmParams(getCampaignParams()),
      }).catch(() => ({
        error: "Revisa tu conexión e inténtalo de nuevo.",
        record: undefined,
      }));

      if (response.error || !response.record) {
        toast.error("Ocurrió un error", {
          description:
            response.error ?? "No pudimos guardar tu correo. Inténtalo de nuevo.",
        });
        return;
      }

      trackEvent("waitlist_signup", {
        method: "email",
        signup_source: source,
        marketing_consent: marketingConsent,
        page_path: pathname,
      });
      rememberSignupEmail(email);
      router.push(`/signup/thank-you?id=${response.record}&source=${source}`);
    });
  };

  return { signup, isPending };
}
