import { definitions } from "./builder-definitions"
import { discoveryComponents } from "./builder-discovery-components"
import { discovery, type Branch, type Intake, type Item } from "./project-builder"

export type Component = { label: string; icon: string }
export type Entity = Component & {
  id: string
  definition: string
  components: Component[]
  relationship: string
  kind: "selection" | "preference" | "context"
}
export type ArchitectureSection = { id: string; title: string; icon: string; entities: Entity[] }
export type Architecture = { purpose: Entity; context: Entity[]; sections: ArchitectureSection[] }

const frontend = { label: "User interface", icon: "PanelsTopLeft" }
const backend = { label: "Application services", icon: "Server" }
const database = { label: "Data storage", icon: "Database" }
const integration = { label: "Integration interface", icon: "Plug" }
const identity = { label: "Identity and permissions", icon: "LockKeyhole" }
const evaluation = { label: "Evaluation and validation", icon: "ClipboardCheck" }
const model = { label: "Machine learning model", icon: "BrainCircuit" }
const review = { label: "Human review", icon: "UserRound" }
const telemetry = { label: "Telemetry and monitoring", icon: "Activity" }
const registry: Record<string, Component[]> = {
  "web-application": [frontend, backend, database, { label: "Hosting", icon: "Cloud" }],
  "website-or-web-application": [frontend, { ...backend, label: "Application backend" }, integration, database],
  "mobile-application": [{ label: "Mobile interface", icon: "Smartphone" }, { label: "On-device storage", icon: "Database" }, { label: "Sync and mobile APIs", icon: "Cloud" }],
  "business-operations": [{ label: "Team workflows", icon: "Workflow" }, { label: "Operational records", icon: "Database" }, { label: "Approvals and handoffs", icon: "UsersRound" }],
  "desktop-application": [{ label: "Desktop interface", icon: "Monitor" }, { label: "Local processing", icon: "Cpu" }],
  "ai-powered-product": [frontend, model, evaluation],
  "artificial-intelligence": [model, { label: "Model serving", icon: "Server" }, evaluation],
  "user-accounts-and-profiles": [identity, database],
  "communication-and-collaboration": [{ label: "Messaging", icon: "MessagesSquare" }, { label: "Notifications", icon: "Bell" }, identity],
  "administrative-tasks": [{ label: "Documents", icon: "Files" }, { label: "Spreadsheets", icon: "Calculator" }, { label: "Scheduling", icon: "CalendarDays" }],
  "customer-service": [{ label: "Support channels", icon: "Headset" }, { label: "Message routing", icon: "MessagesSquare" }, { label: "Escalation", icon: "Workflow" }],
  "sales-and-marketing": [{ label: "Lead records", icon: "Users" }, { label: "Campaigns", icon: "Megaphone" }, { label: "Campaign analytics", icon: "ChartNoAxesCombined" }],
  "search-and-retrieve-knowledge": [database, { label: "Search index", icon: "Search" }, identity],
  "generate-content-and-responses": [model, { label: "Content templates", icon: "FileText" }, review],
  "on-device-ai": [model, { label: "Edge processor", icon: "Cpu" }, evaluation],
  "data-privacy": [identity, { label: "Data retention", icon: "Database" }],
  "privacy-and-data-residency": [identity, { label: "Hosting region", icon: "Cloud" }],
  accessibility: [{ label: "Accessible interface", icon: "PanelsTopLeft" }, { label: "Assistive technology testing", icon: "ClipboardCheck" }],
  "local-or-offline-operation": [{ label: "Local processing", icon: "Cpu" }, { label: "Local data storage", icon: "Database" }],
  "offline-operation": [{ label: "Local data storage", icon: "Database" }, { label: "Synchronization", icon: "Cloud" }],
  prototype: [{ label: "Prototype validation", icon: "ClipboardCheck" }, { label: "Test cases", icon: "ListChecks" }],
  "human-approval": [review, { label: "Approval workflow", icon: "Workflow" }],
}
const iconComponents: Record<string, Component[]> = {
  Globe: [frontend, integration], Network: [integration], Plug: [integration],
  Database: [database, { label: "Data validation", icon: "CheckCheck" }],
  BrainCircuit: [model, evaluation], Sparkles: [model, evaluation],
  Camera: [{ label: "Capture pipeline", icon: "Camera" }, { label: "Signal processing", icon: "Cpu" }],
  CircuitBoard: [{ label: "Electronics", icon: "CircuitBoard" }, { label: "Firmware", icon: "Code2" }],
  Cpu: [{ label: "Processing", icon: "Cpu" }, evaluation],
  Workflow: [{ label: "Process orchestration", icon: "Workflow" }, review],
  ChartNoAxesCombined: [{ label: "Metrics and aggregation", icon: "ChartNoAxesCombined" }, database],
  LayoutDashboard: [frontend, { label: "Metric definitions", icon: "ListChecks" }],
  ShieldCheck: [identity, evaluation], Activity: [telemetry], Gauge: [telemetry, evaluation],
  LockKeyhole: [identity], ClipboardCheck: [evaluation], UsersRound: [review],
  Files: [{ label: "Document repository", icon: "Files" }],
  FileText: [{ label: "Requirements and documentation", icon: "FileText" }],
  Building2: [{ label: "Operational systems", icon: "Building2" }, integration],
  Calculator: [{ label: "Financial records", icon: "Calculator" }, evaluation],
  Megaphone: [{ label: "Campaign records", icon: "Megaphone" }, { label: "Engagement metrics", icon: "Activity" }],
  Search: [{ label: "Search and discovery", icon: "Search" }, evaluation],
  Code2: [backend, integration], Cloud: [{ label: "Hosting environment", icon: "Cloud" }, identity],
  RadioTower: [{ label: "Communication link", icon: "RadioTower" }, telemetry],
  Headset: [{ label: "Support workflow", icon: "Workflow" }, review],
}

export function describeChoice(item: Item, section: string): Entity {
  const key = item.id.split(".").at(-1) ?? item.id
  const icon = item.icon || "Layers"
  const preference = ["other", "unsure", "private", "na", "none", "budget-7", "budget-8"].includes(key)
  const relationship = preference ? "Records preference" : section === "resources" ? "Supports delivery" : section === "constraints" ? "Constrains design" : "Informs design"
  const definition = definitions[key] ?? (section === "investment"
    ? "The customer's anticipated investment preference in USD, subject to engineering discovery and scoping."
    : "Project context supplied by the customer for engineering discovery.")
  return {
    id: item.id, label: item.label, icon, definition,
    components: preference || section === "investment" || section === "timeline" ? [] : registry[key] ?? discoveryComponents[key] ?? (
      section === "constraints" ? [evaluation] : iconComponents[icon] ?? [evaluation]
    ),
    relationship,
    kind: preference ? "preference" : "selection",
  }
}

export const preferenceOptions = discovery.fallbacks
export const noResources = { id: "none", label: "None Yet", icon: "MinusCircle" }
export const noConstraints = { id: "none", label: "None Known", icon: "MinusCircle" }
export const investmentPreferences = [
  { id: "budget-7", label: "Budget Not Yet Established", icon: "CircleHelp" },
  { id: "budget-8", label: "Prefer to Discuss Privately", icon: "LockKeyhole" },
]
export const investmentRanges = discovery.parameters.investment.slice(0, 7).map((item) => ({ ...item, icon: "Coins" }))
export const startWindows = discovery.parameters.timeline.map((label) => ({ id: label, label, icon: "CalendarDays" }))

const industryDetails: Record<string, [string, string]> = {
  "technology-and-software": ["Code2", "Software and technology products commonly involve digital delivery, interoperability and ongoing support."],
  "healthcare-and-life-sciences": ["Activity", "Health and life sciences work may involve clinical workflows, research data or sensitive records."],
  "banking-and-finance": ["Coins", "Financial services involve transactions, financial information or decisions that may require review and traceability."],
  insurance: ["ShieldCheck", "Insurance workflows can involve policies, underwriting, claims and reviews of risk."],
  "government-and-public-sector": ["Building2", "Public-sector systems support services, programs or operations for public institutions and their constituents."],
  "defense-and-aerospace": ["RadioTower", "Projects in this sector may have stringent engineering assurance, reliability and operational constraints."],
  "manufacturing-and-industrial": ["CircuitBoard", "Industrial systems often coordinate equipment, quality checks, production workflows and operational data."],
  "transportation-and-logistics": ["MapPin", "Transportation and logistics systems coordinate movement, scheduling, tracking and delivery."],
  "retail-and-e-commerce": ["CreditCard", "Commerce systems support product discovery, ordering, fulfillment and customer service."],
  education: ["BookOpen", "Education systems support learning, instruction, assessment or institutional operations."],
  "construction-and-engineering": ["PencilRuler", "Construction and engineering projects can involve planning, design documentation and field coordination."],
  "real-estate": ["Building2", "Real-estate workflows may involve listings, property records, transactions or building operations."],
  "energy-and-utilities": ["Zap", "Utility and energy systems may support infrastructure monitoring, operations and service reliability."],
  "agriculture-and-mining": ["Layers", "Field and extraction operations may depend on sensor data, equipment coordination and remote environments."],
  telecommunications: ["RadioTower", "Telecommunications systems support network services, operational monitoring and customer connectivity."],
  "media-and-entertainment": ["Video", "Media and entertainment systems commonly manage content production, distribution or audience experiences."],
  "marketing-and-advertising": ["Megaphone", "Marketing systems organize campaigns, audience engagement and measurement."],
  "professional-services": ["BriefcaseBusiness", "Professional services often involve client collaboration, delivery workflows and sharing of specialized knowledge."],
  "hospitality-and-tourism": ["Globe", "Hospitality and tourism services often support reservations, guest communications and service operations."],
  "legal-services": ["FileText", "Legal workflows may involve document review, case information and confidential communication."],
  "nonprofit-and-associations": ["UsersRound", "These organizations often coordinate programs, memberships, donors or volunteers."],
  "consumer-products": ["Package", "Consumer-product projects may involve product design, distribution, customer usage and support."],
  "personal-project": ["Lightbulb", "An individual initiative shaped by the owner's goals and available resources."],
  "multiple-industries": ["Layers", "The project spans several sectors and may need to account for different operating contexts."],
  "not-industry-specific": ["Globe", "The project is intended for general use across industry contexts."],
  other: ["Pencil", "The customer supplied an industry outside the listed categories."],
}

export function describeIndustry(item: Item) {
  const [icon, definition] = industryDetails[item.id] ?? ["Building2", "Industry context supplied by the customer."]
  return { ...item, icon, definition }
}

function selectedEntities(items: Item[], selected: string[], section: string, custom?: string) {
  return [...items, ...preferenceOptions]
    .filter((item) => selected.includes(item.id))
    .map((item) => {
      const entity = describeChoice(item, section)
      return { ...entity, id: `${section}/${entity.id}`, label: item.id === "other" && custom?.trim() ? custom : entity.label }
    })
}

function context(id: string, label: string, icon: string, definition: string): Entity {
  return { id, label, icon, definition, kind: "context", components: [], relationship: "Provides context" }
}

export function composeArchitecture(branch: Branch, intake: Intake): Architecture {
  const params = intake.parameters
  const industryOption = discovery.industries.find((item) => item.id === intake.industry)
  const industry = industryOption && describeIndustry(industryOption)
  const industryLabel = industry?.id === "other" ? intake.customIndustry : industry?.label
  const timing = [
    ["Preferred start date", params.startDate ?? ""],
    ["Desired duration", params.duration ? durationLabel(params.duration) : ""],
    ["Target completion", params.deadline],
  ].flatMap(([label, value]) => value
    ? [context(label, `${label}: ${value}`, "CalendarDays", "Scheduling preference to evaluate during engineering discovery.")]
    : [])
  const budget = investmentRanges.find((item) => item.id === params.investment)
  const preferences = [...(params.investmentPreferences ?? []), params.investment]
  const discoverySections = branch.groups.map((group): ArchitectureSection => ({
    id: group.id, title: group.question,
    icon: group.id === "target" ? branch.icon : group.id === "deliverable" ? "FileText" : "Workflow",
    entities: selectedEntities(group.options, intake.choices[group.id] ?? [], group.id, intake.choices[`${group.id}:custom`]?.[0]),
  }))
  return {
    purpose: context(branch.id, branch.label, branch.icon, branch.description),
    context: [
      ...(industry && industryLabel?.trim() ? [context("industry", industryLabel, industry.icon, industry.definition)] : []),
      ...(intake.notes.trim() ? [context("idea", "Your design idea", "Lightbulb", intake.notes)] : []),
    ],
    sections: [
      ...discoverySections,
      { id: "planning", title: "Timeline and Investment", icon: "CalendarDays", entities: [
        ...timing,
        ...(params.timeline ? [{
          ...describeChoice({ id: params.timeline, label: params.timeline, icon: "CalendarDays" }, "timeline"),
          label: `Preferred start window: ${params.timeline}`,
        }] : []),
        ...(budget ? [describeChoice(budget, "investment")] : []),
        ...investmentPreferences.filter((item) => preferences.includes(item.id)).map((item) => ({
          ...describeChoice(item, "investment"),
          definition: item.id === "budget-7" ? "The customer has not established an investment range." : "The customer prefers to discuss investment directly with Alpha Systems.",
        })),
      ] },
      { id: "resources", title: "Available resources", icon: "Boxes", entities: selectedEntities([...branch.resources, noResources], params.resources, "resources", intake.choices["resources:custom"]?.[0]) },
      { id: "constraints", title: "Special requirements", icon: "ShieldCheck", entities: selectedEntities([...branch.constraints, noConstraints], params.constraints, "constraints", intake.choices["constraints:custom"]?.[0]) },
    ],
  }
}

export function durationLabel(months: number) {
  return `${months} ${months === 1 ? "month" : "months"}`
}

function addMonths(date: string, months: number) {
  const [year, month, day] = date.split("-").map(Number)
  const end = new Date(Date.UTC(year, month - 1 + months, 1))
  const lastDay = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate()
  end.setUTCDate(Math.min(day, lastDay))
  return end.toISOString().slice(0, 10)
}

const startRanges: Record<string, [number, number]> = {
  "Within 1 Month": [0, 1], "1–3 Months": [1, 3], "3–6 Months": [3, 6], "6–12 Months": [6, 12],
}

export function planningError(params: Intake["parameters"], today: string) {
  if (params.startDate && params.startDate < today) return "Choose today or a future start date."
  const window = startRanges[params.timeline]
  if (params.startDate && window && (params.startDate < addMonths(today, window[0]) || params.startDate > addMonths(today, window[1]))) {
    return "Your specific start date falls outside your preferred start window."
  }
  if (!params.deadline) return ""
  if (params.deadline < today) return "Choose today or a future completion date."
  const start = params.startDate || addMonths(today, window?.[0] ?? 0)
  if (params.deadline < addMonths(start, params.duration ?? 0)) return "Your completion date is earlier than your start or leaves less time than your desired duration."
  return ""
}
