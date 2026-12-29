"use client";

import { CheckCircle, FileText, Loader2 } from "lucide-react";
import { DEMO_INVOICES } from "@/lib/product-demo";
import { cn } from "@/lib/utils";
import { SceneFrame } from "./scene-frame";
import { useScene } from "./use-scene";

const STATUSES = ["En cola", "Parseando XML", "Clasificando", "Completada"];
const DONE = STATUSES.length - 1;
const TOTAL = DEMO_INVOICES.length;
const STEPS = TOTAL * DONE;
const STEP_INTERVAL_MS = 350;

const SUMMARY = `Ejemplo de carga en Fiscalio: ${TOTAL} archivos XML pasan de «En cola» a «Completada».`;

export function UploadScene() {
  const { ref, step } = useScene<HTMLElement>(STEPS, STEP_INTERVAL_MS);
  const finished = Math.floor(step / DONE);
  const isDone = finished === TOTAL;

  return (
    <SceneFrame ref={ref} summary={SUMMARY}>
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 font-mono text-xs uppercase">
        <span className="flex items-center gap-2">
          {isDone ? (
            <CheckCircle className="size-4" />
          ) : (
            <Loader2 className="size-4 animate-spin" />
          )}
          {isDone
            ? "Proceso Completado"
            : `Procesando ${finished + 1} de ${TOTAL}`}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {finished}/{TOTAL}
        </span>
      </div>
      <div className="divide-y divide-border px-5">
        {DEMO_INVOICES.map((invoice, index) => {
          const status = Math.min(Math.max(step - index * DONE, 0), DONE);
          const Icon =
            status === DONE ? CheckCircle : status === 0 ? FileText : Loader2;

          return (
            <div key={invoice.folio} className="flex items-center gap-3 py-4">
              <span
                className={cn(
                  "grid size-10 shrink-0 place-content-center border transition-colors duration-300 ease-out",
                  status === DONE
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-muted",
                )}
              >
                <Icon
                  className={
                    status === DONE
                      ? "size-5"
                      : status === 0
                        ? "size-5 text-muted-foreground"
                        : "size-5 animate-spin text-muted-foreground"
                  }
                />
              </span>
              <span className="min-w-0 flex-1 truncate font-sans text-sm">
                {invoice.folio}.xml
              </span>
              <span
                className={
                  status === DONE
                    ? "text-xs"
                    : "text-xs text-muted-foreground"
                }
              >
                {STATUSES[status]}
              </span>
            </div>
          );
        })}
      </div>
    </SceneFrame>
  );
}
