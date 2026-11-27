/**
 * Approved SEO title + meta description for each of the 16 treatment categories.
 *
 * STATUS: NOT YET SUPPLIED. The client said the SEO titles and descriptions for the 16 categories were supplied, but they are
 * not in any file received so far (DOCTORS.docx, hospital_list_details.docx, treatment.docx, treatment_SUB_PAGES.docx,
 * ONCOLOGY-TREATMENT COST.docx, IVF_doctors.docx, the Excel list or the project ZIP). They are therefore left as `null`
 * and NOT invented. Paste the client's exact text below (keyed by category slug); on the next start `npm run db:seed`
 * copies it into the database (empty fields only, so admin edits are never overwritten).
 *
 * Until then each category page uses a neutral fallback built only from the category name (see `fallbackSeo`).
 */
export type CategorySeo = { title: string; description: string };

export const CATEGORY_SEO: Record<string, CategorySeo | null> = {
  cardiology: null,
  "orthopedic-and-joint-replacement": null,
  oncology: null,
  "spine-and-scoliosis-surgery": null,
  ophthalmology: null,
  "urology-and-kidney-transplant": null,
  "liver-transplant-gi-and-hpb-surgery": null,
  "cosmetic-and-plastic-surgery": null,
  "ent-and-cochlear-implant": null,
  dentistry: null,
  "ivf-and-reproductive-medicine": null,
  "obstetrics-and-gynaecology": null,
  neurology: null,
  pulmonology: null,
  "general-and-laparoscopic-surgery": null,
  "prosthetic-and-artificial-body-parts": null,
};

/** Neutral name-only fallback: states no medical fact, price or claim. */
export function fallbackSeo(name: string): CategorySeo {
  return {
    title: `${name} in India | Ikra Meditrip`,
    description: `${name}: doctors and hospitals in India, with appointment and enquiry support from Ikra Meditrip.`,
  };
}
