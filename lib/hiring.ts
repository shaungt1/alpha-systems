export const ndaVersion = "2026-11-28"
export const ndaTitle = "Applicant confidentiality agreement"
export const ndaConsent = "I have read the agreement, agree to conduct this step electronically, and intend my typed name to be my signature."
export const ndaSections = [
  ["Purpose and parties", "Pritchard Company LLC, through its Alpha Systems division (the Company), and the applicant may discuss a possible employment or contractor relationship. The Company may disclose confidential information solely so the applicant can evaluate that opportunity."],
  ["What is confidential", "Confidential information is nonpublic technical, customer, or business information that the Company identifies as confidential or that a reasonable person would understand to be confidential in context. This includes unreleased designs, source code, and security or business plans. It excludes information that becomes public without breach, was already lawfully known, was lawfully received without a duty of confidentiality, or was independently developed without using the disclosed information."],
  ["Limited use and care", "Use confidential information only to evaluate the opportunity. Protect it with reasonable care. Obtain written permission before sharing it with others, except as allowed below. On reasonable request, return or delete the materials, subject to retention required by law. No intellectual property is transferred. Neither party is obligated to continue discussions or enter an engagement."],
  ["Duration", "These obligations apply for two years from signature. Information qualifying as a trade secret remains protected while it qualifies under applicable law."],
  ["Protected communications", "Nothing in this agreement prevents reporting possible violations, communicating with or cooperating with a government agency, seeking legal advice, testifying, making legally compelled disclosures, discussing wages or working conditions where protected, or exercising other rights protected by law. No prior permission or notice is required for a legally protected communication."],
  ["Federal trade secret immunity", "Under 18 U.S.C. § 1833(b), an individual is immune from federal and state trade secret liability for a confidential disclosure to a federal, state, or local government official, directly or indirectly, or to an attorney, solely to report or investigate a suspected legal violation. Immunity also applies to a disclosure made in a sealed filing in a lawsuit or other proceeding. In an anti-retaliation lawsuit, an individual may disclose the trade secret to their attorney and use it in the proceeding if any filing containing it is sealed and it is otherwise disclosed only by court order."],
  ["Electronic signature", "The applicant may review this agreement before signing and receive a copy. By checking the consent box and entering their legal name, the applicant intends to sign this version electronically. Contact Alpha Systems if you need an alternative way to review or sign."],
] as const

export const candidateFields = {
  legalName: ["Full legal name", 120],
  preferredName: ["Preferred name", 120],
  email: ["Email", 254],
  phone: ["Phone", 36],
  address: ["Street address", 150],
  city: ["City", 90],
  region: ["State, province, or region", 90],
  postal: ["Postal code", 30],
  country: ["Country", 90],
  role: ["Role or discipline", 120],
  workType: ["Engagement preference", 60],
  availability: ["Availability or notice period", 100],
  website: ["Portfolio website", 250],
  github: ["GitHub URL", 250],
  linkedin: ["LinkedIn URL", 250],
  skills: ["Technical strengths", 1500],
  project: ["Project example and your contribution", 2000],
  interest: ["Why this role?", 1500],
} as const

export type CandidateKey = keyof typeof candidateFields
export type Candidate = Record<CandidateKey, string>
export const requiredCandidateFields = ["legalName", "email", "phone", "city", "region", "country", "role", "skills", "project"] as const
export const workFields = { organization: "Employer or organization", title: "Role", start: "Start month", end: "End month or ongoing", details: "Responsibilities and achievements" } as const
export const educationFields = { school: "School or training provider", qualification: "Degree, certificate, or program", focus: "Field of study" } as const
export type Work = Record<keyof typeof workFields, string>
export type Education = Record<keyof typeof educationFields, string>
export const maxEntries = 8
export const maxUploadBytes = 1024 * 1024
export const sensitiveNotice = "Leave out Social Security numbers, government ID, birth dates, passwords, and confidential third-party material."
