import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Architecture } from "@/components/architecture"
import { InquiryForm } from "@/components/inquiry-form"
import { CareersApplication } from "@/components/careers-application"
import { ServicesCatalog } from "@/components/services-catalog"
import { PageBanner, PageCTA, TextCards } from "@/components/site-content"
import { pages, platforms, solutions } from "@/lib/page-content"
import { brand, contact, engagements } from "@/lib/site"

type Slug = keyof typeof pages
type Props = { params: Promise<{ page: string }> }

function isPage(value: string): value is Slug {
  return Object.hasOwn(pages, value)
}

export function generateStaticParams() {
  return Object.keys(pages).map((page) => ({ page }))
}

export const dynamicParams = false

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params
  if (!isPage(page)) notFound()
  return { title: pages[page][0], description: pages[page][1], alternates: { canonical: `/${page}` }, robots: ["client-access", "job-application"].includes(page) ? { index: false } : undefined }
}

function PageContent({ page }: { page: Slug }) {
  switch (page) {
    case "services": return <><ServicesCatalog /><h2>How we work together</h2><TextCards items={engagements} /><PageCTA title="Find the right place to start." href="/project-builder" label="Start a project">Sketch a blueprint or explore the options with our engineering team.</PageCTA></>
    case "solutions": return <><p className="prose">Portfolio descriptions describe the work and concepts behind the platforms. Commercial availability is discussed directly with our team.</p><TextCards items={platforms} trio /><h2>Engineering solutions</h2><TextCards items={solutions} trio /><PageCTA title="Have a system in mind?" href="/project-builder" label="Explore your idea">Use the Project Builder to sketch requirements and connections.</PageCTA></>
    case "research": return <><TextCards items={[
      ["Applied AI evaluation", "Compare models and agent behavior against representative examples, meaningful measures, and real operating constraints."],
      ["Feasibility & technical audits", "Investigate data access, integration contracts, architecture, privacy, and what it would take to build."],
      ["Experimental engineering", "Build and test proof-of-concept software, edge vision, connected devices, or hardware and software together."],
    ]} trio /><Architecture /><PageCTA title="Bring a research question." href="/project-builder?purpose=research" label="Plan a research engagement">Identify what you want to learn, what evidence is available, and what a useful outcome looks like.</PageCTA></>
    case "projects": return <><Architecture /><TextCards items={[
      ["AI inside a business workflow", "Explore how an application can pass business context to an agent and route approvals back to users."],
      ["Intelligence on a device", "Explore the relationship between local computer vision, embedded inference, and cloud-connected telemetry."],
      ["Disconnected enterprise systems", "Explore how an integration boundary coordinates access, validation, and events across existing tools."],
    ]} trio /><PageCTA title="Request relevant examples." href="/edge-cases" label="Explore edge cases">We can discuss what’s relevant to your environment and which details are available to share.</PageCTA></>
    case "edge-cases": return <PageCTA title="What are you trying to solve?" href={`mailto:${contact.general}?subject=Alpha%20Systems%20engineering%20examples`} label="Email for examples">Send us the problem you’re investigating, the systems involved, and the constraints you’re comfortable sharing.</PageCTA>
    case "about": return <><div className="prose"><p>{brand.description}</p><p>Organizations often already have the knowledge, relationships, and data their teams need, but those resources live in disconnected tools. We build the software and hardware infrastructure to make them useful in daily work.</p></div><TextCards trio items={[
      ["Diagnose before building", "Start with the operating problem and use the findings to prioritize the engineering work."],
      ["Build across boundaries", "Design the models, interfaces, APIs, data and devices as a single system."],
      ["Prepare for real operations", "Plan for human oversight, ongoing maintenance, and the conditions the system will actually face."],
    ]} /><div className="actions"><Link className="action primary" href="/resume">Founder résumé</Link><Link className="action outline" href="/pritchard-company">Pritchard Company</Link></div></>
    case "careers": return <><TextCards trio items={[
      ["Applied AI & architecture", "Design intelligent workflows, model evaluation, and enterprise integrations."],
      ["Application engineering", "Build and maintain systems across web, mobile, desktop, and cloud."],
      ["Embedded & edge", "Work on device software, computer vision, and connected hardware prototypes."],
    ]} /><PageCTA title="Introduce yourself." href="/job-application" label="Prepare an application">We welcome expressions of interest for engineering, specialist, and contracting work.</PageCTA></>
    case "job-application": return <CareersApplication />
    case "contact": return <><InquiryForm /><div className="card-grid"><div className="glass content-card"><h3>Talk with an engineer</h3><p>Bring one real problem or workflow you’d like to improve.</p><a className="text-link" href={contact.booking || `mailto:${contact.briefings}?subject=Consultation%20request`}>{contact.booking ? "Book a consultation" : "Request a consultation"}</a></div><div className="glass content-card"><h3>Get in touch directly</h3><p><a className="text-link" href={`mailto:${contact.general}`}>{contact.general}</a></p><Link className="text-link" href="/nda">Request an NDA</Link></div></div></>
    case "pritchard-company": return <div className="parent-grid"><Image src="/pritchard-company.png" width={1023} height={1000} alt="Pritchard Co. · Technology & Investments · Veteran & family owned · Est. 2015" /><div><TextCards items={[
      ["Technology & engineering", "Alpha Systems is the applied AI, engineering, and R&D division."],
      ["Construction & design", "For construction and design inquiries, contact Pritchard Company to discuss the scope and location."],
      ["Property & investments", "Get in touch about property, investments, and partnership opportunities."],
    ]} /><Link className="text-link" href="/contact">Contact Pritchard Company</Link></div></div>
    case "client-access": return <PageCTA title="Contact your project team." href={`mailto:${contact.general}?subject=Client%20project%20access`} label="Request access assistance">Use the access instructions provided by your project contact. If you need help, reference your project name and leave credentials or private material out of your email.</PageCTA>
    case "nda": return <PageCTA title="Arrange an NDA before sharing." href={`mailto:${contact.nda}?subject=NDA%20request`} label="Request an NDA">Share your name, organization, and contact information to get the conversation started. Wait until both parties have signed before sharing confidential work.</PageCTA>
    case "privacy": return <div className="prose"><p>Project Builder inputs remain in your browser while you work. If you use Save on this device, the site stores non-confidential selections locally until you clear the saved draft. Free-text project notes stay in the open session.</p><p>When you submit a contact message or an application, our transactional mail provider processes the details and attachments you supply. We use application data to evaluate your application and to deliver your signed NDA copy. The careers access cookie expires after two hours. Leave out Social Security numbers, government ID, and other sensitive identifiers.</p><p>For privacy questions or to discuss information you’ve shared directly, <a className="text-link" href={`mailto:${contact.general}`}>contact Alpha Systems</a>.</p></div>
    case "terms": return <div className="prose"><p>The Project Builder provides a preliminary planning aid for an engineering conversation. A blueprint does not establish pricing, delivery dates, feasibility, or a service agreement.</p><p>Use the website for lawful purposes. Do not include credentials, protected personal data, or confidential material in public forms. Discuss confidential work through an agreed process.</p><p>Project scope and commercial terms are established in a separate written agreement.</p></div>
    case "accessibility": return <div className="prose"><p>Site navigation, forms, and the Project Builder offer keyboard controls. The canvas has a list view, and reduced-motion preferences limit animation.</p><p>If you run into a barrier, <a className="text-link" href={`mailto:${contact.general}?subject=Website%20accessibility`}>email us about accessibility</a>. Tell us which page or task you were trying to use.</p></div>
    case "resume": return <><div className="prose"><h2>Professional profile</h2><p>Shaun Pritchard leads Alpha Systems, the technology and engineering division of Pritchard Company LLC. His work spans applied AI architecture, software integration, product development, and edge intelligence.</p></div><TextCards items={[
      ["Applied AI", "Agent orchestration, governed tool calling, retrieval, evaluation, and human-in-the-loop workflows."],
      ["Systems engineering", "Enterprise API integration, distributed software, data flows, and application architecture."],
      ["Product engineering", "Web, mobile, and desktop software, from initial concept through release."],
      ["Edge intelligence", "On-device computer vision, embedded inference, and connected-device prototypes."],
    ]} /><Link className="action outline" href="/contact">Contact Shaun</Link></>
  }
}

export default async function ContentPage({ params }: Props) {
  const { page } = await params
  if (!isPage(page)) notFound()
  return <><PageBanner title={pages[page][0]} description={pages[page][1]} label={page === "pritchard-company" ? "Parent company" : "Alpha Systems"} /><div className="shell page-body"><PageContent page={page} /></div></>
}
