export const brand = {
  name: "Alpha Systems",
  description: "Alpha Systems is an AI engineering consultancy and forward-deployed research and development firm that architects, builds, and deploys enterprise platforms, applied intelligence solutions, and edge IoT systems from conception to scale.",
  tagline: "Applied AI, Software & Hardware Engineering · Architecture · Intelligence · Research · Edge IoT",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://alphasystems.io",
}

export const company = {
  name: "Alpha Systems",
  tagline: "AI and Advanced Engineering",
  legal: "Pritchard Company, LLC",
  phone: "(941) 529-6467",
  phoneHref: "tel:+19415296467",
  textHref: "sms:+19415296467",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://alphasystems.io",
  meetingUrl: process.env.NEXT_PUBLIC_MEETING_URL || "https://meet.jit.si/AlphaSystems-Briefing-Room",
}

const defaultBookingUrl = "https://calendar.app.google/GsJwYi4ek4fZET5x6"

function bookingUrl(value: string | undefined) {
  const configured = value?.trim()
  if (configured) {
    try {
      const { protocol } = new URL(configured)
      if (protocol === "https:" || protocol === "http:") return configured
    } catch {
      // Use the booking calendar when the configured value is not a URL.
    }
  }
  return defaultBookingUrl
}

export const contact = {
  general: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@alphasystems.io",
  briefings: process.env.NEXT_PUBLIC_BRIEFINGS_EMAIL || "briefings@alphasystems.io",
  careers: process.env.NEXT_PUBLIC_CAREERS_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@alphasystems.io",
  nda: process.env.NEXT_PUBLIC_NDA_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@alphasystems.io",
  booking: bookingUrl(process.env.NEXT_PUBLIC_BOOKING_URL),
}

export const navigation = [
  ["Services", "/services"], ["Capabilities", "/capabilities"], ["Solutions", "/solutions"], ["Industries", "/industries"], ["About", "/about"], ["Contact", "/contact"],
] as const

export const footerGroups = [
  ["Engineering", [["Services", "/services"], ["Capabilities", "/capabilities"], ["Solutions", "/solutions"], ["Concepts", "/concepts"], ["Research & Innovation", "/research"], ["Case Studies", "/case-studies"]]],
  ["Company", [["Mission & About", "/about"], ["Team", "/team"], ["Industries", "/industries"], ["Pritchard Company", "/pritchard-company"], ["Careers", "/careers"], ["Job Application", "/job-application"]]],
  ["Connect", [["α1 Project Builder", "/project-builder"], ["Contact", "/contact"], ["Client Project Access", "/client-access"], ["Confidentiality & NDA", "/nda"]]],
] as const

export const utilityLinks = [["Privacy", "/privacy"], ["Terms", "/terms"], ["Accessibility", "/accessibility"]] as const

export const services = [
  { id: "advisory", category: "Strategy & Risk", title: "Strategy & Advisory", description: "Choose the right AI investment before committing to a build. We audit current workflows, product design, and systems architecture with the people who own them.", items: ["AI strategy and consulting", "Design audits and user research", "AI systems architecture"], deliverable: "A prioritized roadmap and measurable criteria for a pilot.", purpose: "opportunities",
    steps: [["Audit", "Document the workflow, decisions, and existing constraints."], ["Prioritize", "Compare value, effort, and operational risk."], ["Plan", "Choose a pilot and define what would justify expanding it."]] },
  { id: "software", category: "Products & Integration", title: "AI Products & Platforms", description: "Design and build the software teams use across web, mobile, and desktop. Connect a shared design system to the APIs, data, and models behind each experience.", items: ["Cross-platform product engineering", "UX and design systems", "Release and maintenance planning"], deliverable: "A working application with an operable release and testing plan.", purpose: "new-product",
    steps: [["Design", "Map how people move through the workflow on each surface."], ["Build", "Create the interfaces, services, and shared components."], ["Release", "Test the critical tasks and document how the product is operated."]] },
  { id: "growth", category: "Strategy & Risk", title: "Commercialization & Growth", description: "Carry a promising prototype into a real pilot. Tie product decisions to adoption, customer feedback, and what the team can support after launch.", items: ["Prototype and pilot validation", "Launch readiness", "Product telemetry"], deliverable: "A launch plan informed by pilot feedback and usage.", purpose: "new-product",
    steps: [["Validate", "Confirm who needs the product and which problem it solves."], ["Pilot", "Test with a limited user group and record adoption barriers."], ["Handoff", "Agree on support, ownership, and the next release."]] },
  { id: "agents", category: "AI & Models", title: "Agents & Applied AI", description: "Build agents that can reason over context and use approved tools. For workflows with explicit rules or structured relationships, evaluate neurosymbolic AI alongside model-only approaches.", items: ["Tool-using agents and copilots", "Neurosymbolic AI", "Evaluation and human review"], deliverable: "A governed agent workflow with tested handoff and review points.", purpose: "ai-integration",
    steps: [["Context", "Give the agent task-specific data and allowed tools."], ["Reason", "Evaluate model behavior alongside rules and structured knowledge."], ["Review", "Route sensitive actions and uncertain outputs to a person."]] },
  { id: "knowledge", category: "AI & Models", title: "Knowledge Systems", description: "Make internal knowledge searchable and usable with retrieval systems that respect permissions, surface sources, and let people verify an answer.", items: ["Retrieval-augmented generation", "Hybrid search and knowledge graphs", "Permission-aware sources"], deliverable: "A grounded knowledge interface with retrieval and citation evaluations.", purpose: "ai-integration",
    steps: [["Index", "Collect approved sources and preserve their access rules."], ["Retrieve", "Use the query to select relevant evidence."], ["Verify", "Surface source references and flag unanswered questions."]] },
  { id: "integration", category: "Products & Integration", title: "Automation & Integration", description: "Connect legacy applications, new platforms, and business processes using clear API boundaries, reliable data flows, and well-defined exception paths.", items: ["Enterprise APIs and integration", "Workflow orchestration", "Legacy modernization"], deliverable: "A connected workflow with documented contracts and failure handling.", purpose: "modernize",
    steps: [["Map", "Identify systems of record and workflow ownership."], ["Connect", "Define API contracts, events, and retries."], ["Observe", "Measure failures and hand exceptions back to operators."]] },
  { id: "edge", category: "Infrastructure & Edge", title: "AI Infrastructure & Edge Engineering", description: "Evaluate where inference should run, from cloud and private compute to embedded and edge IoT systems. Compare chip microarchitecture and accelerator choices against power, latency, memory, and the device environment.", items: ["Inference architecture and MLOps", "GPU and NPU trade studies", "Computer vision, embedded IoT, and rapid hardware prototyping"], deliverable: "An infrastructure benchmark or hardware-software proof of concept with a deployment plan.", purpose: "hardware",
    steps: [["Profile", "Measure the workload and set latency and power budgets."], ["Prototype", "Test inference on candidate hardware under realistic conditions."], ["Deploy", "Plan fleet updates, telemetry, and the data boundary."]] },
  { id: "governance", category: "Strategy & Risk", title: "Governance & Risk", description: "Translate policy into engineering controls people can inspect. Define accessible data, permission boundaries, evaluation gates, and what happens when a system is uncertain.", items: ["AI risk assessments", "Permissions, auditability, and oversight", "Evaluation gates and ownership"], deliverable: "A control map and review process tied to the workflow.", purpose: "consulting",
    steps: [["Assess", "Identify affected users, data, and consequential actions."], ["Control", "Define approvals, guardrails, and logging."], ["Monitor", "Review exceptions and revisit controls as the system changes."]] },
  { id: "fine-tuning", category: "AI & Models", title: "LLM Fine-Tuning", description: "Adapt a model for repeatable tasks when the evaluation shows a case for it. Compare prompt and retrieval baselines against fine-tuned options on held-out examples and deployment cost.", items: ["Training data and evaluation sets", "Parameter-efficient adaptation", "Regression testing and inference trade-offs"], deliverable: "A comparison showing where fine-tuning improves the task and what it takes to operate.", purpose: "research",
    steps: [["Baseline", "Test the strongest practical prompt and retrieval approach."], ["Adapt", "Train on approved examples with a separate evaluation set."], ["Compare", "Measure quality, regressions, latency, and cost before deploying."]] },
] as const

export const engagements = [
  ["Diagnostic & Architecture Sprint", "Identify gaps, compare options, and leave with a prioritised architecture and roadmap."],
  ["Turnkey Product Development", "Build and release a product with Alpha Systems owning the engineering lifecycle."],
  ["Forward-Deployed Engineering", "Embed senior engineering expertise alongside your team to move critical work forward."],
  ["Talent Placement & Managed Delivery", "Bring in vetted specialists with the level of delivery oversight you need."],
  ["Co-Development & Venture Partnerships", "Develop a new product in partnership and plan its path to market."],
  ["Engineering Retainers", "Maintain, monitor, and evolve production systems as needs change."],
] as const
