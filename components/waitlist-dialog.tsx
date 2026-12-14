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
import { trackEvent } from "@/lib/analytics";
import { MARKETING_CONSENT_TEXT, PRIVACY_URL } from "@/lib/consent";
import { resolveWaitlistSource } from "@/lib/waitlist-source";

const CONTEXTUAL_COPY: Record<
  string,
  { title: string; description: string; buttonText: string }
> = {
  modelo_3_bovedas: {
    title: "Separa cada depósito en 3 bóvedas",
    description:
      "Únete a la beta privada de Fiscalio y calcula el IVA, el ISR y tu Neto Real de cada cobro. Lo que queda en tu cuenta principal ya es tuyo.",
    buttonText: "Unirme a la beta privada",
  },
  modelo_retenciones: {
    title: "Te depositan menos, no te pagaron menos",
    description:
      "Únete a la beta privada de Fiscalio y calcula la retención de ISR e IVA de cada factura a una empresa. Lo que tu cliente te retiene no se pierde: cuenta como pago de tus impuestos del mes.",
    buttonText: "Unirme a la beta privada",
  },
  blog_sat_no_precarga: {
    title: "Evita los errores del SAT",
    description:
      "Únete a la beta privada de Fiscalio. Conectamos tus facturas y auditamos tus XMLs automáticamente para que no declares con errores.",
    buttonText: "Unirme a la beta privada",
  },
  blog_pue_vs_ppd: {
    title: "Facturado no es cobrado",
    description:
      "Únete a la beta privada de Fiscalio y concilia tus facturas PUE y PPD: qué ingresos ya cuentan para el SAT y cuáles siguen abiertos.",
    buttonText: "Unirme a la beta privada",
  },
  blog_exportacion_servicios: {
    title: "Descarga la plantilla de exportación",
    description:
      "Ingresa tu correo para recibir la plantilla CFDI 4.0 perfecta para facturar al extranjero a tasa 0% y unirte a la beta de Fiscalio.",
    buttonText: "Descargar plantilla gratis",
  },
  blog_declaracion_mensual: {
    title: "Declara en 5 minutos sin errores",
    description:
      "En Fiscalio leemos tus facturas y te decimos qué casillas llenar del portal del SAT. Únete a la beta para tener tranquilidad fiscal.",
    buttonText: "Solicitar acceso a la beta",
  },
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
      const response = await signupWaitlist({
        email: formElements.email.value,
        source,
        marketingConsent,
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
        redirect(`/signup/thank-you?id=${response.record}&source=${source}`);
      }
    });
  };

  const copy = CONTEXTUAL_COPY[source] || {
    title: "Únete a la beta privada",
    description:
      "Regístrate para recibir acceso anticipado a la beta privada de Fiscalio y asegurar tu precio fundador.",
    buttonText: "Solicitar acceso a la beta",
  };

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
            {copy.title}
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
              * Recibirás un email de confirmación y acceso a la guía RESICO
              gratuita. El boletín solo si marcas la casilla.
            </p>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

