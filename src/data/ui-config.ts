/** Doctors shown before "View all" on hospital pages (client: approximately 3-4). */
export const HOSPITAL_DOCTORS_INITIAL = 4;
/** Doctors shown before "View all" on treatment category pages. */
export const CATEGORY_DOCTORS_INITIAL = 4;
/** Banner asset size required by the client (1600 x 400 px). Files: /public/treatments/banners/<category-slug>.webp */
export const BANNER_SIZE = { w: 1600, h: 400 } as const;
export const bannerSrc = (slug: string) => `/treatments/banners/${slug}.webp`;
export const BANNER_FALLBACK = "/treatments/banners/default.webp";
