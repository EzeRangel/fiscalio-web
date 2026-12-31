"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useWaitlistSignup } from "@/hooks/use-waitlist-signup";
import { MARKETING_CONSENT_TEXT, PRIVACY_URL } from "@/lib/consent";
import { getSignupIntent } from "@/lib/signup-intent";
import { resolveWaitlistSource } from "@/lib/waitlist-source";

const DEFAULT_SOURCE = "calculadora_resico_beta";

function getSource() {
  const params = new URLSearchParams(window.location.search);
  const source = resolveWaitlistSource(
    params.get("source") ?? undefined,
    DEFAULT_SOURCE,
  );
  return getSignupIntent(source) === "session" ? source : DEFAULT_SOURCE;
}

export function DraftCta() {
  const { signup, isPending } = useWaitlistSignup();
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    signup({ email, source: getSource(), marketingConsent });
  };

  return (
    <section
      aria-labelledby="draft-cta-title"
      className="bg-foreground px-5 py-8 text-background md:px-10 md:py-12"
    >
      <div className="grid gap-4 md:grid-cols-2 md:gap-10">
        <h3
          id="draft-cta-title"
          className="font-display text-2xl font-medium leading-tight tracking-tight text-balance"
        >
          De la estimación a tu borrador del mes
        </h3>
        <p className="text-base leading-relaxed text-background/70">
          Deja tu correo y elige un horario. En una sesión gratuita de 30
          minutos armamos el borrador de tu declaración mensual con tus CFDIs.
          Sin e.firma, sin contraseñas y sin obligación de comprar.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8">
        <label htmlFor="draft-email" className="text-sm font-medium">
          Tu correo
        </label>
        <div className="mt-2 flex flex-col gap-2 border-background/40 transition-[color,box-shadow] sm:flex-row sm:gap-0 sm:border sm:has-[input:focus]:border-background sm:has-[input:focus]:ring-[3px] sm:has-[input:focus]:ring-background/50">
          <input
            id="draft-email"
            name="email"
            type="email"
            autoComplete="email"
            enterKeyHint="go"
            placeholder="tu@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            readOnly={isPending}
            required
            className="h-12 w-full min-w-0 shrink-0 rounded-none border border-background/40 bg-transparent px-4 text-base text-background outline-none transition-[color,box-shadow] placeholder:text-background/50 focus:border-background focus:ring-[3px] focus:ring-background/50 sm:flex-1 sm:border-0 sm:focus:ring-0"
          />
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 bg-background px-2 text-xs font-medium uppercase tracking-[0.15em] text-foreground outline-none sm:gap-3 sm:px-6 transition-[color,box-shadow] hover:bg-background/90 focus-visible:ring-[3px] focus-visible:ring-background/50 disabled:cursor-wait disabled:opacity-70"
          >
            {isPending ? "Guardando tu correo…" : "Prepara tu borrador gratis"}
            {!isPending && <ArrowRight className="hidden h-3.5 w-3.5 sm:block" aria-hidden />}
          </button>
        </div>

        <div className="mt-4 flex items-start gap-3 text-xs leading-relaxed text-background/70">
          <Checkbox
            id="draft-marketing-consent"
            checked={marketingConsent}
            onCheckedChange={(value) => setMarketingConsent(value === true)}
            disabled={isPending}
            className="mt-0.5 rounded-none border-background/60 focus-visible:ring-[3px] focus-visible:ring-background/50 data-[state=checked]:bg-background data-[state=checked]:text-foreground"
          />
          <p>
            <label htmlFor="draft-marketing-consent" className="cursor-pointer">
              {MARKETING_CONSENT_TEXT}
            </label>{" "}
            <Link
              href={PRIVACY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-background"
            >
              Aviso de privacidad
            </Link>
          </p>
        </div>
      </form>
    </section>
  );
}
