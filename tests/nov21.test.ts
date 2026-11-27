import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { APPROVED_CATEGORIES } from "../src/data/categories";
import { openDb } from "../src/backend/db/client";
import { seed } from "../src/backend/seed";
import * as pub from "../src/backend/repo/public";
import { applyNov21Structure, FINAL_CATEGORIES } from "../src/backend/supplied-nov21";
import { REMOVED_DEPARTMENTS, MERGED_INTO, liveHref } from "../src/data/removed-services";
import { DOCTOR_BANNERS, DOCTORS_MAIN_HEADING, doctorBanner } from "../src/data/doctor-banners";

const read = (p: string) => readFileSync(p, "utf8");
const db = openDb(":memory:");
seed(db);
const n = (sql: string) => (db.prepare(sql).get() as { n: number }).n;

describe("Nov 21 structure: 16 categories", () => {
  test("exactly 16 published categories, A-Z, with the exact approved names", () => {
    const list = pub.listDepartments(db) as unknown as { slug: string; name: string }[];
    assert.equal(list.length, 16);
    const names = list.map((d) => d.name);
    assert.deepEqual(names, [...APPROVED_CATEGORIES.map((c) => c.name)].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })));
    assert.deepEqual(new Set(list.map((d) => d.slug)), new Set(FINAL_CATEGORIES.map((c) => c.slug)));
    assert.ok(names.includes("Neurology, Neurosurgery & Brain Tumour Surgery") && names.includes("Oncology & Bone Marrow Transplant"));
    assert.ok(!names.some((n) => /haemato/i.test(n)), "Haemato Oncology consolidated into Oncology");
  });

  test("the 9 removed services are hidden, not deleted (rows and doctor links remain)", () => {
    assert.equal(REMOVED_DEPARTMENTS.length, 9);
    for (const s of REMOVED_DEPARTMENTS) {
      assert.equal(pub.getDepartment(db, s), null, s);
      assert.equal(
        n(`SELECT COUNT(*) n FROM departments WHERE slug='${s}' AND published = 0`),
        1,
        s,
      );
    }
    assert.equal(n("SELECT COUNT(*) n FROM departments"), 25);
    assert.ok(
      n(
        "SELECT COUNT(*) n FROM doctor_departments dd JOIN departments x ON x.id = dd.department_id WHERE x.published = 0",
      ) > 0,
    );
  });
  test("no doctor or hospital is lost: 22 hospitals, 179 doctors", () => {
    assert.equal(n("SELECT COUNT(*) n FROM hospitals WHERE published = 1"), 22);
    assert.equal(n("SELECT COUNT(*) n FROM doctors"), 179);
  });
  test("both Haemato-oncology doctors are in Oncology & BMT and keep their profiles", () => {
    const onc = pub
      .listDoctors(db, { department: "oncology", pageSize: 200 })
      .rows.map((r) => r.name);
    for (const name of ["Dr Sundar Shewale", "Dr Prabu P"]) assert.ok(onc.includes(name), name);
  });
  test("merged services copy their doctor links to the surviving category", () => {
    for (const [from, to] of Object.entries(MERGED_INTO)) {
      const missing =
        n(`SELECT COUNT(*) n FROM doctor_departments a JOIN departments f ON f.id = a.department_id AND f.slug = '${from}'
        WHERE NOT EXISTS (SELECT 1 FROM doctor_departments b JOIN departments t ON t.id = b.department_id WHERE t.slug = '${to}' AND b.doctor_id = a.doctor_id)`);
      assert.equal(missing, 0, `${from} -> ${to}`);
    }
  });
  test("applying the change twice, or after a restart, changes nothing more", () => {
    const again = applyNov21Structure(db);
    assert.deepEqual(again, { unpublished: 0, renamed: 0 });
    seed(db);
    assert.equal(pub.listDepartments(db).length, 16);
  });
  test("an admin who restores a hidden service is not overridden on restart", () => {
    db.prepare("UPDATE departments SET published = 1 WHERE slug = 'internal-medicine'").run();
    seed(db);
    assert.equal(pub.listDepartments(db).length, 17);
    db.prepare("UPDATE departments SET published = 0 WHERE slug = 'internal-medicine'").run();
  });
  test("old links are mapped to the Treatments structure", () => {
    assert.equal(liveHref("/services/haemato-oncology"), "/treatments/oncology");
    assert.equal(liveHref("/services/nephrology"), "/treatments/urology-and-kidney-transplant");
    assert.equal(liveHref("/services/dermatology-and-cosmetology"), undefined);
    assert.equal(liveHref("/services/cardiology"), "/treatments/cardiology");
    assert.equal(liveHref("/services"), "/treatments");
    assert.equal(liveHref("/treatment-cost"), "/treatments");
    assert.equal(liveHref("/treatments/knee-replacement"), "/treatments/orthopedic-and-joint-replacement");
    assert.equal(liveHref("/treatments/coronary-bypass-surgery"), "/treatments/cardiology");
    assert.match(liveHref("/treatment-cost/knee-replacement")!, /^\/treatments\/orthopedic-and-joint-replacement\/knee-replacement$/);
    const root = read("src/routes/__root.tsx");
    assert.ok(root.includes("categoryPath") && root.includes("statusCode: 301") && root.includes("OLD_PROCEDURE_TO_CATEGORY"));
  });

  test("the 10 old procedure rows are hidden but kept in the database", () => {
    assert.equal((pub.listTreatments(db) as unknown[]).length, 0);
    assert.equal((db.prepare("SELECT COUNT(*) n FROM treatments").get() as { n: number }).n, 10);
  });

  test("a treatment cost page whose parent was merged still shows a parent", () => {
    const d = pub.getCostPageData(db, "bone-marrow-transplant")!;
    assert.equal(d.parent?.slug, "oncology");
  });
});

describe("Nov 21: treatment filters and doctor banners", () => {
  test("Treatment filter removed from /doctors and /hospitals; Speciality removed too (Nov 26); Hospital/Country/City kept", () => {
    const d = read("src/routes/doctors.tsx");
    const h = read("src/routes/hospitals.tsx");
    assert.ok(!d.includes('label="Treatment"') && !h.includes('label="Treatment"'));
    for (const l of ["Country", "City", "Hospital"])
      assert.ok(d.includes(`label="${l}"`), l);
    for (const l of ["Country", "City"]) assert.ok(h.includes(`label="${l}"`), l);
  });
  test("hospital detail pages no longer list treatments", () => {
    assert.ok(!read("src/routes/hospitals_.$slug.tsx").includes("h.treatments"));
  });
  test("16 banners, one per live category, with the client's exact main heading", () => {
    assert.equal(DOCTORS_MAIN_HEADING, "Best Doctors In India");
    assert.deepEqual(
      DOCTOR_BANNERS.map((b) => b.slug).sort(),
      FINAL_CATEGORIES.map((c) => c.slug).sort(),
    );
    assert.ok(DOCTOR_BANNERS.every((b) => b.heading && b.sub));
    assert.equal(
      doctorBanner("cardiology")!.heading,
      "Best Cardiologist and heart surgeons In India",
    );
    assert.equal(
      doctorBanner("ophthalmology")!.sub.startsWith("Find experienced eye specialists in India"),
      true,
    );
    assert.equal(
      doctorBanner("prosthetic-and-artificial-body-parts")!.heading,
      "Best Prosthetics & Artificial Limb Specialist In India",
    );
    const page = read("src/routes/doctors.tsx");
    assert.ok(page.includes("DOCTORS_MAIN_HEADING") && page.includes("banner?.heading"));
  });
  test("the Treatments listing cards carry a Know More button; Services page is gone", () => {
    assert.ok(read("src/routes/treatments.tsx").includes("Know More"));
    assert.ok(!existsSync("src/routes/services.tsx") && !existsSync("src/routes/services_.$slug.tsx"));
  });

});
