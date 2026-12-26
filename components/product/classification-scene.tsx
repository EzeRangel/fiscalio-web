"use client";

import { Check, Sparkles } from "lucide-react";
import { formatCurrency } from "@/lib/format-currency";
import { DEMO_ACCOUNT, DEMO_INVOICES } from "@/lib/product-demo";
import { cn } from "@/lib/utils";
import { SceneFrame } from "./scene-frame";
import { useScene } from "./use-scene";

const EXPENSE = DEMO_INVOICES.find((invoice) => invoice.kind === "expense")!;
const TOTAL = `$${formatCurrency(EXPENSE.subtotal + EXPENSE.iva)}`;
const STEPS = 2;
const STEP_INTERVAL_MS = 900;

const SUMMARY = `Ejemplo de clasificación en Fiscalio: para la factura ${EXPENSE.folio} se sugiere la cuenta ${DEMO_ACCOUNT.code} ${DEMO_ACCOUNT.name}, y la persona la confirma.`;

export function ClassificationScene() {
  const { ref, isShown } = useScene<HTMLElement>(STEPS, STEP_INTERVAL_MS);
  const suggested = isShown(0);
  const confirmed = isShown(1);

  return (
    <SceneFrame ref={ref} summary={SUMMARY}>
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-content-center border border-border bg-muted">
            <Sparkles className="size-5" />
          </span>
          <div className="min-w-0 font-sans">
            <p className="text-sm font-medium">
              {confirmed ? "Clasificación Asignada" : "Clasificación Sugerida"}
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {EXPENSE.folio}
            </p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Importe
          </p>
          <p className="font-mono text-sm tabular-nums">{TOTAL}</p>
        </div>
      </div>
      <div className="p-5">
        <div
          className={cn(
            "flex items-end justify-between gap-4 border p-5 transition-[opacity,transform,border-color] duration-300 ease-out",
            suggested ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
            confirmed ? "border-accent-amber" : "border-border",
          )}
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
              Recomendada
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              {DEMO_ACCOUNT.code}
            </p>
            <p className="font-mono text-2xl font-light tracking-tight">
              {DEMO_ACCOUNT.name}
            </p>
          </div>
          <span
            className={cn(
              "flex items-center gap-2 bg-accent-amber px-3 py-2 text-xs text-foreground transition-opacity duration-300 ease-out",
              confirmed ? "opacity-100" : "opacity-0",
            )}
          >
            <Check className="size-4" />
            Confirmada
          </span>
        </div>
      </div>
    </SceneFrame>
  );
}
