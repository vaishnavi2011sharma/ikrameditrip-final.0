import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { openDb } from "../src/backend/db/client";
import { seed } from "../src/backend/seed";
import * as pub from "../src/backend/repo/public";
import { EXCEL_DOCTOR_ENTRIES } from "../src/data/excel-doctor-cities";
import { applyNov24, findDoctorId, normDoctorName } from "../src/backend/supplied-nov24";
import { liveHref, OLD_PROCEDURE_TO_CATEGORY } from "../src/data/removed-services";
import { HOSPITAL_DOCTORS_INITIAL } from "../src/data/ui-config";

const read = (f: string) => readFileSync(f, "utf8");
const db = openDb(":memory:");
seed(db);
const n = (sql: string, ...p: unknown[]) => (db.prepare(sql).get(...(p as never[])) as { n: number }).n;
const hospitalDoctors = (slug: string) =>
  (pub.getHospital(db, slug) as unknown as { doctors: { slug: string; name: string }[] }).doctors;

describe("doctor reconciliation (real SQLite database, not a mock)", () => {
  const unique = (city: string) => new Set(EXCEL_DOCTOR_ENTRIES.filter((e) => e.city === city).map((e) => normDoctorName(e.name)));

  test("the client's Excel has 24 unique Bangalore and 33 unique Chennai doctors, no duplicates", () => {
    assert.equal(unique("bangalore").size, 24);
    assert.equal(unique("chennai").size, 33);
    assert.equal(EXCEL_DOCTOR_ENTRIES.filter((e) => e.city === "chennai").length, 33);
  });

  test("Kauvery Bangalore: all 24 supplied doctors exist in the database and are linked", () => {
    for (const nm of unique("bangalore")) assert.ok(findDoctorId(db, nm), `missing in DB: ${nm}`);
    const docs = hospitalDoctors("kauvery-hospitals");
    assert.equal(docs.length, 24);
    assert.equal(new Set(docs.map((d) => d.slug)).size, 24, "no duplicate profiles");
  });

  test("Apollo Main Chennai: all 33 distinct supplied doctors exist and are linked (none deleted to force 32)", () => {
    for (const nm of unique("chennai")) assert.ok(findDoctorId(db, nm), `missing in DB: ${nm}`);
    const docs = hospitalDoctors("apollo-main-hospital-greams-road");
    assert.equal(docs.length, 33);
    assert.ok(docs.some((d) => /appaji krishnan/i.test(d.name)), "the 33rd entry (Dr Appaji Krishnan K) is kept");
  });

  test("TX Hospitals: the 14 supplied profile cards are linked (completeness cannot be verified: no source list supplied)", () => {
    assert.equal(hospitalDoctors("tx-hospitals").length, 14);
  });

  test("hospital doctor lists come from database rows (every listed doctor is a published doctors row)", () => {
    for (const slug of ["kauvery-hospitals", "apollo-main-hospital-greams-road", "tx-hospitals"])
      for (const d of hospitalDoctors(slug)) assert.equal(n("SELECT COUNT(*) n FROM doctors WHERE slug = ? AND published = 1", d.slug), 1, d.slug);
  });

  test("migration is idempotent and never deletes: re-running changes nothing", () => {
    const before = [n("SELECT COUNT(*) n FROM doctors"), n("SELECT COUNT(*) n FROM doctor_hospitals")];
    applyNov24(db);
    applyNov24(db);
    assert.deepEqual([n("SELECT COUNT(*) n FROM doctors"), n("SELECT COUNT(*) n FROM doctor_hospitals")], before);
  });

  test("no doctor is linked twice to the same hospital; Delhi/unlabelled doctors are left unlinked, not guessed", () => {
    assert.equal(n("SELECT COUNT(*) n FROM (SELECT doctor_id, hospital_id FROM doctor_hospitals GROUP BY 1,2 HAVING COUNT(*) > 1)"), 0);
    assert.equal(n("SELECT COUNT(*) n FROM doctors d WHERE NOT EXISTS (SELECT 1 FROM doctor_hospitals dh WHERE dh.doctor_id = d.id)"), 15);
  });

  test("hospital pages expose every doctor; the UI shows 4 first, then View all", () => {
    assert.equal(HOSPITAL_DOCTORS_INITIAL, 4);
    const page = read("src/routes/hospitals_.$slug.tsx");
    assert.ok(page.includes("ExpandableDoctors") && page.includes("HOSPITAL_DOCTORS_INITIAL"));
    assert.ok(read("src/components/site/cards.tsx").includes("View all ${doctors.length}"));
  });

  test("homepage doctors come from Fortis Escorts, Apollo Delhi, Artemis only; hospitals are exactly the 3 requested", () => {
    const home = pub.homeData(db) as unknown as { featuredDoctors: { hospitals: { slug: string }[] }[]; featuredHospitals: { slug: string }[] };
    const ok = new Set(["fortis-escorts-heart-institute", "apollo-indraprastha-hospitals", "artemis-hospitals"]);
    for (const d of home.featuredDoctors) assert.ok(d.hospitals.some((h) => ok.has(h.slug)));
    assert.deepEqual(home.featuredHospitals.map((h) => h.slug), ["fortis-escorts-heart-institute", "apollo-indraprastha-hospitals", "apollo-main-hospital-greams-road"]);
  });
});

describe("Surgeries & Treatments removed; Services is Treatments", () => {
  const all = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  const ui = all("src/components").concat(all("src/routes")).filter((f) => /\.tsx?$/.test(f));

  test("no UI file mentions Surgeries & treatments, /services or /treatment-cost routes", () => {
    for (const f of ui) {
      const s = read(f);
      assert.ok(!/Surgeries? (&|and) treatments/i.test(s), `${f}: Surgeries & treatments`);
      if (!f.endsWith("__root.tsx")) assert.ok(!/["'`]\/(services|treatment-cost)\b/.test(s), `${f}: stale route`);
    }
  });

  test("old routes deleted; Treatments routes exist; redirects map old URLs", () => {
    for (const f of ["services.tsx", "services_.$slug.tsx", "treatments.$slug.tsx", "treatment-cost.tsx", "treatment-cost_.$slug.tsx"]) assert.ok(!existsSync(`src/routes/${f}`), f);
    for (const f of ["treatments.tsx", "treatments_.$slug.tsx", "treatments_.$category.$slug.tsx"]) assert.ok(existsSync(`src/routes/${f}`), f);
    assert.equal(liveHref("/services/cardiology"), "/treatments/cardiology");
    assert.equal(OLD_PROCEDURE_TO_CATEGORY["knee-replacement"], "orthopedic-and-joint-replacement");
    assert.equal(OLD_PROCEDURE_TO_CATEGORY["coronary-bypass-surgery"], "cardiology");
    assert.ok(read("src/routes/__root.tsx").includes("statusCode: 301"));
  });

  test("no unauthorised procedure page: /treatments/<slug> only resolves to the 16 categories", () => {
    for (const slug of Object.keys(OLD_PROCEDURE_TO_CATEGORY)) assert.equal(pub.getDepartment(db, slug), null, slug);
    assert.equal(pub.sitemapEntries(db).filter((e) => /^\/treatments\/[^/]+$/.test(e.path)).length, 16);
  });

  test("navigation has no second-level flyouts and no Treatment Cost link", () => {
    const h = read("src/components/site/Header.tsx");
    assert.ok(!h.includes("treatments.map") && !h.includes("group-hover/sub") && !h.includes("treatment-cost"));
  });
});

describe("hospital cards, filters, map", () => {
  test("hospital card has only name, location, More Details and Book Appointment", () => {
    const c = read("src/components/site/cards.tsx");
    const card = c.slice(c.indexOf("export function HospitalCard"), c.indexOf("type DoctorLike"));
    assert.ok(card.includes("More Details") && card.includes("Book Appointment") && card.includes('hash="enquire"'));
    assert.ok(!card.includes("h.summary") && !card.includes("departments") && !card.includes("accredit"));
  });
  test("Book Appointment opens the hospital page whose form carries the hospital", () => {
    assert.ok(/hospitalSlug=\{h\.slug\}/.test(read("src/routes/hospitals_.$slug.tsx")));
    assert.ok(read("src/routes/hospitals_.$slug.tsx").includes('id="enquire"'));
  });
  test("Treatment filter is gone from the Doctors and Hospitals filters", () => {
    assert.ok(!read("src/components/site/FindBar.tsx").includes("treatment:"));
    assert.ok(!read("src/routes/hospitals.tsx").includes("All treatments"));
    assert.ok(!read("src/routes/doctors.tsx").includes("All treatments"));
  });
  test("Google Map is its own section directly above the footer", () => {
    const root = read("src/routes/__root.tsx");
    assert.ok(root.indexOf("<MapSection />") > 0 && root.indexOf("<MapSection />") < root.indexOf("<Footer"));
    const map = read("src/components/site/MapSection.tsx");
    assert.ok(map.includes("<iframe") && map.includes("site.map.embed"));
    assert.ok(!read("src/components/site/Footer.tsx").includes("iframe"));
  });
  test("dropdown data is A-Z", () => {
    const az = (xs: string[]) => assert.deepEqual(xs, [...xs].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })));
    const nav = pub.navData(db);
    az(nav.departments.map((d) => d.name));
    az(nav.hospitals.map((h) => h.name));
  });
  test("banner asset is 1600 x 400", async () => {
    const buf = readFileSync("public/treatments/banners/default.webp");
    // WebP VP8 header: width/height little-endian 14-bit at offset 26/28
    assert.equal(buf.toString("ascii", 0, 4), "RIFF");
    const w = buf.readUInt16LE(26) & 0x3fff, h = buf.readUInt16LE(28) & 0x3fff;
    assert.deepEqual([w, h], [1600, 400]);
  });
});

// ---- Nov 26 changes ----
import { readFileSync as rf, existsSync as ex } from "node:fs";
import { CATEGORY_ONE_LINER, CATEGORY_CARD_IMAGES, HOME_HIDDEN_CATEGORY_SLUGS } from "../src/data/category-cards";
import { APPROVED_CATEGORIES as CATS } from "../src/data/categories";

test("nov26: Speciality/Treatment filter is gone from Doctors and Hospitals pages", () => {
  for (const f of ["src/routes/doctors.tsx", "src/routes/hospitals.tsx"]) {
    const s = rf(f, "utf8");
    assert.ok(!/label="Speciality"/.test(s) && !/label="Treatment"/.test(s), f);
  }
});

test("nov26: every category has a one-line description; images only where a real file exists", () => {
  for (const c of CATS) assert.ok(CATEGORY_ONE_LINER[c.slug]?.length > 10, c.slug);
  for (const s of CATEGORY_CARD_IMAGES) assert.ok(ex(`public/treatments/cards/${s}.webp`), s);
});

test("nov26: homepage hides exactly the 8 requested categories; pages and DB rows untouched", () => {
  assert.equal(HOME_HIDDEN_CATEGORY_SLUGS.length, 8);
  const home = rf("src/routes/index.tsx", "utf8");
  assert.match(home, /HOME_HIDDEN_CATEGORY_SLUGS/);
  const db = openDb(":memory:");
  seed(db);
  for (const s of HOME_HIDDEN_CATEGORY_SLUGS)
    assert.equal((db.prepare("SELECT published FROM departments WHERE slug = ?").get(s) as { published: number }).published, 1, s);
});

test("nov26: hospitals page has a hero banner image", () => {
  assert.ok(ex("public/hospitals/hero-banner.webp"));
  assert.match(rf("src/routes/hospitals.tsx", "utf8"), /hero-banner\.webp/);
});

// ---- Nov 28: hospital tables keep every supplied line ----
import { buildRows } from "../src/data/hospital-table-rows";
import * as pubRepo from "../src/backend/repo/public";
import type { ContentBlock } from "../src/data/content-types";

function allText(bs: ContentBlock[]): string[] {
  const out: string[] = [];
  const li = (items: { text: string; children?: any[] }[]) => items.forEach((i) => { out.push(i.text); if (i.children) li(i.children); });
  for (const b of bs) { if (b.t === "list") li(b.items); else if ("text" in b) out.push(b.text); }
  return out;
}
test("nov28: every hospital's facilities/treatments text survives the table layout (nothing dropped, nothing added)", () => {
  const d = openDb(":memory:"); seed(d);
  const FAC = /support|additional|facilit|international patient|patient services|infrastructure/i, TR = /treatment|centres? of excellence|speciali|services offered/i;
  let tables = 0;
  for (const r of d.prepare("SELECT slug FROM hospitals WHERE published = 1").all() as { slug: string }[]) {
    const h: any = pubRepo.getHospital(d, r.slug);
    const bl: ContentBlock[] = h?.profile?.blocks ?? [];
    const groups: { heading: string | null; blocks: ContentBlock[] }[] = [{ heading: null, blocks: [] }];
    for (const b of bl) { if (b.t === "h" && b.lvl === 2) groups.push({ heading: b.text, blocks: [] }); else groups[groups.length - 1]!.blocks.push(b); }
    for (const g of groups.filter((x) => x.heading && (FAC.test(x.heading) || TR.test(x.heading)))) {
      tables++;
      const { intro, rows } = buildRows(g.blocks);
      const shown: string[] = [...intro];
      for (const row of rows) {
        if ("items" in row) { if (row.category) shown.push(row.category); const walk = (xs: any[]) => xs.forEach((i) => { shown.push(i.text); if (i.children) walk(i.children); }); walk(row.items); }
        else shown.push(...allText([row.note]));
      }
      const want = allText(g.blocks);
      assert.deepEqual([...shown].sort(), [...want].sort(), `${r.slug} / ${g.heading}`);
    }
  }
  assert.ok(tables >= 20, `tables checked: ${tables}`);
});

// ---- Nov 28: YouTube ----
import { parseFeed, channelVideos, _resetYoutubeCache } from "../src/backend/youtube";
test("nov28: youtube feed parsing, validation, failure fallback (feed is a fixture, not the live channel)", async () => {
  const xml = `<feed><entry><yt:videoId>abcDEF12345</yt:videoId><title>Hello &amp; welcome</title></entry><entry><yt:videoId>bad</yt:videoId><title>x</title></entry><entry><yt:videoId>ZZZZZZZZZZ-</yt:videoId><title>Second</title></entry></feed>`;
  assert.deepEqual(parseFeed(xml), [{ id: "abcDEF12345", title: "Hello & welcome" }, { id: "ZZZZZZZZZZ-", title: "Second" }]);
  _resetYoutubeCache();
  assert.deepEqual(await channelVideos((async () => { throw new Error("offline"); }) as unknown as typeof fetch), []);
  const ok = (async () => ({ ok: true, text: async () => xml })) as unknown as typeof fetch;
  assert.equal((await channelVideos(ok)).length, 2);
  assert.equal((await channelVideos((async () => { throw new Error("x"); }) as unknown as typeof fetch)).length, 2); // cached
  const src = rf("src/components/site/YoutubeSection.tsx", "utf8");
  assert.match(src, /Visit Our YouTube Channel/);
  assert.match(src, /youtube\.com\/watch\?v=/);
  assert.ok(!/<iframe/.test(src), "videos are not embedded");
  assert.match(rf("src/routes/__root.tsx", "utf8"), /<YoutubeSection \/>\s*<MapSection \/>/);
});
