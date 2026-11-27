/** The 16 approved treatment categories (client list), keyed by the stable slug used in URLs. Pure data, safe for client code. */
export const APPROVED_CATEGORIES: { slug: string; name: string }[] = [
  { slug: "cardiology", name: "Cardiology" },
  { slug: "orthopedic-and-joint-replacement", name: "Orthopedic and Joint Replacement" },
  { slug: "oncology", name: "Oncology & Bone Marrow Transplant" },
  { slug: "spine-and-scoliosis-surgery", name: "Spine & Scoliosis Surgery" },
  { slug: "ophthalmology", name: "Ophthalmology" },
  { slug: "urology-and-kidney-transplant", name: "Urology, Nephrology and Kidney Transplant" },
  { slug: "liver-transplant-gi-and-hpb-surgery", name: "Liver Transplant, GI & HPB Surgery" },
  { slug: "cosmetic-and-plastic-surgery", name: "Cosmetic and Plastic Surgery" },
  { slug: "ent-and-cochlear-implant", name: "ENT & Cochlear Implant" },
  { slug: "dentistry", name: "Dentistry" },
  { slug: "ivf-and-reproductive-medicine", name: "IVF & Fertility Treatment" },
  { slug: "obstetrics-and-gynaecology", name: "Obstetrics & Gynaecology" },
  { slug: "neurology", name: "Neurology, Neurosurgery & Brain Tumour Surgery" },
  { slug: "pulmonology", name: "Pulmonology" },
  { slug: "general-and-laparoscopic-surgery", name: "General Surgery" },
  { slug: "prosthetic-and-artificial-body-parts", name: "Prosthetic / Artificial Body Parts" },
];


/** Category names A-Z (case-insensitive). */
export const CATEGORY_NAMES_AZ = APPROVED_CATEGORIES.map((c) => c.name).sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
