// Shared by the job application (client) and /api/careers/submit (server).
// ⚠️ legalStatements below are a DRAFT — have an attorney review before accepting real applicants.

// Applicant NDA — Form AS-NDA-PEOPLE, Version 1.0.
// Source of truth: public/documents/alpha-systems-employee-nda.html (Shaun's approved text). Keep in sync.
export const ndaForm = "AS-NDA-PEOPLE"
export const ndaVersion = "1.0"
export const ndaTitle = "Confidentiality and Invention Assignment Agreement"
export const ndaSubtitle = "For Applicants, Employees, Contractors, and Interns"
export const ndaConsent = "I have read and agree to this Confidentiality and Invention Assignment Agreement. I consent to sign and receive it electronically, and I intend my click on “Sign and Accept” to be my legally binding signature, effective today’s date."

export const ndaSections = [
  ["Agreement", "This Confidentiality and Invention Assignment Agreement (the “Agreement”) is made effective as of the date of the individual’s electronic signature below (the “Effective Date”) between Pritchard Company LLC, a Florida limited liability company doing business as Alpha Systems (the “Company”), and the individual identified in the signature block below (“Individual”)."],
  ["1. Purpose and Status", "Individual is applying to work for, or has been engaged by, the Company as an employee, independent contractor, or intern (any such engagement, the “Engagement”). During the application and interview process and throughout any Engagement, Individual will see or learn information that is valuable to the Company and its clients and that must be kept private. This Agreement protects that information and confirms that the Company owns the work Individual creates for it. This Agreement applies to everything Individual has received or learns in connection with the Company, including information shared in interviews, assessments, demonstrations, and discussions before the Effective Date. It does not promise employment or any particular term of employment, and it does not change the at-will nature of any employment relationship. The terms of any Engagement are set out in separate writings."],
  ["2. Confidential Information", "“Confidential Information” means all non-public information relating to the Company, its business, or its clients, partners, and government customers that Individual receives or learns, in any form, whether or not marked confidential. It includes, without limitation: source code, software, algorithms, models, model weights, prompts, system architectures, and technical designs; datasets and data; product plans, roadmaps, and research; inventions and trade secrets; client and prospect identities, project details, requirements, and pricing; business, financial, and strategic information; security practices and credentials; interview questions, assessments, and coding challenges; and information that the Company holds on behalf of, or is obligated to protect for, any third party or government agency. Confidential Information does not include information that (a) is or becomes publicly available through no breach by Individual, (b) Individual lawfully knew, free of any confidentiality duty, before receiving it from the Company, or (c) Individual lawfully receives from a third party free to share it, nor does it include Individual’s general skills, knowledge, and experience that are not specific to the Company’s Confidential Information."],
  ["3. Non-Disclosure and Non-Use", "Individual will hold all Confidential Information in strict confidence and will:\n(a) use it only to evaluate the Engagement or to perform work for the Company, and never for Individual’s own benefit or the benefit of any third party;\n(b) not disclose it to anyone, including family, friends, other employers or clients, and the public, except to Company personnel and others the Company authorizes;\n(c) not post, publish, or discuss it on social media, public code repositories, forums, or similar services;\n(d) not copy it to personal devices, personal cloud storage, or personal accounts, and not enter it into any artificial intelligence tool or service that the Company has not approved in writing;\n(e) follow the Company’s security and data-handling instructions; and\n(f) notify the Company promptly on learning of any unauthorized use or disclosure."],
  ["4. Work Product Belongs to the Company", "“Work Product” means all inventions, discoveries, ideas, designs, software, source code, models, algorithms, data, documentation, works of authorship, trade secrets, improvements, and know-how that Individual conceives, develops, reduces to practice, or authors, alone or with others, during the Engagement, or during any trial project, assessment, or other work Individual performs for the Company as an applicant, and that: (a) relate to the Company’s actual or demonstrably anticipated business, research, or development; (b) result from work Individual performs for the Company; or (c) are made using the Company’s time, equipment, supplies, facilities, or Confidential Information. Work Product does not include an invention that Individual develops entirely on Individual’s own time, without using any Company resources or Confidential Information, and that neither relates to the Company’s business or anticipated business nor results from work performed for the Company."],
  ["5. Assignment", "Individual hereby assigns to the Company, and agrees to assign in the future, all of Individual’s right, title, and interest worldwide in and to all Work Product and all intellectual property rights in it, including patents, copyrights, trade secrets, and trademarks. To the extent the law allows, copyrightable Work Product is a “work made for hire” for the Company. Individual waives any moral rights in Work Product. Individual will promptly disclose all Work Product to the Company and, during and after the Engagement, will sign documents and take other steps the Company reasonably requests to perfect, register, and enforce its rights, at the Company’s expense. If Individual cannot be reached or does not sign after reasonable request, Individual appoints the Company as Individual’s attorney-in-fact, which is an irrevocable power coupled with an interest, solely to sign those documents on Individual’s behalf."],
  ["6. Prior Inventions", "Individual has listed in the signature block every invention, work of authorship, or other creation that Individual owns or has an interest in before the Engagement and wishes to exclude from this Agreement (“Prior Inventions”), or has written “None.” Individual will not include any Prior Invention in Work Product delivered to the Company without the Company’s written consent. If Individual does incorporate a Prior Invention into Company work, Individual grants the Company a non-exclusive, perpetual, irrevocable, worldwide, royalty-free, transferable, sublicensable license to make, use, modify, sell, and otherwise exploit that Prior Invention as part of or in connection with that work."],
  ["7. Third-Party Information; No Conflicting Obligations", "The Company holds information belonging to its clients and others, and Individual will protect it as Confidential Information. Individual will not bring to the Company, use, or disclose any confidential or proprietary information, trade secret, or property belonging to any current or former employer, client, or other third party without that party’s written permission. Individual represents that signing this Agreement and performing the Engagement do not breach any agreement or duty Individual owes to anyone else."],
  ["8. Return of Materials", "On the Company’s request, and when the Engagement ends or the application process concludes, Individual will promptly return all Company materials and permanently delete all Confidential Information from personal devices, accounts, cloud storage, and artificial intelligence tools, and will confirm in writing on request."],
  ["9. Government and Client Requirements", "Some Company projects involve government or regulated information, including controlled unclassified information and export-controlled technical data. Individual will follow all additional handling, security, export-control, and access requirements the Company communicates. Individual will not introduce classified information into Company systems or discussions unless the law and the Company’s authorization expressly permit it."],
  ["10. Protected Rights", "Nothing in this Agreement prohibits or restricts Individual from: (a) reporting a possible violation of law to, filing a charge or complaint with, or taking part in an investigation by, any federal, state, or local government agency, without notice to the Company; (b) discussing or disclosing wages, hours, or other terms and conditions of employment, or engaging in other activity protected by Section 7 of the National Labor Relations Act or other law; (c) testifying truthfully in a legal proceeding; or (d) making any other disclosure that law protects or requires. Under the federal Defend Trade Secrets Act (18 U.S.C. § 1833(b)), Individual will not be held criminally or civilly liable under any federal or state trade secret law for disclosing a trade secret that is made in confidence to a government official or to an attorney solely to report or investigate a suspected violation of law, or that is made in a complaint or other document filed under seal in a lawsuit or other proceeding. An individual who files a lawsuit for retaliation for reporting a suspected violation of law may disclose the trade secret to his or her attorney and use it in the court proceeding if the individual files any document containing the trade secret under seal and does not disclose it except by court order."],
  ["11. Duration and Survival", "Individual’s confidentiality obligations begin with the first disclosure of Confidential Information and continue for five (5) years after the Engagement ends or, if there is no Engagement, five (5) years after the Effective Date. For any Confidential Information that is a trade secret under the Florida Uniform Trade Secrets Act (chapter 688, Florida Statutes), the federal Defend Trade Secrets Act, or other applicable law, those obligations continue for as long as it remains a trade secret. The assignment and cooperation obligations in this Agreement survive indefinitely, and all of this Agreement survives the end of the Engagement or the application process for any reason."],
  ["12. Remedies", "Individual acknowledges that these obligations are reasonable and necessary to protect the Company’s legitimate business interests and that a breach may cause the Company irreparable harm for which money damages are inadequate. The Company may therefore seek injunctive and other equitable relief, without posting a bond to the extent the law allows, in addition to every other remedy available, including under the Florida Uniform Trade Secrets Act and the Defend Trade Secrets Act. In any action to enforce this Agreement, the prevailing party is entitled to recover its reasonable attorneys’ fees and costs. If a court finds any restriction overbroad, the court may modify it to the minimum extent needed to make it enforceable."],
  ["13. Governing Law and Venue", "This Agreement is governed by the laws of the State of Florida, without regard to its conflict-of-laws rules. Individual and the Company consent to the exclusive jurisdiction and venue of the state and federal courts located in Hillsborough County, Florida, for any dispute arising out of this Agreement."],
  ["14. Electronic Signatures and Records", "The Company and Individual agree that this Agreement may be signed and delivered electronically, that Individual’s click on the “Sign and Accept” button is Individual’s legally binding electronic signature, and that this Agreement and its electronic records are enforceable under the Florida Uniform Electronic Transaction Act (section 668.50, Florida Statutes) and the federal Electronic Signatures in Global and National Commerce Act (15 U.S.C. § 7001 et seq.). The Company’s signature was applied in advance by an authorized representative and becomes effective when Individual accepts. Individual consents to receive a copy by email and understands that the Company will keep a record of the acceptance, including its date and time, the email address provided, and technical information about the device used to sign."],
  ["15. General Terms", "This Agreement is the entire agreement of the parties on its subject, but it does not replace any other written confidentiality or intellectual property obligation that is at least as protective of the Company. It may be changed only in a writing signed by both parties. The Company may assign this Agreement to any affiliate or successor to its business; Individual may not assign it. If any provision is held unenforceable, the rest remains in effect. A failure to enforce a provision is not a waiver of it. This Agreement may be signed in counterparts. Individual confirms that Individual has read and understands this Agreement and has had the opportunity to review it with an attorney of Individual’s choosing."],
] as const

export const legalStatements = {
  eeo: "Alpha Systems / Pritchard Company, LLC is an equal opportunity employer. We do not discriminate on the basis of race, color, religion, sex (including pregnancy, sexual orientation and gender identity), national origin, age, disability, genetic information, marital status, veteran status, or any other status protected by federal, Florida or local law.",
  atWill: "I understand that this application is not a contract of employment. If hired, my employment or engagement will be \"at will,\" meaning either I or the Company may end it at any time, with or without cause or notice, unless a separate written agreement signed by an authorized Company officer says otherwise.",
  truthful: "I certify that the information in this application and in any attached documents is true, correct and complete to the best of my knowledge. I understand that false, misleading or omitted information may result in my application being rejected or, if hired, my dismissal at any time.",
  verify: "I authorize the Company to verify the information I have provided, including employment history, education and references. Any consumer background report will be requested only after a separate written disclosure and authorization as required by the Fair Credit Reporting Act.",
  eligibility: "If hired, I will provide documents proving my identity and authorization to work in the United States (Form I-9). The Company may use E-Verify where required by law.",
  privacy: "Your Social Security number and date of birth are collected for employment and tax processing, stored securely, shared only as required by law, and are not included in notification emails.",
}

export const signatureConsent = "By typing my full legal name below, I agree that it acts as my legal electronic signature on this application and certify the statements above."

export const yesNo = ["Yes", "No"] as const
export const employmentTypes = ["Full-time (W-2)", "Part-time (W-2)", "Contract (1099)", "Internship", "Open to any"] as const
export const usStates = ["AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","PR","Other"] as const

type FieldDef = { label: string; max: number; required?: boolean; type?: "text" | "email" | "tel" | "url" | "date" | "select" | "textarea" | "ssn"; options?: readonly string[]; auto?: string; full?: boolean }

export const candidateFields = {
  legalName: { label: "Full legal name", max: 120, required: true, auto: "name" },
  otherNames: { label: "Other names used (maiden, previous)", max: 120 },
  email: { label: "Email", max: 254, required: true, type: "email", auto: "email" },
  phone: { label: "Phone", max: 36, required: true, type: "tel", auto: "tel" },
  address: { label: "Street address", max: 150, required: true, auto: "street-address", full: true },
  city: { label: "City", max: 90, required: true, auto: "address-level2" },
  state: { label: "State", max: 10, required: true, type: "select", options: usStates, auto: "address-level1" },
  zip: { label: "ZIP code", max: 12, required: true, auto: "postal-code" },
  country: { label: "Country", max: 90, required: true, auto: "country-name" },
  ssn: { label: "Social Security number", max: 11, required: true, type: "ssn" },
  dob: { label: "Date of birth", max: 10, required: true, type: "date", auto: "bday" },
  over18: { label: "Are you 18 years of age or older?", max: 3, required: true, type: "select", options: yesNo },
  authorized: { label: "Are you legally authorized to work in the United States?", max: 3, required: true, type: "select", options: yesNo },
  sponsorship: { label: "Will you now or in the future require visa sponsorship?", max: 3, required: true, type: "select", options: yesNo },
  previouslyEmployed: { label: "Have you previously worked for Alpha Systems / Pritchard Company?", max: 3, type: "select", options: yesNo },

  role: { label: "Position applying for", max: 120, required: true },
  employmentType: { label: "Employment type", max: 40, required: true, type: "select", options: employmentTypes },
  startDate: { label: "Available start date", max: 10, required: true, type: "date" },
  desiredPay: { label: "Desired pay (salary or hourly)", max: 60 },
  relocate: { label: "Willing to relocate?", max: 3, type: "select", options: yesNo },
  travel: { label: "Willing to travel?", max: 3, type: "select", options: yesNo },
  howHeard: { label: "How did you hear about us?", max: 120 },
  skills: { label: "Technical strengths", max: 1500, required: true, type: "textarea", full: true },
  project: { label: "A project you’re proud of and your contribution", max: 2000, type: "textarea", full: true },

  website: { label: "Personal website / portfolio", max: 250, type: "url" },
  linkedin: { label: "LinkedIn", max: 250, type: "url" },
  x: { label: "X.com", max: 250, type: "url" },
} as const satisfies Record<string, FieldDef>

export type CandidateKey = keyof typeof candidateFields
export type Candidate = Record<CandidateKey, string>
export const candidateKeys = Object.keys(candidateFields) as CandidateKey[]
export const personalKeys: CandidateKey[] = ["legalName", "otherNames", "email", "phone", "address", "city", "state", "zip", "country", "ssn", "dob"]
export const eligibilityKeys: CandidateKey[] = ["over18", "authorized", "sponsorship", "previouslyEmployed"]
export const positionKeys: CandidateKey[] = ["role", "employmentType", "startDate", "desiredPay", "relocate", "travel", "howHeard", "skills", "project"]
export const profileKeys: CandidateKey[] = ["website", "linkedin", "x"]

export const workFields = {
  employer: { label: "Employer", max: 150 },
  title: { label: "Job title", max: 120 },
  location: { label: "City, state", max: 120 },
  start: { label: "Start (month/year)", max: 20 },
  end: { label: "End (month/year or Present)", max: 20 },
  supervisor: { label: "Supervisor", max: 120 },
  mayContact: { label: "May we contact this employer?", max: 3, type: "select", options: yesNo },
  duties: { label: "Duties and achievements", max: 1500, type: "textarea", full: true },
  reason: { label: "Reason for leaving", max: 250, full: true },
} as const satisfies Record<string, FieldDef>

export const educationFields = {
  school: { label: "School or training provider", max: 150 },
  location: { label: "City, state", max: 120 },
  degree: { label: "Degree / certificate / diploma", max: 120 },
  field: { label: "Field of study", max: 120 },
  completed: { label: "Completed?", max: 3, type: "select", options: yesNo },
  year: { label: "Year completed or expected", max: 10 },
} as const satisfies Record<string, FieldDef>

export const referenceFields = {
  name: { label: "Name", max: 120 },
  relationship: { label: "Relationship", max: 120 },
  phone: { label: "Phone", max: 36, type: "tel" },
  email: { label: "Email", max: 254, type: "email" },
} as const satisfies Record<string, FieldDef>

export type Work = Record<keyof typeof workFields, string>
export type Education = Record<keyof typeof educationFields, string>
export type Reference = Record<keyof typeof referenceFields, string>

export const maxJobs = 10
export const maxEducation = 10
export const maxReferences = 3
export const maxFiles = 5
export const maxTotalUploadBytes = 4 * 1024 * 1024 // Vercel request limit is 4.5 MB
export const documentKinds = ["Résumé", "CV", "Cover letter", "Portfolio / work sample", "Certification", "Other"] as const
export const allowedUpload = { ".pdf": "application/pdf", ".doc": "application/msword", ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document" } as const

export const blank = <T extends Record<string, unknown>>(fields: T) => Object.fromEntries(Object.keys(fields).map((key) => [key, ""])) as Record<keyof T, string>
export const filled = (row: Record<string, string>) => Object.values(row).some((value) => value.trim())
export const formatSsn = (value: string) => {
  const d = value.replace(/\D/g, "").slice(0, 9)
  return d.length > 5 ? `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}` : d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d
}
export const validSsn = (value: string) => /^\d{3}-\d{2}-\d{4}$/.test(value) && !/^(000|666|9)/.test(value) && !value.startsWith("000") && value.slice(4, 6) !== "00" && value.slice(7) !== "0000"
