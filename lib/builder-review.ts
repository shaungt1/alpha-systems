import workflows from "./builder-workflows.json"
import type { Architecture } from "./builder-architecture"

export type WorkflowPhase = { title: string; icon: string; description: string; activities: string[] }
type PurposeId = keyof typeof workflows

const discoveryLeads: Record<PurposeId, Record<string, string>> = {
  "ai-integration": {
    target: "These are the places where people or systems would use AI. They help us identify the existing interfaces, data, and permissions the integration needs to work with.",
    capability: "These choices describe what AI should help people accomplish. They guide what we prototype, what outputs we test, and where human review may be needed.",
  },
  "new-product": {
    target: "This section identifies the kind of product you want to deliver and where people will use it. That shapes the interface, supporting services, and how it will be released.",
    capability: "These are the functions the product should support. We’ll use them to work out what needs to be available in a first release and what can follow.",
  },
  modernize: {
    target: "This section identifies the parts of your system in scope for repair or improvement. It helps us determine what to inspect and which existing workflows need to keep working.",
    capability: "These choices describe what you want to change. They help us set a baseline, plan the changes, and check that the upgrade delivers the intended improvement.",
  },
  automation: {
    target: "These are the tasks or processes you want to automate. They give us a starting point for identifying triggers, handoffs, and exceptions.",
    capability: "These choices explain what the automation needs to achieve. They help us decide which rules, approvals, and measures of success to use.",
  },
  intelligence: {
    target: "These choices identify the records and systems that might supply data for analysis. We’ll use them to assess access, quality, and how often the information needs to be updated.",
    capability: "This section describes the decisions, reports, or insights you want the data to support. It guides the metrics and outputs we’d develop and validate.",
  },
  hardware: {
    target: "This section describes the device or system you want to prototype. Its intended use helps us plan the electronics, firmware, and conditions we’ll need to test.",
    capability: "These choices describe what the prototype needs to do in its intended environment. They help us set requirements for things like sensing, connectivity, and power.",
  },
  research: {
    engagement: "This section identifies the type of investigation you need. It helps us choose the evidence, methods, and review process appropriate for the work.",
    target: "These choices identify what the engagement should examine. They help us set boundaries on the investigation and agree on which questions to answer.",
    deliverable: "These are the outputs you want to receive. Knowing how you’ll use the findings helps us decide what evidence, detail, and recommendations to include.",
  },
  consulting: {
    target: "These choices identify where you need specialist support. They help us understand which decisions, challenges, or responsibilities the engagement should address.",
    engagement: "This section describes how you’d like us to work with your team. It helps establish who owns the work, who reviews decisions, and how we’ll hand things over.",
  },
  opportunities: {
    target: "These are the business areas where you want to look for useful applications of AI. They help us identify which teams and workflows to examine first.",
    capability: "These choices describe the improvements you want to see. They help us compare candidate use cases and define how to measure a pilot’s results.",
  },
}

const commonLeads: Record<string, string> = {
  planning: "Timing and investment preferences help us plan the scope and sequence of work. We’ll confirm dates and costs with you once we understand the requirements and dependencies.",
  resources: "This section records the materials, systems, and expertise you already have. We’ll use it to see what can support the work and what we still need to gather.",
  constraints: "These are the requirements and boundaries the solution needs to respect. We’ll confirm how they affect design, testing, and rollout before work begins.",
}

function isPurpose(id: string): id is PurposeId {
  return Object.hasOwn(workflows, id)
}

export function deliveryWorkflow(purpose: string): WorkflowPhase[] {
  return isPurpose(purpose) ? workflows[purpose] : []
}

export function briefSections(architecture: Architecture) {
  const { purpose, context, sections } = architecture
  const leads = isPurpose(purpose.id) ? discoveryLeads[purpose.id] : {}
  return [
    {
      id: "overview",
      title: "Project overview",
      icon: purpose.icon,
      lead: "This section puts your project in context. It records the direction you chose, the industry it serves, and any design idea you shared so we can start the engineering conversation with the same picture in mind.",
      entities: [purpose, ...context],
    },
    ...sections.map((section) => ({
      ...section,
      lead: commonLeads[section.id] || leads[section.id] || "These selections help us define what to investigate and confirm during engineering discovery.",
    })),
  ]
}
