/**
 * Treatments-page card content per approved category: a one-line description and a compact card image.
 * Images live in /public/treatments/cards/<slug>.webp (640 x 280): the client's own supplied set (Treatment page images.rar) plus images from the client's documents for 5 categories. A category WITHOUT its own relevant image is listed in
 * CATEGORY_CARD_IMAGES as absent and its card is shown text-only, so no unrelated or generic picture is ever reused.
 * One-liners name the treatment area only; they state no price, success rate or other medical claim.
 */
export const CATEGORY_ONE_LINER: Record<string, string> = {
  cardiology: "Heart care, from diagnosis to cardiac procedures.",
  "orthopedic-and-joint-replacement": "Joint replacement and bone and joint care.",
  oncology: "Cancer care and bone marrow transplant.",
  "spine-and-scoliosis-surgery": "Spine and scoliosis surgery for back and neck conditions.",
  ophthalmology: "Eye care and eye surgery.",
  "urology-and-kidney-transplant": "Urology, kidney care and kidney transplant.",
  "liver-transplant-gi-and-hpb-surgery": "Liver transplant and digestive, liver and pancreas surgery.",
  "cosmetic-and-plastic-surgery": "Cosmetic and reconstructive plastic surgery.",
  "ent-and-cochlear-implant": "Ear, nose and throat care and cochlear implants.",
  dentistry: "Dental care and dental treatments.",
  "ivf-and-reproductive-medicine": "IVF and fertility treatment.",
  "obstetrics-and-gynaecology": "Pregnancy, childbirth and women's health care.",
  neurology: "Brain, nerve and neurosurgical care, including brain tumour surgery.",
  pulmonology: "Lung and breathing-related care.",
  "general-and-laparoscopic-surgery": "General and laparoscopic (keyhole) surgery.",
  "prosthetic-and-artificial-body-parts": "Artificial limbs and prosthetic body parts.",
};

/** Slugs that have a real, relevant card image in /public/treatments/cards/. */
export const CATEGORY_CARD_IMAGES: ReadonlySet<string> = new Set([
  "cardiology", "cosmetic-and-plastic-surgery", "dentistry", "ent-and-cochlear-implant", "general-and-laparoscopic-surgery",
  "ivf-and-reproductive-medicine", "liver-transplant-gi-and-hpb-surgery", "neurology", "obstetrics-and-gynaecology", "oncology",
  "ophthalmology", "orthopedic-and-joint-replacement", "prosthetic-and-artificial-body-parts", "pulmonology",
  "spine-and-scoliosis-surgery", "urology-and-kidney-transplant",
]);

export const cardImageSrc = (slug: string) => (CATEGORY_CARD_IMAGES.has(slug) ? `/treatments/cards/${slug}.webp` : null);
export const HOME_HIDDEN_CATEGORY_SLUGS = [
  "obstetrics-and-gynaecology",
  "oncology",
  "ophthalmology",
  "orthopedic-and-joint-replacement",
  "prosthetic-and-artificial-body-parts",
  "pulmonology",
  "spine-and-scoliosis-surgery",
  "urology-and-kidney-transplant",
] as const;
