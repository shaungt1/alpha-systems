export const pages = {
  services: ["AI engineering services for startups, businesses, and enterprises", "Choose the right engagement for your stage, from a first product prototype to enterprise AI integration and forward deployment."],
  capabilities: ["Applied AI and systems engineering capabilities", "Explore strategy, AI products, agents, knowledge systems, integration, AI infrastructure, governance, LLM fine-tuning, and edge engineering."],
  solutions: ["AI solutions for real workflows", "Explore operating patterns for enterprise knowledge, governed agents, workflow automation, private models, and edge computer vision."],
  research: ["Research & innovation", "Test ideas against real constraints before you build. We turn uncertainty into evidence, prototypes, and engineering decisions."],
  "case-studies": ["Case studies", "Ask Alpha Systems for engineering examples relevant to your industry, technical constraints, and project goals."],
  concepts: ["Product and engineering concepts", "Explore applied AI and engineering use cases, the technology behind them, and how a pilot could validate each one."],
  industries: ["AI and engineering by industry", "Explore technical services for education, government, startups, healthcare, energy, financial services, and private-sector teams."],
  about: ["About Alpha Systems", "Applied AI, software, hardware, and research brought together to engineer practical systems for real-world use."],
  team: ["Alpha Systems leadership & engineering", "A focused, cross-functional team aligning applied AI, technical strategy, front-end engineering, and software delivery around measurable outcomes."],
  careers: ["Careers", "Work on applied AI, full-stack software, enterprise systems, or embedded hardware with Alpha Systems."],
  "job-application": ["Job application", "Tell us what you build, review the applicant agreement, and submit your application."],
  contact: ["Talk with Alpha Systems", "Tell us what you want to build, improve, or investigate. Share the workflow and the result your team is looking for."],
  "pritchard-company": ["Pritchard Company", "Technology, construction and design, and investments. Veteran and family owned since 2015."],
  "client-access": ["Client project access", "Request assistance accessing your project documentation or deliverables."],
  nda: ["Confidentiality & NDA", "Request a non-disclosure agreement before sharing protected information or intellectual property."],
  privacy: ["Privacy", "How this website handles project drafts, application details, and contact information."],
  terms: ["Terms & conditions", "Information about using the website and the Alpha Systems Project Builder."],
  accessibility: ["Accessibility", "We aim to make the website and project planning experience usable across devices and input methods."],
  "edge-cases": ["Edge cases", "Ask for examples relevant to your operating environment, constraints, and engineering goals."],
} as const

export const solutions = [
  ["Knowledge assistants with traceable answers", "Give staff a way to search approved materials and see the sources behind each answer. Evaluate whether the assistant finds the right evidence before relying on answer quality alone.", "knowledge"],
  ["Governed AI in sensitive workflows", "Let an assistant prepare an answer or action for review. Give operators explicit checkpoints and a record of what changed.", "governance"],
  ["Connected enterprise operations", "Link records, tools, and approvals across existing systems. Define the owner of each record and a route for exceptions before automating handoffs.", "integration"],
  ["Edge computer vision and device telemetry", "Run inference near the camera or sensor, then send relevant observations to operators. Test latency, signal quality, and offline behavior on candidate hardware.", "edge"],
  ["Private model deployment", "Run assistants or models within a controlled deployment boundary. Compare retrieval, fine-tuning, and local inference against the task, data, and support constraints.", "fine-tuning"],
  ["Cross-platform product delivery", "Give web, desktop, and mobile users interfaces suited to their environment while sharing an API boundary and design system.", "software"],
] as const

export const audiences = [
  ["Startups", "Build the first product that tests your thesis.", "Agree on the customer problem, prototype the highest-risk interaction, and use real feedback to plan a pilot and the first release.", "software"],
  ["Businesses", "Make the work your team already does easier.", "Trace a workflow through its handoffs and systems. Connect the right data, make exceptions reviewable, and train the people who will operate it.", "integration"],
  ["Enterprises", "Move a bounded pilot into a governed operation.", "Align product, data, security, and operations around clear success criteria. Use forward deployment to test in context, then prepare the interfaces, evaluation, and ownership for scale.", "governance"],
] as const

export const industries = [
  ["Education", "Give educators and operators tools for accessible learning workflows, internal knowledge, and institutional data.", "knowledge"],
  ["Government & defense administration", "Support records, training, logistics, technical research, and workflow modernization. Scope information boundaries and human oversight early.", "governance"],
  ["Startups", "Move from product discovery to a usable web, mobile, desktop, or connected-device prototype with testable assumptions.", "software"],
  ["Healthcare", "Reduce administrative handoffs and organize documentation for professional review. Map data access and review controls before deployment.", "governance"],
  ["Private-sector operations", "Connect disconnected software and make recurring tasks measurable with integrations, internal tools, and workflow automation.", "integration"],
  ["Energy", "Explore field-data pipelines, sensor telemetry, and remote operations interfaces designed around connectivity and uptime constraints.", "edge"],
  ["Financial services", "Build internal research and document workflows with traceable outputs, permissions, and a route to human review.", "governance"],
  ["Professional services", "Help distributed teams reuse expertise, organize documents, and deliver work with clearer handoffs.", "knowledge"],
] as const
