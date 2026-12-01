import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Architecture } from "@/components/architecture"
import { InquiryForm } from "@/components/inquiry-form"
import { NdaRequest } from "@/components/nda-request"
import { CareersApplication } from "@/components/careers-application"
import { ServicesCatalog } from "@/components/services-catalog"
import { AboutMission } from "@/components/about-mission"
import { PageBanner, PageCTA, TextCards } from "@/components/site-content"
import { pages, platforms, solutions } from "@/lib/page-content"
import { company, contact, engagements } from "@/lib/site"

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
    case "edge-cases": return <PageCTA title="What are you trying to solve?" href="/contact" label="Ask for examples">Send us the problem you’re investigating, the systems involved, and the constraints you’re comfortable sharing.</PageCTA>
    case "careers": return <><TextCards trio items={[
      ["Applied AI & architecture", "Design intelligent workflows, model evaluation, and enterprise integrations."],
      ["Application engineering", "Build and maintain systems across web, mobile, desktop, and cloud."],
      ["Embedded & edge", "Work on device software, computer vision, and connected hardware prototypes."],
    ]} /><PageCTA title="Introduce yourself." href="/job-application" label="Prepare an application">We welcome expressions of interest for engineering, specialist, and contracting work.</PageCTA></>
    case "job-application": return <CareersApplication />
    case "contact": return <><InquiryForm /><div className="card-grid"><div className="glass content-card"><h3>Talk with an engineer</h3><p>Bring one real problem or workflow you’d like to improve.</p><a className="text-link" href={contact.booking || `mailto:${contact.briefings}?subject=Consultation%20request`}>{contact.booking ? "Book a consultation" : "Request a consultation"}</a></div><div className="glass content-card"><h3>Get in touch directly</h3><p><a className="text-link" href={company.phoneHref}>{company.phone}</a></p><p><a className="text-link" href={`mailto:${contact.general}`}>{contact.general}</a></p><Link className="text-link" href="/nda">Request an NDA</Link></div></div></>
    case "pritchard-company": return <div className="parent-grid"><Image src="/pritchard-company.png" width={1023} height={1000} alt="Pritchard Co. · Technology & Investments · Veteran & family owned · Est. 2015" /><div><TextCards items={[
      ["Technology & engineering", "Alpha Systems is the applied AI, engineering, and R&D division."],
      ["Construction & design", "For construction and design inquiries, contact Pritchard Company to discuss the scope and location."],
      ["Property & investments", "Get in touch about property, investments, and partnership opportunities."],
    ]} /><Link className="text-link" href="/contact">Contact Pritchard Company</Link></div></div>
    case "client-access": return <PageCTA title="Contact your project team." href="/contact" label="Request access assistance">Use the access instructions provided by your project contact. If you need help, reference your project name and leave credentials or private material out of your email.</PageCTA>
    case "nda": return <div className="card-grid"><div className="glass content-card"><h3>Protect your idea before you share it</h3><p>Sign Alpha Systems’ mutual NDA online — already signed by us — or send us your company’s NDA to review and sign. Wait until both parties have signed before sharing confidential work.</p><NdaRequest source="NDA page" className="action primary">Request an NDA</NdaRequest></div><div className="glass content-card"><h3>Questions?</h3><p>Email <a className="text-link" href={`mailto:${contact.nda}`}>{contact.nda}</a> or call <a className="text-link" href={company.phoneHref}>{company.phone}</a>.</p></div></div>
    case "privacy": return <div className="prose"><h2>What we collect</h2><p>When you use a form on this site we collect what you enter: contact details, project information, NDA details and signatures, and — for job applications — the information an employment application requires, including your Social Security number, date of birth, work history, education and uploaded documents.</p><h2>How we use and store it</h2><p>Submissions are emailed to the Alpha Systems team and stored in Alpha Systems’ private Google Workspace records (Google Sheets and Google Drive). Social Security numbers are kept only in those private records and are never included in notification emails. Email is delivered through our email provider, Resend. We use your information to respond to you, evaluate applications, prepare and keep signed agreements, and manage client relationships. We don’t sell your information.</p><h2>Accounts and email updates</h2><p>If you create an account (with Google or with your name and email) we store your name, email and role so we can save your project blueprints and, if you become a client, give you access to your project. If you opt in, we’ll email you project tips and updates; you can unsubscribe at any time.</p><h2>Project Builder</h2><p>Project Builder selections stay in your browser until you choose to download or send your blueprint. If you use Save on this device, non-confidential selections are stored locally until you clear them.</p><h2>Questions</h2><p>To review or delete your information, <a className="text-link" href={`mailto:${contact.general}`}>contact Alpha Systems</a> or call <a className="text-link" href={company.phoneHref}>{company.phone}</a>. Alpha Systems is a division of {company.legal}.</p></div>
    case "terms": return <div className="prose"><h2>Using this website</h2><p>This website is operated by {company.legal} d/b/a Alpha Systems. By using it, submitting a form, signing up, or downloading a blueprint, you agree to these terms and our <Link className="text-link" href="/privacy">Privacy</Link> notice.</p><h2>Accounts</h2><p>Anyone who signs up — with Google or with a name and email — receives a user account. Users may be designated as leads or pre-clients. A user becomes a client only after signing a written agreement with Alpha Systems, at which point client tools may be enabled. We may email account holders about their projects and, if they opt in, send updates. You can ask us to close your account at any time.</p><h2>Project Builder</h2><p>The Project Builder provides a preliminary planning aid for an engineering conversation. A blueprint does not establish pricing, delivery dates, feasibility, or any obligation. We keep a copy of blueprints you send us so we can follow up with you.</p><h2>Electronic signatures</h2><p>Where a form asks you to type your name to sign, your typed name, the date and time, and the document version are your legal electronic signature, with the same effect as a handwritten signature.</p><h2>Job applications</h2><p>Applications are handled under our Privacy notice and the applicant agreement shown during the application. Submitting an application does not create an offer or contract of employment.</p><h2>Contact</h2><p><a className="text-link" href={company.phoneHref}>{company.phone}</a> · <a className="text-link" href={`mailto:${contact.general}`}>{contact.general}</a></p></div>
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
  if (page === "about") return <AboutMission />
  return <><PageBanner title={pages[page][0]} description={pages[page][1]} label={page === "pritchard-company" ? "Parent company" : "Alpha Systems"} /><div className="shell page-body"><PageContent page={page} /></div></>
}
