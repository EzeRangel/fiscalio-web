"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import Link from "next/link";
import { ArrowRightIcon, MailIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { sendTaxReport } from "@/actions/sendTaxReport";
import { toast } from "sonner";
import { CalculoResult, TipoIngreso, TipoCliente } from "@/lib/tax-calculator";
import { sendGAEvent } from "@next/third-parties/google";
import { MARKETING_CONSENT_TEXT, PRIVACY_URL } from "@/lib/consent";

interface SendReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: CalculoResult;
  tipoIngreso: TipoIngreso;
  tipoCliente: TipoCliente;
  date: string;
}

export function SendReportDialog({
  open,
  onOpenChange,
  result,
  tipoIngreso,
  tipoCliente,
  date,
}: SendReportDialogProps) {
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const hasTrackedRequest = useRef(false);

  useEffect(() => {
    if (open) {
      if (!hasTrackedRequest.current) {
        sendGAEvent("event", "tax_report_requested", {});
        hasTrackedRequest.current = true;
      }
    } else {
      hasTrackedRequest.current = false;
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    startTransition(async () => {
      const response = await sendTaxReport({
        email,
        result,
        tipoIngreso,
        tipoCliente,
        date,
        marketingConsent,
      });

      if (response?.error) {
        toast.error("Error al enviar", {
          description: response.error,
        });
      } else {
        sendGAEvent("event", "tax_report_sent", {
          tipo_ingreso: tipoIngreso,
          tipo_cliente: tipoCliente,
          marketing_consent: marketingConsent,
        });
        toast.success("Informe enviado", {
          description: `Hemos enviado el reporte a ${email}. Revisa tu bandeja de entrada.`,
        });
        onOpenChange(false);
        setEmail("");
        setMarketingConsent(false);
      }
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setMarketingConsent(false);
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md rounded-none border border-border font-sans bg-card">
        <DialogHeader className="space-y-3">
          <DialogTitle className="text-xl font-semibold tracking-tight font-display text-foreground">
            Exportar Cálculo Mensual (PDF Gratis)
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed tracking-wide font-sans">
            Recibe el desglose detallado de tus 3 Bóvedas de impuestos y el calendario fiscal RESICO directamente en tu bandeja de entrada.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          <div className="space-y-1">
            <label
              htmlFor="email-report"
              className="text-xs uppercase tracking-widest text-muted-foreground font-semibold"
            >
              Tu correo electrónico
            </label>
            <Input
              id="email-report"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11 rounded-none border border-border focus:border-black dark:focus:border-white transition-colors text-sm px-3"
            />
          </div>

          <div className="flex items-start gap-3">
            <Checkbox
              id="report-marketing-consent"
              checked={marketingConsent}
              onCheckedChange={(value) => setMarketingConsent(value === true)}
              disabled={isPending}
              className="mt-0.5"
            />
            <div className="text-[11px] leading-relaxed text-muted-foreground">
              <label
                htmlFor="report-marketing-consent"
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
            className="w-full h-11 text-xs tracking-[0.1em] rounded-none font-bold uppercase"
            disabled={isPending}
          >
            {isPending ? "ENVIANDO..." : "ENVIAR PDF A MI CORREO"}
            {!isPending && <ArrowRightIcon className="h-3.5 w-3.5 ml-2" />}
          </Button>

          <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-none font-sans">
            <p className="text-[10px] text-muted-foreground leading-relaxed tracking-wide uppercase">
              * Te enviaremos tu reporte a este correo. Si además quieres recibir
              novedades y contenido de Fiscalio, marca la casilla de marketing.
            </p>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
