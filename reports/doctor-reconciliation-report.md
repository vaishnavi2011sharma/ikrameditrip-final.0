# Doctor reconciliation report (Nov 24 rework)

Source of truth: the client's `DOCTORS.docx`, `doctor_list_excel.xlsx` (Sheet1 doctors by city, Sheet2 hospitals) and `hospital_list_details.docx`. Database checked: the project's real SQLite database (built by the project's own seed code, then upgraded by the new migration; both a fresh database and an upgrade of the pre-fix database were tested). **179 doctors in the database.**

## Root cause of the earlier failure
The first import linked a doctor to a hospital only when that doctor's own text named the hospital. Before this fix: Apollo Main Hospital Chennai had **0** doctors, Kauvery Bangalore had **1**, and **71 of 179** doctors had no hospital at all. The client's Excel gives every doctor a city, and the client's hospital sheet lists exactly one hospital group in Bangalore (Kauvery) and one in Chennai (Apollo, Greams Road). The migration `src/backend/supplied-nov24.ts` now links those doctors. It only adds links; nothing is deleted or overwritten.

## A. Kauvery Hospitals, Bangalore
| Metric | Result |
|---|---|
| Supplied doctor profiles | 24 (all 24 unique in the Excel; each also has a DOCX profile) |
| Profiles found in database | 24 of 24 |
| Correctly associated profiles | 24 |
| Profiles displayed initially | 4 |
| Profiles accessible through View All | 24 |
| Missing profiles | None |
| Duplicate profiles | None (24 distinct names, 24 distinct slugs) |
| Incorrect hospital mappings | None found. 23 doctors had no hospital link (before: 1 linked); no doctor was linked to a wrong hospital |
| Corrections performed | 23 doctor-to-hospital links added (1 already existed); hospital's speciality list extended with its doctors' specialities |

## B. Apollo Main Hospital (Greams Road), Chennai
| Metric | Result |
|---|---|
| Supplied doctor profiles | Client said 32. The Excel lists **33** distinct Chennai doctors, and each has a DOCX profile |
| Profiles found in database | 33 of 33 |
| Correctly associated profiles | 33 |
| Profiles displayed initially | 4 |
| Profiles accessible through View All | 33 |
| Missing profiles | None |
| Duplicate profiles | None. Similar names were checked and are different doctors: Ramesh K (nephro/uro) vs Chepauk Ramesh (dermatology); N Ragavan vs Deepak Raghavan vs Meera Raghavan |
| Incorrect hospital mappings | Before the fix all 33 were unlinked. See the 33rd entry and the 5 bios below |
| Corrections performed | 33 links added. No profile deleted to force 32 |

**The 33rd entry** is **Dr Appaji Krishnan K**. He is a valid, distinct doctor, not a duplicate and not a data error. The DOCX labels him "Hospital: Apollo Hospital, Chennai", but his bio says Apollo Speciality Hospital, Teynampet. He is the only Chennai doctor whose profile carries an explicit hospital label, which is probably why he was counted separately. He is kept and linked.

**Needs the client's confirmation:** five Chennai bios name a different Apollo unit than Greams Road: Dr Appaji Krishnan K (Teynampet), Dr Madhu Prabhudoss (Apollo Specialty OMR), Dr Janardhana Reddy D and Dr Ramakrishnan G (Vanagaram), Dr Jothi Shankar P (Apollo Clinic, Velachery). The client's hospital sheet lists only "Apollo hospital, GREAMS ROAD" for Chennai, so all 33 are linked there. If the client's 32 excludes one of these, tell us which and we will unlink (or add a separate hospital).

## C. TX Hospitals
| Metric | Result |
|---|---|
| Supplied doctor profiles | 14 profile cards are in the project; **the original TX list was not attached, so the supplied count cannot be confirmed** |
| Profiles found in database | 14 |
| Correctly associated profiles | 14 |
| Profiles displayed initially | 4 |
| Profiles accessible through View All | 14 |
| Missing profiles | Cannot be determined without the original list |
| Duplicate profiles | None |
| Incorrect hospital mappings | None found |
| Corrections performed | None needed; display now uses View All |

## Doctors still without a hospital: 15 (not guessed)
Delhi and Kolkata each have several hospitals in the client's sheet, and these doctors' texts name none, so no link was invented. **Please tell us the hospital for each**:

- Dr Bhaskar S (city not given; Internal Medicine)
- Dr Jagadeesh C (city not given; Internal Medicine)
- Dr. Ashish Katewa (Delhi; Cardiology)
- Dr. Navin Chobdar (city not given; Cardiology; Cardio Thoracic & Vascular Surgery)
- Dr. Pradeep Sharma (Delhi; Neurology, Neurosurgery & Brain Tumour Surgery; Spine & Scoliosis Surgery)
- Dr. Prashant Mehta (Delhi; Oncology & Bone Marrow Transplant)
- Dr. Pravas Chandra Mishra (Delhi; Oncology & Bone Marrow Transplant)
- Dr. Priya Singh (Delhi; Urology, Nephrology and Kidney Transplant)
- Dr. S. Radhakrishnan (Delhi; Cardiology)
- Dr. Sanjay Pandey (Delhi; Neurology, Neurosurgery & Brain Tumour Surgery)
- Dr. Sanjeev Gulati (Delhi; Urology, Nephrology and Kidney Transplant; Nephrology)
- Dr. Shiveta Razdan (Delhi; Oncology & Bone Marrow Transplant; General Surgery)
- Dr. Subhramania Iyer (Delhi; Oncology & Bone Marrow Transplant)
- Dr. Vineet Goel (Delhi; Oncology & Bone Marrow Transplant)
- Dr. Vineet Sehgal (Delhi; Ophthalmology)

## Hospital-wise doctor counts after the fix
| Hospital | City | Doctors linked |
|---|---|---|
| Amrita Hospitals | Faridabad | 0 |
| Apollo Fertility Centre | Chennai | 0 |
| Apollo Gleneagles Hospital | Kolkata | 0 |
| Apollo Indraprastha Hospitals | Delhi | 9 |
| Apollo Main Hospital, Greams Road | Chennai | 33 |
| Apollo Super Speciality Hospitals - Cancer Centre | Chennai | 0 |
| Artemis Hospitals | Gurgaon | 5 |
| Asian Institute of Medical Sciences | Faridabad | 2 |
| Desun Hospital | Kolkata | 13 |
| Fortis Escorts Heart Institute | Delhi | 33 |
| Fortis Escorts Hospital | Faridabad | 0 |
| Fortis Hospital | Kolkata | 12 |
| Kauvery Hospitals | Bangalore | 24 |
| Manipal Hospitals | Bangalore | 0 |
| Manipal Hospitals | Siliguri | 6 |
| Manipal Hospitals, Electronic City | Bangalore | 0 |
| Nova IVF Fertility | Kolkata | 7 |
| P & O International Artificial Limb Centre | Delhi | 1 |
| PHS Fertility Centre | Kolkata | 1 |
| Sharp Sight Eye Hospitals | Delhi | 2 |
| Tx Hospitals | Hyderabad | 14 |
| Zemya IVF | Delhi | 2 |

Full doctor-by-hospital listing: `hospital-wise-database-mapping.csv`.
