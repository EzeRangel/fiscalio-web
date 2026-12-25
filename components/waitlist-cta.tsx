"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSignupIntent } from "@/lib/signup-intent";
import { resolveWaitlistSource } from "@/lib/waitlist-source";

const DEFAULT_SOURCE = "calculadora_resico_beta";

function CtaLink({ source }: { source: string }) {
  return (
    <Link href={`?dialog=open&source=${source}`} scroll={false}>
      <Button
        size="lg"
        className="w-full text-xs tracking-[0.15em] h-14 rounded-none uppercase mb-1"
      >
        Prepara tu borrador gratis
        <ArrowRight className="h-3.5 w-3.5 ml-3" />
      </Button>
    </Link>
  );
}

function CtaWithSource() {
  const params = useSearchParams();

  const source = resolveWaitlistSource(
    params.get("source") ?? undefined,
    DEFAULT_SOURCE,
  );

  return (
    <CtaLink
      source={getSignupIntent(source) === "session" ? source : DEFAULT_SOURCE}
    />
  );
}

export function WaitlistCta() {
  return (
    <Suspense fallback={<CtaLink source={DEFAULT_SOURCE} />}>
      <CtaWithSource />
    </Suspense>
  );
}
