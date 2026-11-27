import type { DB } from "./db/client";
import { tx } from "./db/tx";
import { EXCEL_DOCTOR_ENTRIES } from "../data/excel-doctor-cities";
import { CATEGORY_SEO } from "../data/category-seo";
import { APPROVED_CATEGORIES } from "../data/categories";

/**
 * Nov 24 rework.
 *
 *  A. Doctor to hospital reconciliation (the earlier import only linked a doctor when his own bio literally named a hospital,
 *     so Apollo Main Chennai had 0 doctors and Kauvery 1). The client's own Excel gives every doctor a CITY, and the client's
 *     hospital sheet (Sheet2) lists exactly ONE hospital group for these cities:
 *        Bangalore -> Kauvery Hospitals   |   Chennai -> Apollo hospital, GREAMS ROAD
 *     so those doctors are linked to that hospital. Delhi and Kolkata have several hospitals in the sheet, so NO guess is made
 *     for them (they are reported instead). Links are only ADDED (INSERT OR IGNORE); nothing is deleted or overwritten.
 *
 *  B. The 16 approved treatment categories: exact approved names, alphabetical order; the old "Surgeries & treatments"
 *     procedure rows are unpublished (kept in the database, restorable in the admin).
 *
 * Each part runs once (app_meta guard) and only when doctors exist, so a later admin change is never undone.
 */

export const CITY_HOSPITAL: Record<string, string> = {
  bangalore: "kauvery-hospitals",
  chennai: "apollo-main-hospital-greams-road",
};

export const normDoctorName = (n: string) =>
  n.toLowerCase().replace(/\b(dr|prof|mr|mrs|ms)\b\.?/g, " ").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");

export type CityMappingReport = {
  skipped: boolean;
  /** per hospital slug */
  hospitals: Record<
    string,
    { suppliedProfiles: number; foundInDatabase: number; linkedNow: number; alreadyLinked: number; missing: string[] }
  >;
};

/** Finds the database doctor for an Excel name: exact normalised name, else the DB name = Excel name + one trailing initial (e.g. "Appaji Krishnan" = "Appaji Krishnan K"). */
export function findDoctorId(db: DB, excelName: string): { id: number; name: string } | undefined {
  const rows = db.prepare("SELECT id, name FROM doctors").all() as { id: number; name: string }[];
  const want = normDoctorName(excelName);
  const wantCompact = want.replace(/ /g, "");
  const exact = rows.find((r) => normDoctorName(r.name) === want);
  if (exact) return exact;
  const compact = rows.find((r) => normDoctorName(r.name).replace(/ /g, "") === wantCompact);
  if (compact) return compact;
  const trailing = rows.filter((r) => {
    const n = normDoctorName(r.name);
    return n.startsWith(want + " ") && n.slice(want.length + 1).length <= 2;
  });
  return trailing.length === 1 ? trailing[0] : undefined;
}

export function applyCityHospitalMapping(db: DB): CityMappingReport {
  const rep: CityMappingReport = { skipped: false, hospitals: {} };
  const guard = "nov24_city_mapping_v1";
  if (db.prepare("SELECT 1 FROM app_meta WHERE key = ?").get(guard)) return { ...rep, skipped: true };
  const doctorCount = (db.prepare("SELECT COUNT(*) n FROM doctors").get() as { n: number }).n;
  if (!doctorCount) return { ...rep, skipped: true }; // empty database: nothing to map yet (do not set the guard)
  const hid = (slug: string) => (db.prepare("SELECT id FROM hospitals WHERE slug = ?").get(slug) as { id: number } | undefined)?.id;
  const hasPrimary = db.prepare("SELECT 1 FROM doctor_hospitals WHERE doctor_id = ? AND is_primary = 1");
  const linked = db.prepare("SELECT 1 FROM doctor_hospitals WHERE doctor_id = ? AND hospital_id = ?");
  const link = db.prepare("INSERT OR IGNORE INTO doctor_hospitals (doctor_id, hospital_id, is_primary) VALUES (?, ?, ?)");
  tx(db, () => {
    for (const [city, slug] of Object.entries(CITY_HOSPITAL)) {
      const hospitalId = hid(slug);
      const names = new Map<string, string>(); // normalised -> display (one doctor listed under several Excel columns counts once)
      for (const e of EXCEL_DOCTOR_ENTRIES) if (e.city === city) names.set(normDoctorName(e.name), e.name);
      const r = { suppliedProfiles: names.size, foundInDatabase: 0, linkedNow: 0, alreadyLinked: 0, missing: [] as string[] };
      for (const display of names.values()) {
        const doc = findDoctorId(db, display);
        if (!doc) { r.missing.push(display); continue; }
        r.foundInDatabase++;
        if (!hospitalId) continue;
        if (linked.get(doc.id, hospitalId)) { r.alreadyLinked++; continue; }
        link.run(doc.id, hospitalId, hasPrimary.get(doc.id) ? 0 : 1);
        r.linkedNow++;
        // the hospital offers the specialities its doctors practise (links only added)
        db.prepare(
          "INSERT OR IGNORE INTO hospital_departments (hospital_id, department_id) SELECT ?, department_id FROM doctor_departments WHERE doctor_id = ?",
        ).run(hospitalId, doc.id);
      }
      rep.hospitals[slug] = r;
    }
    db.prepare("INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, ?)").run(guard, JSON.stringify(rep.hospitals));
  });
  return rep;
}

export function applyApprovedCategories(db: DB): { renamed: number; seo: number; treatmentsHidden: number; skipped: boolean } {
  const guard = "nov24_categories_v1";
  if (db.prepare("SELECT 1 FROM app_meta WHERE key = ?").get(guard)) return { renamed: 0, seo: 0, treatmentsHidden: 0, skipped: true };
  const have = (db.prepare("SELECT COUNT(*) n FROM departments").get() as { n: number }).n;
  if (!have) return { renamed: 0, seo: 0, treatmentsHidden: 0, skipped: true };
  let renamed = 0;
  let seo = 0;
  let treatmentsHidden = 0;
  tx(db, () => {
    const sorted = [...APPROVED_CATEGORIES].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
    sorted.forEach((c, i) => {
      renamed += Number(db.prepare("UPDATE departments SET name = ?, published = 1 WHERE slug = ? AND name <> ?").run(c.name, c.slug, c.name).changes);
      db.prepare("UPDATE departments SET sort_order = ?, published = 1 WHERE slug = ?").run(i + 1, c.slug);
      const s = CATEGORY_SEO[c.slug];
      if (s)
        seo += Number(
          db
            .prepare(
              "UPDATE departments SET seo_title = COALESCE(NULLIF(seo_title, ''), ?), seo_description = COALESCE(NULLIF(seo_description, ''), ?) WHERE slug = ?",
            )
            .run(s.title, s.description, c.slug).changes,
        );
    });
    // any department outside the approved 16 stays hidden
    const keep = APPROVED_CATEGORIES.map((c) => c.slug);
    db.prepare(`UPDATE departments SET published = 0 WHERE slug NOT IN (${keep.map(() => "?").join(",")})`).run(...keep);
    // the old "Surgeries & treatments" procedure pages: hidden everywhere, rows kept
    treatmentsHidden = Number(db.prepare("UPDATE treatments SET published = 0 WHERE published = 1").run().changes);
    db.prepare("INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, ?)").run(guard, `${renamed} renamed, ${treatmentsHidden} procedure pages hidden`);
  });
  return { renamed, seo, treatmentsHidden, skipped: false };
}

export function applyNov24(db: DB) {
  return { categories: applyApprovedCategories(db), cityMapping: applyCityHospitalMapping(db) };
}
