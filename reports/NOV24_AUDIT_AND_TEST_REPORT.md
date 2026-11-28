# Ikra Meditrip: Nov 24 rework, audit, changes and test report

## 1. Verification status

| Check | Result |
|---|---|
| Doctor/hospital database mappings (real SQLite) | **Verified.** Kauvery 24, Apollo Main Chennai 33, TX 14, tested on a fresh database and on an upgrade of the pre-fix database |
| Backend/data tests (`tests/*.test.ts`, 13 files, **213 tests**) | **All pass**, run on real SQLite with Node's test runner |
| Syntax check of every .ts/.tsx file | **Pass** (0 errors) |
| Import/export resolution of all routes (esbuild bundle) | **Pass** |
| **TypeScript (`tsc`), ESLint, `vite build`** | **NOT RUN.** The work environment has no network and cannot install the project's dependencies. Please run `bun install && bun run typecheck && bun run lint && bun run build` before deploying |
| Browser tests: navigation, dropdowns, layouts at desktop/tablet/mobile, forms, Google Map, screenshots | **NOT RUN** for the same reason. UI behaviour is verified only by source-level tests. No screenshots exist |
| Redirects / SEO tags in a running server | **Logic tested** (link mapping, route files, sitemap). Not tested over HTTP |
| Authentication, admin, leads API, uploads, mailer | Existing tests pass (unchanged code). Not touched |

Simulated vs real: the database tests are real (SQLite file/in-memory using the project's own schema and seed). Source-level UI tests only read the code. They prove the code says the right thing, not that it renders correctly.

## 2. Previous implementation failures found
1. Doctor links: Apollo Chennai 0, Kauvery 1, 71 of 179 doctors unlinked (see doctor-reconciliation-report.md).
2. "Surgeries & treatments" was still on the services page, department pages, footer and menus; Services was only relabelled.
3. Category names were not the approved wording and not A-Z.
4. `/treatments/<procedure>` pages and `/treatment-cost` hub and guides still existed as separate pages.
5. Menus still had second-level flyouts and "Treatment Cost".
6. Hospital cards carried descriptions and no Book Appointment button; the Treatment filter was still in the shared Doctors/Hospitals filter bar.
7. No Google Map section; hospital doctors were not expandable; homepage showed 17 hospitals and a logo marquee.

## 3. What changed
- **Doctors:** new migration `src/backend/supplied-nov24.ts` (runs once, add-only). Hospital pages list every verified doctor from the database; 4 shown first, then "View all N doctors" / "Show fewer".
- **Treatments:** Services is now `/treatments` (list) and `/treatments/<category>` (16 approved categories, A-Z). Old `/services`, `/departments`, `/treatment-cost` and `/treatments/<procedure>` URLs return 301 redirects. Unknown `/treatments/<x>` returns 404. The 10 old procedure rows are unpublished, not deleted.
- **Approved cost/procedure guides** (from your treatment documents) now sit inside Treatments at `/treatments/<category>/<guide>` (13 pages; 301 from the old `/treatment-cost/<guide>`). **Please confirm you want these kept** (see section 5).
- **Navigation/footer:** first level only; Treatments, Doctors and Hospitals lists A-Z; Surgeries & Treatments and Treatment Cost links removed.
- **Category pages:** 1600x400 banner, title, short description (first paragraph of your own supplied text), your supplied treatment content, enquiry form, guides, hospitals, doctors with View all.
- **Hospital list:** card = image, name, location, More Details, Book Appointment (opens the hospital page at its appointment form with the hospital attached). Fixed image height, two-line name box.
- **Hospital page:** compact hero, overview, facilities, gallery, treatments/specialities, doctors, address and map, appointment form.
- **Homepage:** Treatments tiles (16, A-Z); hospitals exactly Fortis Escorts, Apollo Delhi, Apollo Chennai; doctors 4 each from Fortis Escorts, Apollo Delhi, Artemis; the logo marquee was removed (it listed all hospitals).
- **Filters:** Treatment filter removed from the Doctors and Hospitals filter bar (and homepage find bar). Search, sort, pagination kept.
- **Map:** live Google Map in its own section directly above the footer (Saket, New Delhi, from the link you sent).
- **SEO:** canonical URLs, titles, descriptions and breadcrumb JSON-LD for the new routes, sitemap updated (no /services or /treatment-cost URLs).
- Tests updated to the new requirements (old tests asserted the superseded 8-service/marquee/treatment-filter behaviour) and `tests/nov24.test.ts` added.

## 4. Preserved
Backend, schema, authentication, roles, appointment/lead form and APIs (`/api/treatments` stays, returning an empty list), existing doctor and hospital records (no deletions; doctor text, photos, qualifications untouched).

## 5. Needs your input or approval
1. **SEO titles and descriptions for the 16 categories.** Not in any attached file. Paste them into `src/data/category-seo.ts`, or send them to us. Until then pages use a neutral name-only title.
2. **Original TX Hospital doctor list.** Only the 14 cards exist, so completeness is unverified.
3. **Apollo Chennai: 33 vs your 32.** See the doctor report. Tell us which doctor to exclude or move, if any.
4. **15 doctors with no hospital** (Delhi); send the hospital for each.
5. **1600x400 banners for each category.** Drop `<slug>.webp` into `public/treatments/banners/`; until then all use one banner cropped from your surgery photo.
6. **Approved cost/guide pages** under Treatments (13): keep, or remove until each is individually approved?
7. **Category wording** is shown in Title Case ("Orthopedic and Joint Replacement") rather than ALL CAPS; the wording matches your list exactly. Tell us if you want capitals.
8. **Homepage logo marquee** was removed to meet "Hospitals section shows only 3". Say if you want it back.
9. Hospital map uses a keyless Google embed by hospital name and city; it could not be tested offline. For pinpoint accuracy send each hospital's Google Maps link.
10. Haemato Oncology is consolidated into Oncology & Bone Marrow Transplant (done in the Nov 21 step, re-verified by tests).

Offline test command used here (no tsx available): node --test --import ./tests/node-runner/register.mjs tests/*.test.ts  (213 pass, 0 fail). With dependencies installed use: bun run test

## Nov 26 update
Changes: Speciality (treatment-category) filter removed from /doctors and /hospitals (URL `?department=` still works for links); new hero banner + search pill + refined cards/hover on /hospitals; compact images on treatment pages (banner 200px min, content images max 240px, hospital thumbs 112px); Treatments cards have a one-line description (`src/data/category-cards.ts`) and a card image where a relevant one exists (5 of 16, cut from the client's own supplied illustrations; the other 11 have none yet and are shown text-only); 8 categories hidden from the homepage tile grid only (pages, URLs, SEO, DB rows, doctor links untouched).
Verification: 217/217 real-SQLite + source tests pass; esbuild syntax check of all changed files passes. NOT run: vite build, tsc project check, ESLint, browser/screenshots (no network, dependencies cannot be installed).

## Nov 26 (second update)
- New shared `PageBanner` photo hero (title, accent rule, search pill) on Treatments, Doctors and Hospitals; `FilterPanel` card overlapping the banner; polished cards (hover lift, image zoom, brand-gradient buttons).
- All 16 Treatment cards now have their own image: the 11 supplied in "Treatment page images.rar" matched by file name (Cardiology, Cosmetic, Dentistry, ENT, IVF, Obstetrics, Oncology, Ophthalmology, Prosthetics, Pulmonology, Urology) + 5 from your documents (Orthopedic, Spine, Neurology, Liver, General Surgery). Files: `public/treatments/cards/<slug>.webp` (640x280).
- Treatments page: live client-side search over the 16 cards.
- Verification: 217/217 tests pass. The three pages were rendered with the REAL route components, real seeded SQLite data and the project's real Tailwind stylesheet in headless Chromium at 1440, 820 and 390 px (screenshots in reports/screenshots/): no horizontal overflow, no console errors, no failed requests. Harness in `tools/preview/` (stubs the router, icons and server functions, so icons show as circles in screenshots; this is a preview, NOT the production site).
- STILL NOT RUN (no network to install dependencies): `vite build`, project `tsc`, ESLint, header/footer in the screenshots, real server/SSR, real navigation and form submit.

## Nov 28 update
- YouTube section above the map (`YoutubeSection.tsx`, `backend/youtube.ts`): reads the channel's public video feed server-side (channel id UCFPZqESD-YOOLxg35klgZOQ, cached 1 h), shows up to 8 thumbnails + titles; each card is a plain link opening youtube.com in a new tab (no embed/playback). If the feed can't be read nothing is invented: only the "Visit Our YouTube Channel" button shows. NOT verified live (no network here; screenshots use fixture titles and stand-in thumbnails).
- Hospital pages: Facilities (Additional medical services, Support services) and Treatments offered are now category | services tables (stacked on mobile). Layout only: a test checks that for every hospital with a profile, every supplied line is still displayed and none added. Hospitals with no supplied profile (Apollo Cancer Centre, Apollo Fertility Centre, Apollo Gleneagles, Fortis Escorts Hospital, Manipal Bangalore, Manipal Electronic City) have no tables because the source documents hold no content for them.
- Tests 219/219. Still NOT run: vite build, tsc, ESLint, real server.
