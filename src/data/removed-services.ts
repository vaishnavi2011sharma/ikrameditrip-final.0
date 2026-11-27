import { costPageBySlug } from "./cost-pages";

/** Pure data (safe for client code): the services removed on Nov 21 and the merges behind their 301 redirects. */
/** The 9 services the client asked to remove. */
export const REMOVED_DEPARTMENTS = [
  "haemato-oncology",
  "pediatric-cardiac-care",
  "dermatology-and-cosmetology",
  "paediatrics-and-paediatric-surgery",
  "internal-medicine",
  "cardio-thoracic-and-vascular-surgery",
  "neurosurgery",
  "neurointerventional-surgery",
  "nephrology",
] as const;

/**
 * Where a removed service's old URL goes (301) and where its links are copied.
 * Only merges the client's own names justify: Haemato-oncology is explicitly merged into Oncology & BMT;
 * the other three are named inside the surviving category ("Cardiology & Cardio Vascular Surgery",
 * "Neurology and Neurosurgery", "Urology, Nephrology and Kidney Transplant").
 * The other five have no surviving category named by the client, so they go to the /services list.
 */
export const MERGED_INTO: Record<string, string> = {
  "haemato-oncology": "oncology",
  "cardio-thoracic-and-vascular-surgery": "cardiology",
  neurosurgery: "neurology",
  nephrology: "urology-and-kidney-transplant",
};

/**
 * Old "Surgeries & treatments" procedure pages (/treatments/<procedure>) are no longer pages. Their URLs now go (301) to the
 * Treatments category they belonged to. Slugs are the ones the removed pages used.
 */
export const OLD_PROCEDURE_TO_CATEGORY: Record<string, string> = {
  "coronary-bypass-surgery": "cardiology",
  angioplasty: "cardiology",
  "heart-valve-replacement": "cardiology",
  "knee-replacement": "orthopedic-and-joint-replacement",
  "hip-replacement": "orthopedic-and-joint-replacement",
  "bone-marrow-transplant": "oncology",
  "liver-transplant": "liver-transplant-gi-and-hpb-surgery",
  "kidney-transplant": "urology-and-kidney-transplant",
  "ivf-treatment": "ivf-and-reproductive-medicine",
  "cochlear-implant": "ent-and-cochlear-implant",
};

/** Where an old /services/<slug> or /departments/<slug> URL goes now: /treatments/<surviving category>. */
export function categoryPath(slug: string | undefined): string {
  if (!slug) return "/treatments";
  if ((REMOVED_DEPARTMENTS as readonly string[]).includes(slug)) return MERGED_INTO[slug] ? `/treatments/${MERGED_INTO[slug]}` : "/treatments";
  return `/treatments/${slug}`;
}

/** Cost / procedure guides live inside the Treatments structure: /treatments/<category>/<guide>. */
export function costGuidePath(guideSlug: string): string {
  const p = costPageBySlug(guideSlug);
  if (!p) return "/treatments";
  return `/treatments/${MERGED_INTO[p.parent] ?? p.parent}/${p.slug}`;
}

/**
 * Link target for supplied or stored text. Old URLs are mapped to the current structure:
 *   /services[/x] and /departments[/x] -> /treatments[/x]  (removed services -> their surviving category)
 *   /treatment-cost[/x]                 -> /treatments[/<category>/x]
 *   /treatments/<old procedure>         -> its category
 * Merged services link to the surviving category, other removed services lose the link (text stays). Anything else is unchanged.
 */
export function liveHref(href?: string): string | undefined {
  if (!href) return href;
  const c = /^\/treatment-cost(?:\/([^/?#]+))?(.*)$/.exec(href);
  if (c) return c[1] ? costGuidePath(c[1]) + (c[2] ?? "") : "/treatments" + (c[2] ?? "");
  const m = /^\/(?:services|departments?)(?:\/([^/?#]+))?(.*)$/.exec(href);
  if (m) {
    if (!m[1]) return "/treatments" + (m[2] ?? "");
    if ((REMOVED_DEPARTMENTS as readonly string[]).includes(m[1])) return MERGED_INTO[m[1]] ? `/treatments/${MERGED_INTO[m[1]]}` : undefined;
    return `/treatments/${m[1]}${m[2] ?? ""}`;
  }
  const t = /^\/treatments\/([^/?#]+)(.*)$/.exec(href);
  if (t && OLD_PROCEDURE_TO_CATEGORY[t[1]!]) return `/treatments/${OLD_PROCEDURE_TO_CATEGORY[t[1]!]}`;
  return href;
}
