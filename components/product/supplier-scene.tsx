"use client";

import { DEMO_LEDGER } from "@/lib/product-demo";
import { cn } from "@/lib/utils";
import { SceneFrame } from "./scene-frame";
import { useScene } from "./use-scene";

const FLAGGED = DEMO_LEDGER.filter((row) => row.flagged);
const OTHERS = DEMO_LEDGER.filter((row) => !row.flagged);
const STEPS = 3;
const STEP_INTERVAL_MS = 900;

const SUMMARY = `Ejemplo de la relación de comprobantes en Fiscalio: de ${DEMO_LEDGER.length} facturas, ${FLAGGED.length} tiene una observación porque su proveedor está en la lista negra del SAT.`;

const GRID =
  "grid grid-cols-[4.5rem_1fr_auto] items-baseline gap-3 px-5 sm:gap-4 sm:grid-cols-[5rem_4.5rem_1fr_auto] sm:px-8 lg:px-6 xl:px-8";

function Row({
  row,
  marked,
}: {
  row: (typeof DEMO_LEDGER)[number];
  marked: boolean;
}) {
  return (
    <div className={cn(
        GRID,
        "border-b border-border py-4 text-xs transition-colors duration-300 ease-out",
        row.flagged && marked && "bg-accent-rust/5",
      )}>
      <span className="font-medium">{row.folio}</span>
      <span className="hidden tabular-nums text-muted-foreground sm:block">
        {row.date}
      </span>
      <span className="truncate text-muted-foreground">{row.partner}</span>
      <span className="flex sm:min-w-24 items-center justify-end gap-1.5 font-sans">
        {row.flagged ? (
          <span
            className={cn(
              "flex items-center gap-1.5 text-accent-rust transition-opacity duration-300 ease-out",
              marked ? "opacity-100" : "opacity-0",
            )}
          >
            <span className="size-1.5 bg-accent-rust" />
            Lista negra
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </span>
    </div>
  );
}

export function SupplierScene() {
  const { ref, isShown } = useScene<HTMLElement>(STEPS, STEP_INTERVAL_MS);
  const marked = isShown(0);
  const filtered = isShown(1);
  const explained = isShown(2);

  return (
    <SceneFrame ref={ref} summary={SUMMARY}>
      <div className="font-mono">
        <div className="flex items-baseline justify-between gap-4 border-b-2 border-foreground px-5 py-4 sm:px-8 lg:px-6 xl:px-8">
          <span className="text-xs uppercase tracking-[0.15em]">
            Relación de Comprobantes
          </span>
          <span className="shrink-0 text-[10px] text-muted-foreground">
            {DEMO_LEDGER.length} REGISTROS
          </span>
        </div>
        <div className="flex gap-6 border-b border-border px-5 text-[10px] uppercase tracking-wider sm:px-8 lg:px-6 xl:px-8">
          {["Todos", `Con observaciones (${FLAGGED.length})`].map(
            (label, index) => (
              <span
                key={label}
                className={cn(
                  "border-b-2 py-3 transition-colors duration-300 ease-out",
                  filtered === (index === 1)
                    ? "border-foreground"
                    : "border-transparent text-muted-foreground",
                )}
              >
                {label}
              </span>
            ),
          )}
        </div>
        {FLAGGED.map((row) => (
          <Row key={row.folio} row={row} marked={marked} />
        ))}
        <div className="grid">
          <div
            className={cn(
              "col-start-1 row-start-1 transition-opacity duration-300 ease-out",
              filtered ? "opacity-0" : "opacity-100",
            )}
          >
            {OTHERS.map((row) => (
              <Row key={row.folio} row={row} marked={marked} />
            ))}
          </div>
          <div
            className={cn(
              "col-start-1 row-start-1 px-5 py-6 transition-[opacity,transform] duration-300 ease-out sm:px-8 lg:px-6 xl:px-8",
              explained
                ? "translate-y-0 opacity-100"
                : "translate-y-2 opacity-0",
            )}
          >
            <div className="space-y-2 border-l-2 border-accent-rust pl-4 font-sans text-sm leading-relaxed">
              <p className="font-medium">Proveedores en lista negra del SAT</p>
              <p className="text-muted-foreground">
                Su IVA no es acreditable y el borrador todavía lo incluye.
              </p>
              <p>Revisa estas facturas antes de presentar.</p>
            </div>
          </div>
        </div>
      </div>
    </SceneFrame>
  );
}
