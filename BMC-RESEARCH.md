# BMC Education | Research and pilot brief
18 December 2026 · Unofficial proposal for a school-level demonstration

## What the published figures mean
The 2026 Civic Diary records 931 primary and 187 secondary schools, with 310,426 pupils and 8,630 teachers in the combined table. Its pre-primary figure is separate. The combined enrolment already equals primary plus secondary. Avoid adding the pre-primary line again without confirming the counting rule. Treat these as published figures, not live totals. [Civic Diary, Education Department](https://portal.mcgm.gov.in/irj/go/km/docs/documents/HomePage%20Data/BMC_English%20Civic%20Diary_2026.pdf)

The table distinguishes Marathi, Hindi, Urdu, Gujarati, Tamil, Telugu, Kannada and English alongside other categories including Mumbai Public Schools and special schools. Store medium, board, school type and building as distinct fields. A single building may serve multiple cohorts. Use Marathi and English for the initial interface review, then validate Urdu right-to-left output and the other scripts with teachers.

## How work moves
The historical SANKALAN FAQ describes teachers and head teachers, inspectors, administrative officers, supervisory and zonal officials and the Education Officer. Its primary admission guidance covers vacancies, oversubscription draws and alternative age evidence. It distinguishes free municipal admissions from private school arrangements. Confirm current delegations, priority rules and circulars for each school type before implementing automated decisions. [SANKALAN, Education questions 8–14](https://www.mcgm.gov.in/irj/go/km/docs/documents/HomePage%20Data/FAQ/SANKALAN%20FAQ%20-ENGLISH%20COPY-%20MCGM%20MUMBAI.pdf#page=42)

The 2025 Year Book describes Mission Admission, age-appropriate placement and free education. It also describes the role of BMC in overseeing private schools. Keep oversight separate from operating a municipal school. [Year Book, Education Department, pages 49–58](https://portal.mcgm.gov.in/irj/go/km/docs/documents/HomePage%20Data/Whats%20New/English%20Year%20Book%202025%20Portal.pdf#page=75)

## Proposed pilot
Start with a head teacher opening the attendance register. Record an absence, show the follow-up owner and print a Marathi attendance certificate. Demonstrate a second family entering through an enquiry, choosing a teaching medium and receiving a free admission acknowledgement. Show a ward officer the unresolved cases by school without exposing child names or phone numbers. The current app demonstrates only the school-level parts. Ward aggregation, seat allocation, follow-up ownership and a dedicated acknowledgement need development.

| Staff task | Proposed record and control | Measure to review |
|---|---|---|
| Admission | School, year, class, medium, available seats, evidence status, allocation reason and approval history | Applications pending by age and outcome |
| Daily attendance | Class, date, marked count, absences and reviewed correction | Sections complete by agreed cutoff |
| Materials and welfare | Opening stock, receipts, eligibility, issues and exceptions | Eligible pupils awaiting supplies |
| Meals | Attendance, planned servings, actual servings and reason for variance | Unreconciled days |
| Academic review | Board-specific subjects, maximum marks, absences and publication approval | Missing results by school |
| Municipal finance | Grant, budget head, sanction, invoice, expenditure, voucher and unspent balance | Amounts reconciled by period |
| Certificates | Issuing school, year, serial, register reference, signatory, correction and reissue log | Time to issue and reprint rate |

## Document rules for the pilot
Every printout should identify the issuer, purpose, date or reporting period, record scope and demonstration status. Validate Marathi text, signatures, serial formats, supported grades and official forms with BMC. Form 15A is an inherited senior-secondary example and should not be presented as applicable to every school. Keep identity documents and parent credentials out of general reports.

Municipal admission is ₹0.00. Paid examples in this prototype demonstrate arithmetic only. For a hypothetical ₹1,200.00 invoice less ₹200.00 concession, ₹400.00 previously paid and ₹250.00 received today, the remaining balance is ₹350.00. Print today's payment in words separately. Reconcile each report total to the underlying rows. Disable paid workflows for municipal users before a live pilot unless explicitly authorized.

## Decisions before connecting real data
Obtain current school and ward identifiers, approved document specimens, role delegations, retention schedule, permitted exports and integration specifications. Verify cross-school denial tests, parent-to-child access, backup recovery, audit trails and revocation. Keep demo accounts, external messaging, AI services and live databases isolated. Validate the use of the emblem with the department before public distribution. No official endorsement, production integration or live BMC data is assumed.
