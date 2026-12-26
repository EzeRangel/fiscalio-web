"use client";

import { CircleDashed } from "lucide-react";
import { useCountUp } from "@/hooks/use-count-up";
import { formatCurrency } from "@/lib/format-currency";
import { DEMO_DRAFT, DEMO_INVOICES, DEMO_PERIOD } from "@/lib/product-demo";
import { cn } from "@/lib/utils";
import { SceneFrame } from "./scene-frame";
import { useScene } from "./use-scene";

interface Line {
  label: string;
  value: number;
  note?: string;
  subtract?: boolean;
  emphasis?: boolean;
}

const money = (value: number) => `$${formatCurrency(value)}`;

const ISR_LINES: Line[] = [
  { label: "Ingresos Totales del Período", value: DEMO_DRAFT.income },
  { label: "Base Gravable para ISR", value: DEMO_DRAFT.income, emphasis: true },
  {
    label: "ISR Determinado",
    value: DEMO_DRAFT.isr,
    note: `(${(DEMO_DRAFT.isrRate * 100).toFixed(2)}%)`,
  },
  {
    label: "ISR Retenido por Terceros",
    value: DEMO_DRAFT.isrWithheld,
    subtract: true,
  },
  { label: "Pagos Provisionales Anteriores", value: 0, subtract: true },
];

const IVA_LINES: Line[] = [
  { label: "IVA Trasladado (Cobrado)", value: DEMO_DRAFT.ivaCharged },
  {
    label: "IVA Acreditable",
    value: DEMO_DRAFT.ivaCreditable,
    subtract: true,
  },
  {
    label: "IVA Retenido por Terceros",
    value: DEMO_DRAFT.ivaWithheld,
    subtract: true,
  },
];

const ISR_TOTAL_STEP = ISR_LINES.length;
const IVA_START_STEP = ISR_TOTAL_STEP + 1;
const IVA_TOTAL_STEP = IVA_START_STEP + IVA_LINES.length;
const STEPS = IVA_TOTAL_STEP + 1;
const STEP_INTERVAL_MS = 180;

const SUMMARY = `Ejemplo de borrador de declaración mensual RESICO de ${DEMO_PERIOD}, con ${DEMO_INVOICES.length} facturas: ISR a pagar ${money(DEMO_DRAFT.isrBalance)} e IVA a pagar ${money(DEMO_DRAFT.ivaBalance)}.`;

const enter = (shown: boolean, animated: boolean) =>
  cn(
    !animated && "scene-pending",
    animated && !shown && "translate-y-2 opacity-0",
    animated &&
      shown &&
      "translate-y-0 opacity-100 transition-[opacity,transform] duration-300 ease-out",
  );

function Total({
  label,
  value,
  shown,
  animated,
}: {
  label: string;
  value: number;
  shown: boolean;
  animated: boolean;
}) {
  const count = useCountUp(value, 0.4, animated && shown);

  return (
    <div
      className={cn(
        "mt-auto flex items-center justify-between gap-4 bg-foreground px-3 py-4 text-background",
        enter(shown, animated),
      )}
    >
      <span className="text-xs font-medium tracking-wide sm:text-sm">
        {label}
      </span>
      <span className="text-lg font-bold tabular-nums">
        {money(animated ? count : value)}
      </span>
    </div>
  );
}

function Block({
  title,
  tag,
  lines,
  firstNumber,
  firstStep,
  total,
  totalLabel,
  isShown,
  animated,
}: {
  title: string;
  tag: string;
  lines: Line[];
  firstNumber: number;
  firstStep: number;
  total: number;
  totalLabel: string;
  isShown: (index: number) => boolean;
  animated: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col">
      <div className="mb-2 flex items-baseline justify-between gap-4 border-b-2 border-foreground pb-2">
        <span className="text-[11px] uppercase tracking-[0.15em]">{title}</span>
        <span className="text-[10px] tracking-wider text-muted-foreground">
          {tag}
        </span>
      </div>
      {lines.map((line, index) => (
        <div
          key={line.label}
          className={cn(
            "flex items-baseline gap-3 border-b border-border py-2.5 text-xs",
            line.emphasis && "bg-muted/60 font-medium",
            enter(isShown(firstStep + index), animated),
          )}
        >
          <span className="text-muted-foreground tabular-nums">
            {String(firstNumber + index).padStart(2, "0")}
          </span>
          <span className="min-w-0 flex-1">
            {line.subtract && (
              <span className="mr-1 text-muted-foreground">(−)</span>
            )}
            {line.label}
            {line.note && (
              <span className="ml-1.5 text-muted-foreground">{line.note}</span>
            )}
          </span>
          <span className="shrink-0 tabular-nums">{money(line.value)}</span>
        </div>
      ))}
      <Total
        label={totalLabel}
        value={total}
        shown={isShown(firstStep + lines.length)}
        animated={animated}
      />
    </div>
  );
}

export function DraftScene({ className }: { className?: string }) {
  const { ref, animated, isShown } = useScene<HTMLElement>(
    STEPS,
    STEP_INTERVAL_MS,
  );

  return (
    <SceneFrame ref={ref} summary={SUMMARY} className={className}>
      <div className="font-mono">
        <div className="flex items-start justify-between gap-4 border-b border-foreground px-5 py-5 sm:px-8 sm:py-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Declaración Fiscal Provisional
            </p>
            <p className="mt-1 text-xl tracking-tight sm:text-2xl">
              {DEMO_PERIOD}
            </p>
            <p className="mt-2 text-[11px] text-muted-foreground">
              RESICO · Mensual · {DEMO_INVOICES.length} facturas incluidas
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 border border-border bg-muted/50 px-3 py-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
            <CircleDashed className="h-4 w-4" />
            Borrador
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 px-5 py-6 sm:px-8 sm:py-8 lg:grid-cols-2 lg:gap-10">
          <Block
            title="Impuesto Sobre la Renta"
            tag="ISR"
            lines={ISR_LINES}
            firstNumber={1}
            firstStep={0}
            total={DEMO_DRAFT.isrBalance}
            totalLabel="ISR A PAGAR"
            isShown={isShown}
            animated={animated}
          />
          <Block
            title="Impuesto al Valor Agregado"
            tag="IVA"
            lines={IVA_LINES}
            firstNumber={ISR_LINES.length + 1}
            firstStep={IVA_START_STEP}
            total={DEMO_DRAFT.ivaBalance}
            totalLabel="IVA A PAGAR"
            isShown={isShown}
            animated={animated}
          />
        </div>
      </div>
    </SceneFrame>
  );
}
