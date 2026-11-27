import type { DB } from "./db/client";
import { tx } from "./db/tx";
import { MERGED_INTO, REMOVED_DEPARTMENTS } from "../data/removed-services";

/**
 * Nov 21 client change list: the site has exactly 16 treatment categories (= the Services pages).
 *
 * Nothing is deleted. The 9 removed services are UNPUBLISHED (rows, doctor and hospital links stay in the database, so
 * they can be restored from the admin panel); the two renames only change the display name (slugs stay, so URLs and SEO
 * keep working); where the client merged categories, the doctor / hospital / treatment links are COPIED to the surviving
 * category. Runs once (app_meta `nov21_structure_v1`) so a later admin change is never undone on restart.
 */

/** The 16 final categories, in the order of the client's "final categories" list, with the display name to use. */
export const FINAL_CATEGORIES: { slug: string; name: string }[] = [
  { slug: "cardiology", name: "Cardiology & Cardio Vascular Surgery" },
  { slug: "oncology", name: "Oncology & Bone Marrow Transplant" },
  { slug: "spine-and-scoliosis-surgery", name: "Spine & Scoliosis Surgery" },
  { slug: "ophthalmology", name: "Ophthalmology" },
  { slug: "urology-and-kidney-transplant", name: "Urology, Nephrology and Kidney Transplant" },
  { slug: "orthopedic-and-joint-replacement", name: "Orthopedic & Joint Replacement" },
  { slug: "liver-transplant-gi-and-hpb-surgery", name: "Liver Transplant, GI & HPB Surgery" },
  { slug: "cosmetic-and-plastic-surgery", name: "Cosmetic and Plastic Surgery" },
  { slug: "ent-and-cochlear-implant", name: "ENT & Cochlear Implant" },
  { slug: "dentistry", name: "Dentistry" },
  { slug: "ivf-and-reproductive-medicine", name: "IVF & Fertility Treatment" },
  { slug: "obstetrics-and-gynaecology", name: "Obstetrics & Gynaecology" },
  { slug: "neurology", name: "Neurology and Neurosurgery" },
  { slug: "pulmonology", name: "Pulmonology" },
  { slug: "general-and-laparoscopic-surgery", name: "General Surgery" },
  { slug: "prosthetic-and-artificial-body-parts", name: "Prosthetic / Artificial Body Parts" },
];

export function applyNov21Structure(db: DB): { unpublished: number; renamed: number } {
  if (db.prepare("SELECT 1 FROM app_meta WHERE key = 'nov21_structure_v1'").get())
    return { unpublished: 0, renamed: 0 };
  const id = (slug: string) =>
    (
      db.prepare("SELECT id FROM departments WHERE slug = ?").get(slug) as
        | { id: number }
        | undefined
    )?.id;
  let unpublished = 0;
  let renamed = 0;
  tx(db, () => {
    // 1. copy links of merged categories to the surviving category (nothing removed)
    for (const [from, to] of Object.entries(MERGED_INTO)) {
      const f = id(from);
      const t = id(to);
      if (!f || !t) continue;
      db.prepare(
        "INSERT OR IGNORE INTO doctor_departments (doctor_id, department_id) SELECT doctor_id, ? FROM doctor_departments WHERE department_id = ?",
      ).run(t, f);
      db.prepare(
        "INSERT OR IGNORE INTO hospital_departments (hospital_id, department_id) SELECT hospital_id, ? FROM hospital_departments WHERE department_id = ?",
      ).run(t, f);
      db.prepare("UPDATE treatments SET department_id = ? WHERE department_id = ?").run(t, f);
    }
    // 2. unpublish the 9 removed services (hidden everywhere, data kept)
    for (const slug of REMOVED_DEPARTMENTS)
      unpublished += Number(
        db
          .prepare("UPDATE departments SET published = 0 WHERE slug = ? AND published = 1")
          .run(slug).changes,
      );
    // 3. final names + order of the 16 categories
    FINAL_CATEGORIES.forEach((c, i) => {
      renamed += Number(
        db
          .prepare(
            "UPDATE departments SET sort_order = ?, name = ?, published = 1 WHERE slug = ? AND name <> ?",
          )
          .run(i + 1, c.name, c.slug, c.name).changes,
      );
      db.prepare("UPDATE departments SET sort_order = ? WHERE slug = ?").run(i + 1, c.slug);
    });
    db.prepare("INSERT OR IGNORE INTO app_meta (key, value) VALUES ('nov21_structure_v1', ?)").run(
      `${unpublished} hidden, ${renamed} renamed`,
    );
  });
  return { unpublished, renamed };
}
