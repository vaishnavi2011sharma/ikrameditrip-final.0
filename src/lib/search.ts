
/** Helpers for validating URL search params on list pages. */
export const str = (v: unknown): string | undefined =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, 100) : undefined;

export const posInt = (v: unknown): number | undefined => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isInteger(n) && n > 1 ? n : undefined;
};

export type ListSearch = {
  country?: string;
  city?: string;
  department?: string;
  treatment?: string;
  hospital?: string;
  q?: string;
  page?: number;
};

export const validateListSearch = (s: Record<string, unknown>): ListSearch => {
  const country = str(s["country"]);
  const city = str(s["city"]);
  const department = str(s["department"]);
  const treatment = str(s["treatment"]);
  const hospital = str(s["hospital"]);
  const q = str(s["q"]);
  const page = posInt(s["page"]);

  return {
    ...(country !== undefined && { country }),
    ...(city !== undefined && { city }),
    ...(department !== undefined && { department }),
    ...(treatment !== undefined && { treatment }),
    ...(hospital !== undefined && { hospital }),
    ...(q !== undefined && { q }),
    ...(page !== undefined && { page }),
  };
};

export const canonical = (path: string, origin = "https://ikrameditrip.com") =>
  `${origin}${path}`;

export const jsonLdScript = (data: unknown) => ({
  type: "application/ld+json",
  children: JSON.stringify(data).replace(/</g, "\\u003c"),
});
