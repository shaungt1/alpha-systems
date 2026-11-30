export const inquiryAreas = [
  "AI strategy or design audit", "AI products and platforms", "Agents or knowledge systems",
  "Automation and integration", "Infrastructure, edge, or hardware", "Governance or model evaluation",
  "Federal teaming or technical R&D", "Other",
] as const

export const inquirySources = ["Search", "Referral", "Event", "LinkedIn", "Other"] as const

export function inquiryDetails({ company, role, area, source }: { company: string; role: string; area: string; source: string }) {
  return [
    company && `Organization: ${company}`, role && `Role: ${role}`,
    area && `Project area: ${area}`, source && `Referral source: ${source}`,
  ].filter(Boolean)
}
