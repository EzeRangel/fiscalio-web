"use client";

import {
  FormEventHandler,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import {
  redirect,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { signupWaitlist } from "@/actions/signupWaitlist";
import { toast } from "sonner";
import { getCampaignParams, trackEvent } from "@/lib/analytics";
import { sanitizeUtmParams } from "@/lib/campaign-params";
import { MARKETING_CONSENT_TEXT, PRIVACY_URL } from "@/lib/consent";
import { rememberSignupEmail } from "@/lib/signup-email-storage";
import { getSignupIntent, type SignupIntent } from "@/lib/signup-intent";
import { resolveWaitlistSource } from "@/lib/waitlist-source";

const INTENT_COPY: Record<
  SignupIntent,
  { title: string; description: string; buttonText: string; note: string }
> = {
  session: {
    title: "Prepara tu borrador gratis",
    description:
      "Sesión gratuita de 30 minutos. Elige un horario y armamos el borrador de tu declaración mensual con tus CFDIs.",
    buttonText: "Continuar",
    note: "Te enviaremos un correo para elegir tu horario y la guía RESICO gratuita. El boletín, solo si marcas la casilla.",
  },
  template: {
    title: "Descarga la plantilla de exportación",
    description:
      "Ingresa tu correo para recibir la plantilla CFDI 4.0 para facturar servicios al extranjero con IVA 0%.",
    buttonText: "Descargar plantilla gratis",
    note: "Te enviaremos un correo con la plantilla. El boletín, solo si marcas la casilla.",
  },
  guide: {
    title: "Recibe la guía RESICO",
    description: "Te enviamos la guía práctica en PDF a tu correo.",
    buttonText: "Recibir la guía",
    note: "Te enviaremos un correo con la guía RESICO gratuita. El boletín, solo si marcas la casilla.",
  },
};

const SESSION_TITLES: Record<string, string> = {
  modelo_3_bovedas: "Separa cada depósito en 3 bóvedas",
  modelo_retenciones: "Te depositan menos, no te pagaron menos",
  blog_sat_no_precarga: "Evita los errores del SAT",
  blog_pue_vs_ppd: "Facturado no es cobrado",
};

export function WaitlistDialog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [marketingConsent, setMarketingConsent] = useState(false);

  const query = searchParams.get("dialog");
  const source = resolveWaitlistSource(
    searchParams.get("source") ?? undefined,
    "direct",
  );
  const open = !!query && query === "open";
  const hasTrackedOpen = useRef(false);

  useEffect(() => {
    if (open) {
      if (!hasTrackedOpen.current) {
        trackEvent("waitlist_dialog_opened", {
          trigger_location: source,
          page_path: pathname,
        });
        hasTrackedOpen.current = true;
      }
    } else {
      hasTrackedOpen.current = false;
    }
  }, [open, source, pathname]);

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formElements = form.elements as typeof form.elements & {
      email: { value: string };
    };

    startTransition(async () => {
      const email = formElements.email.value;
      const response = await signupWaitlist({
        email,
        source,
        marketingConsent,
        utms: sanitizeUtmParams(getCampaignParams()),
      });

      if (response?.error || !response.record) {
        const errorMessage =
          response.error ??
          "El servicio de la waitlist no pudo guardar tu email.";

        toast.error("Ocurrió un error", {
          description: errorMessage,
        });
      } else {
        trackEvent("waitlist_signup", {
          method: "email",
          signup_source: source,
          marketing_consent: marketingConsent,
          page_path: pathname,
        });
        rememberSignupEmail(email);
        redirect(`/signup/thank-you?id=${response.record}&source=${source}`);
      }
    });
  };

  const intent = getSignupIntent(source);
  const copy = INTENT_COPY[intent];
  const title =
    (intent === "session" && SESSION_TITLES[source]) || copy.title;

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        const params = new URLSearchParams(searchParams.toString());

        if (open) {
          params.set("dialog", "open");
        } else {
          params.delete("dialog");
          params.delete("source");
          setMarketingConsent(false);
        }

        router.push(`${pathname}?${params.toString()}`, { scroll: false });
      }}
    >
      <DialogContent className="sm:max-w-md rounded-none border-2">
        <DialogHeader className="space-y-4">
          <DialogTitle className="text-2xl font-medium tracking-tight font-display">
            {title}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed tracking-wide font-display">
            {copy.description}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-[10px] tracking-[0.2em] text-muted-foreground font-mono"
            >
              EMAIL_ADDRESS
            </label>
            <Input
              name="email"
              id="email"
              type="email"
              placeholder="tu@email.com"
              required
              className="h-12 rounded-none border-2 font-mono text-sm"
            />
          </div>
          <div className="flex items-start gap-3">
            <Checkbox
              id="waitlist-marketing-consent"
              checked={marketingConsent}
              onCheckedChange={(value) => setMarketingConsent(value === true)}
              disabled={isPending}
              className="mt-0.5"
            />
            <div className="text-[11px] leading-relaxed text-muted-foreground">
              <label
                htmlFor="waitlist-marketing-consent"
                className="cursor-pointer"
              >
                {MARKETING_CONSENT_TEXT}
              </label>{" "}
              <Link
                href={PRIVACY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2"
              >
                Aviso de privacidad
              </Link>
            </div>
          </div>
          <Button
            type="submit"
            className="w-full h-12 text-xs tracking-[0.2em] rounded-none font-bold uppercase"
            disabled={isPending}
          >
            {isPending ? "Procesando..." : copy.buttonText}
            {!isPending && <ArrowRightIcon className="h-3.5 w-3.5 ml-3" />}
          </Button>

          <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800">
            <p className="text-[10px] text-muted-foreground leading-relaxed tracking-wide uppercase">
              * {copy.note}
            </p>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

