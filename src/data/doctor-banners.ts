/**
 * Doctor speciality banners (client document "Doctors page headings", Nov 21). Wording is EXACTLY as supplied,
 * including the client's own spelling ("Gynacecologist", "Pulmunologist") - flagged in the delivery notes for approval.
 * `slug` = the Services/department slug used by /doctors?department=<slug>.
 * `title` = the browser title the client gave (only supplied for the first four specialities); others keep the page default.
 */
export const DOCTORS_MAIN_HEADING = "Best Doctors In India";

export interface DoctorBanner {
  slug: string;
  heading: string;
  sub: string;
  title?: string;
}

export const DOCTOR_BANNERS: DoctorBanner[] = [
  {
    slug: "cardiology",
    heading: "Best Cardiologist and heart surgeons In India",
    sub: "Access experienced cardiologists and cardiac surgeons in India for advanced heart care, minimally invasive procedures & robotic surgeries and complex cardiac surgeries at leading hospitals.",
    title:
      "Our Doctors | Top Specialists in India | Ikra Meditrip - Best Cardiologist and heart surgeons In India",
  },
  {
    slug: "orthopedic-and-joint-replacement",
    heading: "Best Orthopedic Surgeons In India",
    sub: "Find experienced orthopaedic specialists in India for bone, joint and musculoskeletal conditions, including advanced joint replacement , reconstructive surgeries & robotic surgeries.",
    title:
      "Our Doctors | Top Specialists in India | Ikra Meditrip - Best Orthopedic Surgeons In India",
  },
  {
    slug: "oncology",
    heading: "Best Oncologist And Bone Marrow Transplant specialist In India",
    sub: "Connect with cancer specialists in India for comprehensive cancer care, advanced therapies, surgical oncology and bone marrow transplantation.",
    title:
      "Our Doctors | Top Specialists in India | Ikra Meditrip - Best Oncologist And Bone Marrow Transplant specialist In India",
  },
  {
    slug: "spine-and-scoliosis-surgery",
    heading: "Best Spine And Scoliosis Surgeon In India",
    sub: "Explore specialised spine care in India for spinal disorders, scoliosis, deformities, disc conditions and complex spinal surgeries.",
    title:
      "Our Doctors | Top Specialists in India | Ikra Meditrip - Best Spine And Scoliosis Surgeon In India",
  },
  {
    slug: "ophthalmology",
    heading: "Best Ophthalmologist And Eye Surgeon In India",
    sub: "Find experienced eye specialists in India for vision correction, cataract surgery, retinal disorders, glaucoma and advanced ophthalmic procedures.",
  },
  {
    slug: "urology-and-kidney-transplant",
    heading: "Best Urologist And Nephrologist Doctors In India",
    sub: "Access specialised care in India for kidney and urinary disorders, kidney stones, prostate conditions, renal diseases and kidney transplantation.",
  },
  {
    slug: "liver-transplant-gi-and-hpb-surgery",
    heading: "Best Doctors for Liver Transplant, GI & HPB In India",
    sub: "Connect with specialists in India for liver diseases, liver transplantation, gastrointestinal disorders and advanced hepatobiliary and pancreatic surgeries.",
  },
  {
    slug: "cosmetic-and-plastic-surgery",
    heading: "Best Cosmetic And Plastic Surgeon In India",
    sub: "Explore aesthetic, cosmetic and reconstructive procedures in India performed by experienced plastic surgeons to enhance appearance and restore form and function.",
  },
  {
    slug: "ent-and-cochlear-implant",
    heading: "Best ENT Specialist And Cochlear Implant Surgeons In India",
    sub: "Find experienced ENT specialists in India for ear, nose and throat disorders, hearing loss, sinus conditions and advanced cochlear implant procedures.",
  },
  {
    slug: "dentistry",
    heading: "Best Dentist In India",
    sub: "Access comprehensive dental care in India, including dental implants, smile makeovers, oral rehabilitation, cosmetic dentistry and advanced dental treatments.",
  },
  {
    slug: "ivf-and-reproductive-medicine",
    heading: "Best IVF & Fertility Specialist In India",
    sub: "Connect with experienced fertility specialists in India for IVF, infertility evaluation, assisted reproductive treatments and personalised fertility care.",
  },
  {
    slug: "obstetrics-and-gynaecology",
    heading: "Best Gynacecologist In India",
    sub: "Find experienced women's healthcare specialists in India for pregnancy care, fertility-related conditions, gynaecological disorders and advanced surgical treatments.",
  },
  {
    slug: "neurology",
    heading: "Best Neurosurgeons and Brain Tumour Surgeons In India",
    sub: "Access specialised neurological and neurosurgical care in India for brain, spine and nervous system disorders, brain tumours and complex neurosurgical conditions.",
  },
  {
    slug: "pulmonology",
    heading: "Best Pulmunologist In India",
    sub: "Connect with respiratory specialists in India for lung diseases, breathing disorders, pulmonary infections and advanced diagnostic and therapeutic respiratory care.",
  },
  {
    slug: "general-and-laparoscopic-surgery",
    heading: "Best General surgeons In India",
    sub: "Find experienced surgeons in India for a wide range of general, abdominal, gastrointestinal and minimally invasive surgical procedures.",
  },
  {
    slug: "prosthetic-and-artificial-body-parts",
    heading: "Best Prosthetics & Artificial Limb Specialist In India",
    sub: "Explore advanced prosthetic solutions in India, including customised artificial limbs, orthotic support and rehabilitation services designed to improve mobility and independence.",
  },
];

export const doctorBanner = (slug?: string): DoctorBanner | undefined =>
  DOCTOR_BANNERS.find((b) => b.slug === slug);
