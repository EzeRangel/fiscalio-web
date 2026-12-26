import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Code2,
  Camera,
  Store,
} from "lucide-react";

import { Faqs } from "@/components/faqs";
import Image from "next/image";
import { WaitlistDialog } from "@/components/waitlist-dialog";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { ClassificationScene } from "@/components/product/classification-scene";
import { DraftScene } from "@/components/product/draft-scene";
import { SupplierScene } from "@/components/product/supplier-scene";
import { SceneStage } from "@/components/product/scene-stage";
import { UploadScene } from "@/components/product/upload-scene";
import ArtBackground from "../public/on_the_bure_near_aylsham_norfolk_1951.16.174.jpg";
import type { Metadata } from "next";

const TITLE = "Tu borrador RESICO del mes, con tus CFDIs | Fiscalio";
const DESCRIPTION =
  "En una sesión gratuita de 30 minutos armamos el borrador de tu declaración mensual RESICO con tus CFDIs. Sin e.firma, sin contraseñas y sin obligación de comprar.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    locale: "es_MX",
  },
};

const steps = [
  {
    num: "01",
    title: "Cargas los XML",
    description:
      "Arrastras los CFDI del mes, emitidos y recibidos. Fiscalio lee RFC, conceptos, importes, impuestos y retenciones.",
    scene: UploadScene,
    stage: "px-4 pt-6 pb-24 sm:px-10 sm:pt-10 sm:pb-32",
    art: "object-bottom",
  },
  {
    num: "02",
    title: "Revisas la clasificación sugerida",
    description:
      "Cuando reconoce una factura, sugiere una cuenta contable. Tú la confirmas o eliges otra.",
    scene: ClassificationScene,
    stage: "px-4 pt-24 pb-6 sm:px-10 sm:pt-36 sm:pb-10",
    art: "object-center",
  },
  {
    num: "03",
    title: "Obtienes el borrador",
    description:
      "ISR, IVA y retenciones del mes, con la lista de facturas que forman cada total. Lo revisas antes de presentar tu declaración.",
    scene: null,
  },
];

const comparison = [
  {
    label: "Forma de pago",
    cloud: "Suscripción",
    local: "Sin mensualidad",
    highlight: true,
  },
  {
    label: "Precio",
    cloud: "Cada mes o cada año",
    local: "$486 IVA incluido, una sola vez",
    highlight: true,
  },
  {
    label: "Ubicación de datos",
    cloud: "Servidores externos",
    local: "Tu computadora",
  },
  {
    label: "Uso sin internet",
    cloud: "Depende del servicio",
    local: "Sí, salvo para actualizar",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background font-mono">
      <Suspense>
        <WaitlistDialog />
      </Suspense>

      {/* Navigation */}
      <nav className="border-b border-border">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between h-16">
            <Logo />
            <div className="hidden md:flex items-center gap-4 lg:gap-6 xl:gap-10 text-xs tracking-wider text-muted-foreground">
              <a href="#proceso" className="hover:text-foreground">
                <span className="hidden xl:inline">[01] </span>
                PROCESO
              </a>
              <a href="#proveedores" className="hover:text-foreground">
                <span className="hidden xl:inline">[02] </span>
                PROVEEDORES
              </a>
              <a href="#datos" className="hover:text-foreground">
                <span className="hidden xl:inline">[03] </span>
                TUS DATOS
              </a>
              <a href="#comparacion" className="hover:text-foreground">
                <span className="hidden xl:inline">[04] </span>
                COMPARAR
              </a>
              <Link
                href="/calculadora-resico"
                className="hover:text-foreground"
              >
                CALCULAR
              </Link>
              <Link href="/blog" className="hover:text-foreground">
                BLOG
              </Link>
            </div>
            <Link href="?dialog=open&source=nav">
              <Button size="sm" className="text-xs tracking-wider h-8">
                AGENDAR
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="border-b border-border">
        <div className="container mx-auto">
          {/* Hero Content - Centered */}
          <div className="flex flex-col items-center text-center py-20 lg:py-32 px-6 lg:px-12">
            <div className="max-w-4xl space-y-12">
              <div className="space-y-8">
                <Badge
                  variant="outline"
                  className="text-[10px] tracking-[0.2em] font-mono rounded-none px-3 py-1 border-accent-amber/30 text-accent-rust uppercase"
                >
                  ACCESO ANTICIPADO: BETA PRIVADA
                </Badge>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-medium tracking-tight leading-[1.1]">
                  Tu borrador RESICO del mes,
                  <br />
                  <span className="text-muted-foreground">con tus CFDIs</span>
                </h1>
              </div>

              <p className="text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto tracking-wide">
                En una sesión gratuita de 30 minutos armamos el borrador de tu
                declaración mensual. Sin e.firma, sin contraseñas y sin
                obligación de comprar.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="?dialog=open&source=hero">
                  <Button
                    size="lg"
                    className="text-xs tracking-[0.15em] h-12 px-8 rounded-none uppercase"
                  >
                    Prepara tu borrador gratis
                    <ArrowRight className="h-3.5 w-3.5 ml-3" />
                  </Button>
                </Link>
              </div>
              <p className="text-xs text-muted-foreground tracking-wide">
                Compatible con Windows y Mac con procesador Intel.
              </p>
            </div>
          </div>

          <div className="relative mb-20 lg:mx-auto lg:max-w-[1181px]">
            <Image
              src={ArtBackground}
              fill
              sizes="(min-width: 1181px) 1181px, 100vw"
              className="object-cover"
              alt="On the Bure, near Aylsham, Norfolk - Attributed to James Bulwer"
            />
            <div className="relative px-4 py-10 sm:px-10 sm:py-20 lg:px-24 lg:py-40">
              <DraftScene />
            </div>
          </div>
        </div>
      </section>

      {/* Context Section */}
      <section className="bg-foreground text-background">
        <div className="container mx-auto px-6 lg:px-12 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <span className="text-[10px] tracking-[0.3em] text-background/50">
                [00] CONTEXTO
              </span>
              <h2 className="font-display text-2xl lg:text-3xl font-medium tracking-tight mt-6 leading-tight">
                Preparar la declaración empieza por ordenar los XML
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-6 lg:pt-10">
              <p className="text-sm text-background/70 leading-relaxed tracking-wide">
                Cada mes hay que juntar facturas, separar las cobradas y sumar
                ISR, IVA y retenciones. En una hoja de cálculo, cada paso es
                manual.
              </p>
              <p className="text-lg tracking-tight text-background">
                Fiscalio parte de tus CFDIs y arma el borrador.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section id="proceso" className="border-b border-border">
        <div className="container mx-auto px-6 lg:px-12">
          {/* Section Header */}
          <div className="py-16 lg:py-20 border-b border-border">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4">
                <span className="text-[10px] tracking-[0.3em] text-muted-foreground">
                  [01] PROCESO
                </span>
              </div>
              <div className="lg:col-span-8">
                <h2 className="font-display font-medium text-2xl lg:text-3xl tracking-tight">
                  De tus XML al borrador del mes
                </h2>
              </div>
            </div>
          </div>

          {/* Steps */}
          {steps.map((step) => (
            <div
              key={step.num}
              className="py-12 lg:py-16 border-b border-border last:border-b-0"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-1">
                  <span className="text-3xl lg:text-4xl text-muted-foreground/30">
                    {step.num}
                  </span>
                </div>
                <div
                  className={
                    step.scene
                      ? "lg:col-span-4 space-y-4"
                      : "lg:col-span-11 space-y-4"
                  }
                >
                  <h3 className="text-lg tracking-tight font-display font-medium">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed tracking-wide max-w-xl">
                    {step.description}
                  </p>
                </div>
                {step.scene && (
                  <div className="min-w-0 lg:col-span-6 lg:col-start-7">
                    <SceneStage
                      className={step.stage}
                      imageClassName={step.art}
                    >
                      <step.scene />
                    </SceneStage>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Suppliers Section */}
      <section id="proveedores" className="border-b border-border">
        <div className="container mx-auto px-6 lg:px-12 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-6">
              <span className="block text-[10px] tracking-[0.3em] text-muted-foreground">
                [02] PROVEEDORES
              </span>
              <h2 className="text-2xl lg:text-3xl font-medium tracking-tight font-display">
                Revisa a tus proveedores antes de declarar
              </h2>
              <div className="space-y-4 text-sm text-muted-foreground leading-relaxed tracking-wide max-w-xl">
                <p>
                  El SAT publica una lista de contribuyentes que facturan
                  operaciones inexistentes. Fiscalio la descarga y la compara
                  con los RFC de tus facturas.
                </p>
                <p>
                  Si un proveedor aparece, su factura queda señalada en el
                  borrador. Fiscalio no la excluye por ti: tú decides qué hacer.
                </p>
              </div>
            </div>
            <div className="min-w-0 lg:col-span-7">
              <SceneStage
                className="px-4 py-10 sm:px-10 sm:py-24 lg:px-6 xl:px-10"
                imageClassName="object-right"
              >
                <SupplierScene />
              </SceneStage>
            </div>
          </div>
        </div>
      </section>

      {/* Data Section */}
      <section id="datos" className="border-b border-border">
        <div className="container mx-auto px-6 lg:px-12 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <span className="text-[10px] tracking-[0.3em] text-muted-foreground">
                [03] TUS DATOS
              </span>
            </div>
            <div className="lg:col-span-8 space-y-10">
              <h2 className="text-2xl lg:text-3xl font-medium tracking-tight font-display">
                La app guarda tus datos en tu computadora
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm leading-relaxed tracking-wide">
                <div className="space-y-3 border-t border-border pt-6">
                  <h3 className="font-display text-lg font-medium tracking-tight">
                    Cuando usas Fiscalio
                  </h3>
                  <p className="text-muted-foreground">
                    Tus facturas y borradores se guardan en tu equipo. La app no
                    pide tu e.firma ni la contraseña del SAT.
                  </p>
                </div>
                <div className="space-y-3 border-t border-border pt-6">
                  <h3 className="font-display text-lg font-medium tracking-tight">
                    En la sesión gratuita
                  </h3>
                  <p className="text-muted-foreground">
                    Me envías los XML del mes por correo. Los uso solo para
                    preparar tu borrador y los elimino al terminar la sesión.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section id="comparacion" className="border-b border-border">
        <div className="container mx-auto px-6 lg:px-12">
          {/* Section Header */}
          <div className="py-16 lg:py-20 border-b border-border">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4">
                <span className="text-[10px] tracking-[0.3em] text-muted-foreground">
                  [04] COMPARACIÓN
                </span>
              </div>
              <div className="lg:col-span-8">
                <h2 className="text-2xl lg:text-3xl font-medium tracking-tight font-display">
                  Apps en la nube vs. Fiscalio
                </h2>
              </div>
            </div>
          </div>

          {/* Comparison Table Header */}
          <div className="grid grid-cols-12 gap-4 py-6 border-b border-border text-[10px] tracking-[0.2em] text-muted-foreground">
            <div className="col-span-4">CONCEPTO</div>
            <div className="col-span-4">APPS EN LA NUBE</div>
            <div className="col-span-4">FISCALIO</div>
          </div>

          {/* Comparison Rows */}
          {comparison.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-12 gap-4 py-6 border-b border-border items-center text-xs sm:text-sm"
            >
              <div className="col-span-4 text-muted-foreground">
                {row.label}
              </div>
              <div className="col-span-4 text-muted-foreground">
                {row.cloud}
              </div>
              <div
                className={
                  row.highlight
                    ? "col-span-4 text-accent-rust font-medium"
                    : "col-span-4"
                }
              >
                {row.local}
              </div>
            </div>
          ))}

          <p className="py-8 text-xs text-muted-foreground leading-relaxed tracking-wide">
            Precio durante la beta. Al lanzamiento público costará $599 IVA
            incluido. Las actualizaciones 1.x están incluidas; la versión 2.0 se
            compra aparte.
          </p>
        </div>
      </section>

      {/* User Profiles */}
      <section className="bg-foreground text-background">
        <div className="container mx-auto px-6 lg:px-12">
          {/* Section Header */}
          <div className="py-16 lg:py-20 border-b border-background/20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4">
                <span className="text-[10px] tracking-[0.3em] text-background/50">
                  PERFILES
                </span>
              </div>
              <div className="lg:col-span-8">
                <h2 className="text-2xl lg:text-3xl font-medium tracking-tight font-display">
                  Para quién es Fiscalio
                </h2>
              </div>
            </div>
          </div>

          {/* Profiles */}
          <div className="grid grid-cols-1 lg:grid-cols-3">
            {[
              {
                icon: Code2,
                title: "Freelancer/Developer",
                subtitle:
                  "Freelancer con pocos ingresos, pero cero margen de error",
                description:
                  "Emites 5-20 facturas al mes. Necesitas orden para declaraciones mensuales pero no quieres pagar por funciones empresariales.",
              },
              {
                icon: Camera,
                title: "Diseñador/Consultor Creativo",
                subtitle: "Gastos mezclados entre trabajo y uso personal",
                description:
                  "Facturas a varios clientes y tienes gastos por separar. Necesitas clasificar rápido para tu declaración mensual.",
              },
              {
                icon: Store,
                title: "Negocio familiar en RESICO",
                subtitle: "Muchos proveedores, poco control",
                description:
                  "Muchas facturas de proveedores. Poca experiencia con software contable. Necesitas algo simple que funcione.",
              },
            ].map((persona, index) => (
              <div
                key={persona.title}
                className={`py-12 lg:py-20 ${index < 2 ? "lg:border-r border-background/20" : ""} ${index > 0 ? "lg:pl-12" : ""} ${index < 2 ? "lg:pr-12" : ""}`}
              >
                <div className="space-y-8">
                  <div className="p-3 border border-background/20 w-fit">
                    <persona.icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium font-display tracking-tight">
                      {persona.title}
                    </h3>
                    <p className="text-[10px] tracking-[0.2em] text-background/50">
                      {persona.subtitle.toUpperCase()}
                    </p>
                  </div>
                  <p className="text-sm text-background/70 leading-relaxed tracking-wide">
                    {persona.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-b border-border">
        <div className="container mx-auto px-6 lg:px-12">
          {/* Section Header */}
          <div className="py-16 lg:py-20 border-b border-border">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4">
                <span className="text-[10px] tracking-[0.3em] text-muted-foreground">
                  [05] FAQ
                </span>
              </div>
              <div className="lg:col-span-8">
                <h2 className="text-2xl lg:text-3xl font-medium font-display tracking-tight">
                  Preguntas frecuentes
                </h2>
              </div>
            </div>
          </div>

          <Faqs />
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 lg:py-40">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-end">
            <div className="lg:col-span-8 space-y-8">
              <span className="text-[10px] tracking-[0.3em] text-muted-foreground">
                CONCLUSIÓN
              </span>
              <h2 className="text-3xl lg:text-4xl xl:text-5xl font-medium font-display tracking-tight leading-tight">
                Prepara tu borrador
                <span className="text-muted-foreground block">del mes</span>
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed tracking-wide max-w-lg">
                Sesión gratuita de 30 minutos. Si decides seguir, el precio beta
                es de{" "}
                <span className="text-accent-rust font-medium">
                  $486 IVA incluido
                </span>
                , pago único.
              </p>
            </div>
            <div className="lg:col-span-4 space-y-6">
              <Link
                href="?dialog=open&source=footer"
                scroll={false}
                className="block"
              >
                <Button
                  size="lg"
                  className="w-full text-xs tracking-[0.15em] h-14 rounded-none uppercase"
                >
                  Prepara tu borrador gratis
                  <ArrowRight className="h-3.5 w-3.5 ml-3" />
                </Button>
              </Link>
              <p className="text-[10px] text-muted-foreground tracking-wide text-center">
                Sin obligación de comprar. También recibes la guía RESICO
                gratuita.
              </p>
              <p className="text-[10px] text-muted-foreground tracking-wide text-center">
                Compatible con Windows y Mac con procesador Intel.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
