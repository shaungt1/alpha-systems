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
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://alphasystems.io",
  meetingUrl: process.env.NEXT_PUBLIC_MEETING_URL || "https://meet.jit.si/AlphaSystems-Briefing-Room",
}

export const contact = {
  general: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@alphasystems.io",
  briefings: process.env.NEXT_PUBLIC_BRIEFINGS_EMAIL || "briefings@alphasystems.io",
  careers: process.env.NEXT_PUBLIC_CAREERS_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@alphasystems.io",
  nda: process.env.NEXT_PUBLIC_NDA_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@alphasystems.io",
  booking: process.env.NEXT_PUBLIC_BOOKING_URL || "",
}

export const navigation = [
  ["Services", "/services"], ["Solutions", "/solutions"], ["Research", "/research"], ["About", "/about"], ["Contact", "/contact"],
] as const

export const footerGroups = [
  ["Engineering", [["Services", "/services"], ["Products & Solutions", "/solutions"], ["Research & Innovation", "/research"], ["Projects & Case Studies", "/projects"]]],
  ["Company", [["Mission & About", "/about"], ["Pritchard Company", "/pritchard-company"], ["Careers", "/careers"], ["Job Application", "/job-application"]]],
  ["Connect", [["α1 Project Builder", "/project-builder"], ["Contact", "/contact"], ["Client Project Access", "/client-access"], ["Confidentiality & NDA", "/nda"]]],
] as const

export const utilityLinks = [["Privacy", "/privacy"], ["Terms", "/terms"], ["Accessibility", "/accessibility"]] as const

export const services = [
  { id: "agents", category: "AI & Agents", title: "Agentic AI & Applied Intelligence", description: "Put AI to work inside the systems your team already uses. Give agents the right context, explicit permissions, and human approval for consequential actions.", items: ["Agentic AI systems", "Generative AI development", "Applied AI & machine learning", "AI governance & security"], deliverable: "A governed workflow or copilot with an evaluation plan and clear handoffs.", purpose: "ai-integration" },
  { id: "advisory", category: "Advisory", title: "AI Strategy & Technical Advisory", description: "Find where AI creates real leverage, map dependencies, and decide what to build before you commit engineering resources.", items: ["AI consulting & strategy", "Technical advisory & fractional CTO", "AI training & education"], deliverable: "A prioritized roadmap, architecture options, and a pilot plan.", purpose: "opportunities" },
  { id: "integration", category: "Software & APIs", title: "Systems Architecture & Integration", description: "Connect disconnected tools, data, and workflows across enterprise systems. Modernize the boundary between legacy software and new capabilities.", items: ["Systems architecture", "Enterprise systems integration", "Cloud infrastructure & DevOps"], deliverable: "Integration contracts, connected data flows, and a deployment plan.", purpose: "modernize" },
  { id: "software", category: "Software & APIs", title: "Full-Stack Product Engineering", description: "Take a product from concept to release across web, iOS, Android, and desktop. Put complex capabilities behind tools people can actually use.", items: ["Software engineering", "Web application development", "Mobile application development", "Desktop application development", "Maintenance & continuous development"], deliverable: "A working application with release, testing, and maintenance handoff.", purpose: "new-product" },
  { id: "edge", category: "Edge & R&D", title: "Edge AI, IoT & Hardware", description: "Build intelligence into physical devices. Prototype on-device vision, embedded systems, and cloud-connected telemetry for real operating conditions.", items: ["Edge AI & embedded systems", "IoT development", "Hardware engineering & integration", "Computer vision"], deliverable: "A tested hardware and software prototype with an integration plan.", purpose: "hardware" },
  { id: "research", category: "Edge & R&D", title: "Research & Prototyping", description: "Answer the hard questions early. Compare approaches, test assumptions, and turn experimental concepts into evidence your team can act on.", items: ["Rapid prototyping", "Research & development"], deliverable: "An evaluation report, proof of concept, or recommendation for the next build.", purpose: "research" },
  { id: "delivery", category: "Advisory", title: "Talent & Co-Development", description: "Add vetted engineering expertise, work alongside our team, or partner on a product from discovery through commercialization.", items: ["Technical talent placement", "Product development & co-development"], deliverable: "A tailored delivery plan, staffing model, or co-development proposal.", purpose: "consulting" },
] as const

export const engagements = [
  ["Diagnostic & Architecture Sprint", "Identify gaps, compare options, and leave with a prioritised architecture and roadmap."],
  ["Turnkey Product Development", "Build and release a product with Alpha Systems owning the engineering lifecycle."],
  ["Forward-Deployed Engineering", "Embed senior engineering expertise alongside your team to move critical work forward."],
  ["Talent Placement & Managed Delivery", "Bring in vetted specialists with the level of delivery oversight you need."],
  ["Co-Development & Venture Partnerships", "Develop a new product in partnership and plan its path to market."],
  ["Engineering Retainers", "Maintain, monitor, and evolve production systems as needs change."],
] as const
