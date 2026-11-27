/**
 * SAMPLE CONTENT ONLY - fictional people, NOT real patients and NOT verified reviews.
 * Shown ONLY while the admin panel has no published, consent-confirmed testimonial. Every card is labelled "Sample" and the
 * section carries a notice. They carry no ratings, prices, outcomes or hospital/doctor names. As soon as the first genuine
 * testimonial is published in the admin panel (Testimonials: published + consent confirmed), all samples disappear.
 */
export const demoTestimonials = [
  { id: "sample-1", name: "Amina Yusuf", country: "Nigeria", treatment: "Cardiology", quote: "Our coordinator answered every question in plain language and arranged the visa letter quickly. We never felt alone in a new country." },
  { id: "sample-2", name: "Omar Al-Hashimi", country: "Iraq", treatment: "Orthopedics", quote: "Hospital options, a written estimate and airport pickup were all sorted before we left home. Very organised and respectful team." },
  { id: "sample-3", name: "Fatima Rahman", country: "Bangladesh", treatment: "IVF", quote: "They explained each step patiently and were always reachable on WhatsApp, even late in the evening. That made a stressful time easier." },
  { id: "sample-4", name: "Daniel Mwangi", country: "Kenya", treatment: "Oncology", quote: "From sending my reports to the first consultation, everything was clearly communicated. I knew what to expect at each stage." },
  { id: "sample-5", name: "Layla Hassan", country: "Oman", treatment: "Neurology", quote: "A helpful interpreter and a coordinator who followed up after we returned home. We felt looked after from start to finish." },
  { id: "sample-6", name: "Tendai Moyo", country: "Zimbabwe", treatment: "Liver care", quote: "Clear communication, no confusing paperwork, and a team that treated us like family. Thank you for the guidance." },
] as const;
