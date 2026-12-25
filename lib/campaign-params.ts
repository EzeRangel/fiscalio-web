export const UTM_NAMES = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export type UtmName = (typeof UTM_NAMES)[number];
export type UtmParams = Partial<Record<UtmName, string>>;

const MAX_UTM_LENGTH = 200;

function originalName(name: UtmName): string {
  return name.replace("utm_", "o_");
}

function pickUtmParams(read: (name: UtmName) => unknown): UtmParams {
  const params: UtmParams = {};
  for (const name of UTM_NAMES) {
    const value = read(name);
    if (typeof value !== "string") continue;
    const trimmed = value.trim().slice(0, MAX_UTM_LENGTH);
    if (trimmed) params[name] = trimmed;
  }
  return params;
}

export function sanitizeUtmParams(input: unknown): UtmParams {
  if (!input || typeof input !== "object") return {};
  const values = input as Record<string, unknown>;
  return pickUtmParams((name) => values[name]);
}

export function readOriginalUtmParams(
  query: Record<string, string | string[] | undefined>,
): UtmParams {
  return pickUtmParams((name) => {
    const value = query[originalName(name)];
    return Array.isArray(value) ? value[0] : value;
  });
}

export function appendOriginalUtmParams(
  search: URLSearchParams,
  params: UtmParams,
): void {
  for (const name of UTM_NAMES) {
    const value = params[name];
    if (value) search.set(originalName(name), value);
  }
}
