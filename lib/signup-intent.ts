export type SignupIntent = "session" | "template" | "guide";

const SESSION_SOURCES = new Set([
  "direct",
  "hero",
  "nav",
  "footer",
  "calculadora_resico_beta",
  "modelo_3_bovedas",
  "modelo_retenciones",
  "blog_sat_no_precarga",
  "blog_pue_vs_ppd",
  "blog_declaracion_mensual",
  "blog_deducciones_resico",
]);

export function getSignupIntent(source: string): SignupIntent {
  if (source === "blog_exportacion_servicios") return "template";
  if (SESSION_SOURCES.has(source) || source.startsWith("novedad_")) {
    return "session";
  }
  return "guide";
}
