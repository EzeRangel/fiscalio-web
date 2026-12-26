import { getTasaISR } from "./tax-calculator";

export interface DemoInvoice {
  folio: string;
  kind: "income" | "expense";
  subtotal: number;
  iva: number;
  isrWithheld: number;
  ivaWithheld: number;
}

export const DEMO_PERIOD = "Diciembre 2026";

export const DEMO_INVOICES: DemoInvoice[] = [
  {
    folio: "SERVI-001",
    kind: "income",
    subtotal: 30000,
    iva: 4800,
    isrWithheld: 375,
    ivaWithheld: 3200,
  },
  {
    folio: "SERVI-002",
    kind: "income",
    subtotal: 20000,
    iva: 3200,
    isrWithheld: 0,
    ivaWithheld: 0,
  },
  {
    folio: "PAPEL-001",
    kind: "expense",
    subtotal: 5000,
    iva: 800,
    isrWithheld: 0,
    ivaWithheld: 0,
  },
];

function sum(
  kind: DemoInvoice["kind"],
  field: "subtotal" | "iva" | "isrWithheld" | "ivaWithheld",
) {
  return DEMO_INVOICES.filter((invoice) => invoice.kind === kind).reduce(
    (total, invoice) => total + invoice[field],
    0,
  );
}

function buildDraft() {
  const income = sum("income", "subtotal");
  const isrRate = getTasaISR(income);
  const isr = Math.round(income * isrRate * 100) / 100;
  const isrWithheld = sum("income", "isrWithheld");
  const ivaCharged = sum("income", "iva");
  const ivaCreditable = sum("expense", "iva");
  const ivaWithheld = sum("income", "ivaWithheld");

  return {
    income,
    isrRate,
    isr,
    isrWithheld,
    isrBalance: isr - isrWithheld,
    ivaCharged,
    ivaCreditable,
    ivaWithheld,
    ivaBalance: ivaCharged - ivaCreditable - ivaWithheld,
  };
}

export const DEMO_DRAFT = buildDraft();
