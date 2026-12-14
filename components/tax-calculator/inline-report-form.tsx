"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { sendTaxReport } from "@/actions/sendTaxReport";
import { toast } from "sonner";
import { MARKETING_CONSENT_TEXT, PRIVACY_URL } from "@/lib/consent";
import {
  CalculoResult,
  GeneralRegimeResult,
  TipoIngreso,
  TipoCliente,
} from "@/lib/tax-calculator";
import { sendGAEvent } from "@next/third-parties/google";

interface InlineReportFormProps {
  result: CalculoResult;
  generalRegimeResult: GeneralRegimeResult;
  gastosPercent: number;
  tipoIngreso: TipoIngreso;
  tipoCliente: TipoCliente;
  date: string;
}

export function InlineReportForm({
  result,
  generalRegimeResult,
  gastosPercent,
  tipoIngreso,
  tipoCliente,
  date,
}: InlineReportFormProps) {
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    startTransition(async () => {
      const response = await sendTaxReport({
        email,
        result,
        generalRegimeResult,
        gastosPercent,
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
          source: "inline_form",
          marketing_consent: marketingConsent,
        });
        toast.success("Informe enviado", {
          description: `Hemos enviado el reporte a ${email}. Revisa tu bandeja de entrada.`,
        });
        setEmail("");
        setMarketingConsent(false);
      }
    });
  };

  return (
    <div className="bg-zinc-50 dark:bg-zinc-900/50 border-t border-border p-4 md:p-6 font-sans">
      <div className="max-w-xl mx-auto space-y-4 text-center sm:text-left">
        <div>
          <h3 className="font-display font-semibold text-foreground text-lg">
            ¿Quieres este reporte en PDF?
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Te enviamos tu cálculo de impuestos RESICO y la comparativa con el
            régimen general a tu correo.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 rounded-none border-border focus:border-black dark:focus:border-white transition-colors bg-background"
            />
            <Button
              type="submit"
              disabled={isPending || result.subtotal <= 0}
              className="h-12 px-6 rounded-none font-bold uppercase tracking-widest text-xs flex-shrink-0"
            >
              {isPending ? "Enviando..." : "Obtener PDF Gratis"}
              {!isPending && <ArrowRightIcon className="h-3.5 w-3.5 ml-2" />}
            </Button>
          </div>

          <div className="flex items-start gap-3 text-left">
            <Checkbox
              id="inline-marketing-consent"
              checked={marketingConsent}
              onCheckedChange={(value) => setMarketingConsent(value === true)}
              disabled={isPending}
              className="mt-0.5"
            />
            <div className="text-[11px] leading-relaxed text-muted-foreground">
              <label
                htmlFor="inline-marketing-consent"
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
        </form>

        <p className="text-[10px] text-muted-foreground uppercase tracking-wide leading-relaxed text-left">
          * Te enviaremos tu reporte a este correo. Si además quieres recibir
          novedades y contenido de Fiscalio, marca la casilla de marketing.
        </p>
      </div>
    </div>
  );
}
