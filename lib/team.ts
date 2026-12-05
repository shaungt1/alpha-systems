export type TeamMember = {
  id: string
  name: string
  role: string
  focus: string
  summary: string
  image: string
  imagePosition?: string
  linkedIn?: string
  showOnTeamPage?: boolean
  experience: readonly string[]
}

export const teamMembers: readonly TeamMember[] = [
  {
    id: "shaun-pritchard",
    name: "Shaun Pritchard",
    role: "CEO & Principal AI Architect",
    focus: "Applied AI, systems architecture & R&D",
    summary:
      "Shaun leads Alpha Systems' technical direction, connecting artificial intelligence, software, data, and embedded systems to real operating needs.",
    image: "/team/shaun-pritchard.png",
    imagePosition: "center 18%",
    linkedIn: "https://www.linkedin.com/in/shaun-pritchard/",
    experience: [
      "U.S. Air Force veteran with graduate training in artificial intelligence and computational science.",
      "Engineering leadership across generative AI, computer vision, product architecture, embedded systems, and applied research.",
      "Guides projects from technical discovery and feasibility through architecture, implementation, and production readiness.",
    ],
  },
  {
    id: "leah-goplin",
    name: "Leah Goplin",
    role: "Lead UX/UI Designer",
    focus: "Product strategy, UX & design systems",
    summary:
      "Leah turns complex systems and workflows into clear, inclusive product experiences that people can understand and use with confidence.",
    image: "/team/leah-goplin.png",
    imagePosition: "center 22%",
    linkedIn: "https://www.linkedin.com/in/leah-goplin/",
    // Retain Leah's approved profile and image for a future roster update.
    showOnTeamPage: false,
    experience: [
      "Leads user experience strategy, interface design, product discovery, and design-system thinking.",
      "Brings experience across healthcare, AI-enabled workflows, enterprise products, and cross-functional product teams.",
      "Uses research, evidence, and iteration to align user needs with business and engineering constraints.",
    ],
  },
  {
    id: "rylee-pritchard",
    name: "Rylee Pritchard",
    role: "Head of Front-End Engineering",
    focus: "React products & greenfield delivery",
    summary:
      "Rylee leads front-end engineering for responsive, maintainable products, with an emphasis on strong foundations and thoughtful user interactions.",
    image: "/team/rylee-pritchard-authorized.png",
    imagePosition: "56% center",
    experience: [
      "Develops startup applications and greenfield products from early concepts through working releases.",
      "Leads React front-end architecture, reusable component systems, responsive behavior, and implementation quality.",
      "Contributes product engineering across applications including NeuroFlo and Syncrio.",
    ],
  },
  {
    id: "ashton-pritchard",
    name: "Ashton Pritchard",
    role: "Junior Software Engineer",
    focus: "Application engineering & quality",
    summary:
      "Ashton supports product delivery across implementation, testing, and technical problem-solving while developing practical engineering depth.",
    image: "/team/ashton-pritchard-authorized.png",
    imagePosition: "42% center",
    experience: [
      "Contributes to application implementation and refinement under senior engineering guidance.",
      "Supports functional testing, issue investigation, and production-readiness work.",
      "Builds experience across front-end development, software quality, and collaborative delivery.",
    ],
  },
]

export const visibleTeamMembers = teamMembers.filter(
  (member) => member.showOnTeamPage !== false
)
