// Shared by the contact form (client) and /api/contact (server).

export type ExtraField = { name: string; label: string; type?: "text" | "url" | "select"; options?: string[]; max?: number }
export type InquiryType = { id: string; label: string; emoji: string; extra: ExtraField[] }

export const budgetRanges = ["Under $10k", "$10k–$25k", "$25k–$50k", "$50k–$100k", "$100k+", "Not sure yet"]
export const timelines = ["As soon as possible", "Within 1 month", "1–3 months", "3–6 months", "6+ months", "Just exploring"]

export const inquiryTypes: InquiryType[] = [
  { id: "general", label: "General question", emoji: "📬", extra: [] },
  {
    id: "project", label: "Start a project", emoji: "🚀", extra: [
      { name: "budget", label: "Budget range", type: "select", options: budgetRanges },
      { name: "timeline", label: "Timeline", type: "select", options: timelines },
    ],
  },
  {
    id: "consultation", label: "Consultation / briefing", emoji: "📅", extra: [
      { name: "availability", label: "Preferred days & times", max: 160 },
      { name: "timezone", label: "Time zone", max: 60 },
    ],
  },
  { id: "examples", label: "Engineering examples", emoji: "🧪", extra: [{ name: "industry", label: "Industry or use case", max: 120 }] },
  { id: "client-access", label: "Client access help", emoji: "🔑", extra: [{ name: "projectName", label: "Project name", max: 120 }] },
  { id: "partnership", label: "Partnership", emoji: "🤝", extra: [{ name: "organizationUrl", label: "Organization website", type: "url", max: 250 }] },
  { id: "careers", label: "Careers question", emoji: "💼", extra: [] },
]

export const inquiryById = (id: string) => inquiryTypes.find((type) => type.id === id)

export const contactLimits = { name: 100, email: 254, phone: 36, company: 120, subject: 120, message: 3000 }
