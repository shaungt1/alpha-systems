export const pages = {
  services: ["AI engineering services for startups, businesses, and enterprises", "Choose the right engagement for your stage, from a first product prototype to enterprise AI integration and forward deployment."],
  capabilities: ["Applied AI and systems engineering capabilities", "Explore strategy, AI products, agents, knowledge systems, integration, AI infrastructure, governance, LLM fine-tuning, and edge engineering."],
  solutions: ["AI solutions for real workflows", "Explore operating patterns for enterprise knowledge, governed agents, workflow automation, private models, and edge computer vision."],
  research: ["Research & innovation", "Test ideas against real constraints before you build. We turn uncertainty into evidence, prototypes, and engineering decisions."],
  "case-studies": ["Case studies", "Ask Alpha Systems for engineering examples relevant to your industry, technical constraints, and project goals."],
  concepts: ["Product and engineering concepts", "Explore the problems and technical questions behind Alpha Systems’ software, applied AI, and connected-hardware concepts."],
  industries: ["AI and engineering by industry", "Explore technical services for education, government, startups, healthcare, energy, financial services, and private-sector teams."],
  about: ["Our mission", "Help organizations make better use of the knowledge, systems, and people they already have."],
  team: ["Meet the Alpha Systems team", "Meet the people behind Alpha Systems’ engineering and product design work."],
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

export const platforms = [
  ["Syncrio", "Knowledge & workflow", "A workspace concept for finding internal information and turning it into coordinated work.", "Explore permission-aware search, source references, and lightweight task handoffs."],
  ["C.H.I.P.", "Private assistants", "A voice-first workspace for people who want help without sending every interaction to a remote service.", "Explore local speech processing, tool permissions, and explicit approval for actions."],
  ["NeuroFlo", "Healthcare workflows", "A concept for organizing clinical documentation and coding work for staff review.", "Explore traceability between source notes, suggested codes, and the human review queue."],
  ["Melo", "Learning & music", "An interactive piano and composition concept that connects practice, notation, and audio.", "Explore transcription and feedback that stay in step with the player."],
  ["CreatorFlow", "Creative production", "A concept for organizing scripts, storyboards, and media as a project evolves.", "Explore how to carry creative decisions and assets across production stages."],
  ["LUMNI", "Product exploration", "An Alpha Systems product concept available for discussion with the team.", "Discuss the intended users, constraints, and feasibility questions directly."],
  ["Worship.io", "Community software", "A faith-oriented platform concept for coordinating digital resources and participation.", "Explore accessible interfaces and roles for community contributors."],
  ["Ember / Embermark", "Connected devices", "A concept for connecting intelligent devices to the people responsible for them.", "Explore local processing, device identity, and a dependable telemetry path."],
  ["α1 Project Builder", "Engineering planning", "A guided workspace for turning an idea into a preliminary system blueprint.", "Connect requirements, technical choices, and a delivery outline before an engineering discussion."],
] as const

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
