"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Download, FileText } from "lucide-react";
import { CalInline, type SignupPlacement } from "@/components/cal-inline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { UtmParams } from "@/lib/campaign-params";
import type { SignupIntent } from "@/lib/signup-intent";

const CONTACT_EMAIL = "ezequiel@fiscalio.app";

interface ThankYouContentProps {
  leadId: string;
  source: string;
  intent: SignupIntent;
  placement: SignupPlacement;
  originalUtms: UtmParams;
  bookingEnabled: boolean;
}

const DOWNLOADS = {
  guide: {
    title: "Guía RESICO 2026",
    meta: "PDF • 12 páginas • Actualizado Febrero 2026",
    description:
      "Una guía práctica del régimen para personas físicas que preparan su propia declaración.",
    items: [
      "Requisitos para tributar en RESICO",
      "Cómo evitar errores que te cuestan dinero",
      "Cómo llevar control sin ser contador",
    ],
    button: "Descargar la guía RESICO (PDF)",
    disclaimer:
      "Esta guía es informativa y no sustituye la asesoría de un contador.",
    query: "",
  },
  template: {
    title: "Plantilla Factura Extranjera",
    meta: "PDF • Actualizado Julio 2026",
    description:
      "Plantilla CFDI 4.0 para facturar servicios al extranjero con IVA 0%.",
    items: [
      "RFC genérico extranjero y Tax ID",
      "Claves de objeto de impuesto (02) y exportación (02)",
      "Campos obligatorios para IVA 0%",
      "Requisitos de rastro bancario SPEI",
    ],
    button: "Descargar la plantilla (PDF)",
    disclaimer:
      "Esta plantilla es una guía de llenado y no sustituye la asesoría de un contador.",
    query: "&file=template",
  },
};

function ContactLink() {
  return (
    <a
      href={`mailto:${CONTACT_EMAIL}`}
      className="text-foreground underline underline-offset-4"
    >
      {CONTACT_EMAIL}
    </a>
  );
}

function PageHeading({ title, intro }: { title: string; intro: string }) {
  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <Badge
        variant="outline"
        className="rounded-none border-accent-amber-muted px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-accent-rust"
      >
        REGISTRO_GUARDADO
      </Badge>
      <h1 className="font-display text-3xl font-medium leading-tight tracking-tight lg:text-5xl">
        {title}
      </h1>
      <p className="text-sm leading-relaxed text-muted-foreground lg:text-base">
        {intro}
      </p>
    </div>
  );
}

function DownloadCard({
  kind,
  leadId,
  secondary = false,
}: {
  kind: keyof typeof DOWNLOADS;
  leadId: string;
  secondary?: boolean;
}) {
  const download = DOWNLOADS[kind];

  return (
    <section className="mx-auto max-w-3xl space-y-8 border border-border bg-muted/30 p-6 sm:p-10">
      <div className="flex flex-col items-start gap-6 sm:flex-row">
        <div className="border border-border bg-background p-4">
          <FileText className="h-6 w-6 text-accent-rust" />
        </div>
        <div className="flex-1 space-y-3">
          <h2 className="font-display text-xl font-medium tracking-tight">
            {download.title}
          </h2>
          <p className="text-xs text-muted-foreground">{download.meta}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {download.description}
          </p>
          <ul className="space-y-2 pt-2">
            {download.items.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm text-muted-foreground"
              >
                <Check className="mt-1 h-3 w-3 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-3 text-center">
        {leadId ? (
          <Button
            asChild
            size="lg"
            variant={secondary ? "outline" : "default"}
            className="h-auto min-h-12 w-full whitespace-normal rounded-none text-xs uppercase tracking-[0.15em]"
          >
            <a href={`/api/download-pdf?id=${leadId}${download.query}`}>
              <Download className="mr-3 h-3.5 w-3.5" />
              {download.button}
            </a>
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">
            Abre el enlace de descarga que te enviamos por correo.
          </p>
        )}
        <p className="text-xs text-muted-foreground">{download.disclaimer}</p>
      </div>
    </section>
  );
}

function SessionContent({
  leadId,
  source,
  placement,
  originalUtms,
  bookingEnabled,
}: Omit<ThankYouContentProps, "intent">) {
  return (
    <div className="space-y-16">
      <PageHeading
        title={
          bookingEnabled
            ? "Elige el horario de tu sesión"
            : "Acordemos el horario de tu sesión"
        }
        intro="Tu registro quedó guardado. En 30 minutos armamos el borrador de tu declaración mensual con tus CFDIs."
      />

      <div className="space-y-6">
        {bookingEnabled && (
          <CalInline
            leadId={leadId}
            source={source}
            placement={placement}
            originalUtms={originalUtms}
          />
        )}
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          {bookingEnabled
            ? "¿Ningún horario te funciona? Escríbeme a "
            : "Escríbeme y acordamos un horario: "}
          <ContactLink />
          {bookingEnabled && "."}
        </p>
      </div>

      <section className="mx-auto max-w-3xl space-y-6 border-t border-border pt-12">
        <h2 className="font-display text-2xl font-medium tracking-tight">
          Qué preparar
        </h2>
        <ul className="space-y-4 text-sm leading-relaxed">
          <li className="flex items-start gap-3">
            <Check className="mt-1 h-3.5 w-3.5 flex-shrink-0 text-accent-rust" />
            <span>
              Envía los XML del mes a <ContactLink /> a más tardar 24 horas
              antes de la sesión.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <Check className="mt-1 h-3.5 w-3.5 flex-shrink-0 text-accent-rust" />
            <span>Ten claro qué facturas ya cobraste.</span>
          </li>
        </ul>
        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            Uso tus CFDIs solo para preparar tu borrador y los elimino al
            terminar la sesión.
          </p>
          <p>
            Fiscalio no te pide e.firma ni contraseñas. Para descargar los XML
            del SAT sí necesitas entrar tú a tu cuenta.
          </p>
        </div>
      </section>

      <DownloadCard kind="guide" leadId={leadId} secondary />
    </div>
  );
}

export function ThankYouContent({ intent, ...props }: ThankYouContentProps) {
  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border font-mono">
        <div className="container mx-auto flex h-16 items-center justify-between px-6 lg:px-12">
          <Link
            href="/"
            className="flex items-center gap-3 transition-opacity hover:opacity-70"
          >
            <Image
              src="/logo.png"
              width={20}
              height={20}
              alt="Logotipo de Fiscalio"
            />
            <span className="text-sm tracking-tight">FISCALIO</span>
          </Link>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="h-8 text-xs tracking-wider"
          >
            <Link href="/">
              <ArrowLeft className="mr-2 h-3 w-3" />
              VOLVER
            </Link>
          </Button>
        </div>
      </nav>

      <main className="container mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-20">
        {intent === "session" ? (
          <SessionContent {...props} />
        ) : (
          <div className="space-y-12">
            <PageHeading
              title={
                intent === "template"
                  ? "Tu plantilla está lista"
                  : "Tu guía está lista"
              }
              intro="Descárgala aquí. También te enviamos el enlace por correo."
            />
            <DownloadCard kind={intent} leadId={props.leadId} />
          </div>
        )}
      </main>
    </div>
  );
}
