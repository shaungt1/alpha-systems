import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { BookOpen, Layers3, Mail, ShieldCheck } from "lucide-react"
import { Architecture } from "@/components/architecture"
import { InquiryForm } from "@/components/inquiry-form"
import { CareersApplication } from "@/components/careers-application"
import { ServicesCatalog } from "@/components/services-catalog"
import { PageBanner, PageCTA, TextCards } from "@/components/site-content"
import { Reveal } from "@/components/reveal"
import { GlowingEffect } from "@/components/ui/glowing-effect"
import { audiences, industries, pages, platforms, solutions } from "@/lib/page-content"
import { contact, engagements, services } from "@/lib/site"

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

const team = [
  { name: "Shaun Pritchard", initials: "SP", role: "CTO & Principal Systems Architect", image: process.env.NEXT_PUBLIC_SHAUN_HEADSHOT_PATH || "/shaun-pritchard.webp" },
  { name: "Leah Goplin", initials: "LG", role: "Lead UX/UI Designer" },
  { name: "Rylee Pritchard", initials: "RP" },
  { name: "Ashton Pritchard", initials: "AP" },
]

function ContactPage() {
  return <div className="contact-layout">
    <InquiryForm />
    <aside className="contact-aside" aria-label="Other ways to start">
      <div><h2>Bring us a problem worth solving.</h2><p>Start with a technical question, an operating challenge, or a product you want to test.</p></div>
      <Reveal><Link className="glass content-card spectral-card" href="/case-studies"><BookOpen size={23} aria-hidden="true" /><h3>Ask for a relevant case study</h3><p>Discuss examples that fit your industry, workflow, and technical constraints.</p><GlowingEffect className="spectral-border" disabled={false} spread={36} proximity={22} inactiveZone={.01} /></Link></Reveal>
      <Reveal><Link className="glass content-card spectral-card" href="/capabilities"><Layers3 size={23} aria-hidden="true" /><h3>Explore engineering capabilities</h3><p>See what we can assess, prototype, build, and integrate with your team.</p><GlowingEffect className="spectral-border" disabled={false} spread={36} proximity={22} inactiveZone={.01} /></Link></Reveal>
      <div className="contact-direct">
        <a className="text-link" href={`mailto:${contact.general}`}><Mail size={16} aria-hidden="true" />{contact.general}</a>
        <Link className="text-link" href="/nda"><ShieldCheck size={16} aria-hidden="true" />Request an NDA</Link>
        <a className="text-link" href={contact.booking || `mailto:${contact.briefings}?subject=Consultation%20request`}>{contact.booking ? "Book a consultation" : "Request a consultation"}</a>
      </div>
    </aside>
  </div>
}

function PageContent({ page }: { page: Slug }) {
  switch (page) {
    case "services": return <>
      <div className="card-grid trio audience-grid">{audiences.map(([audience, title, description, id]) =>
        <Reveal key={audience} className="glass content-card spectral-card"><p className="eyebrow">{audience}</p><h2>{title}</h2><p>{description}</p><Link className="text-link" href={`/capabilities#${id}`}>Explore the engineering</Link></Reveal>)}</div>
      <h2 id="delivery">How we work together</h2><TextCards items={engagements} />
      <h2>Technical capabilities</h2><div className="tag-row">{services.map(({ id, title }) => <Link key={id} id={id} className="topic-tag" href={`/capabilities#${id}`}>{title}</Link>)}<Link id="research" className="topic-tag" href="/research">Applied research</Link></div>
      <PageCTA title="Find the right place to start." href="/project-builder" label="Start a project">Sketch a blueprint or discuss the constraints with our engineering team.</PageCTA>
    </>
    case "capabilities": return <><ServicesCatalog /><PageCTA title="Connect the right capabilities." href="/contact" label="Talk with an engineer">Tell us about the workflow, technical constraint, or product decision you need to address.</PageCTA></>
    case "solutions": return <>
      <div className="card-grid trio">{solutions.map(([title, text, id]) => <Reveal key={title} className="glass content-card spectral-card">
        <h2>{title}</h2><p>{text}</p><Link className="text-link" href={`/capabilities#${id}`}>Explore the capability</Link>
      </Reveal>)}</div>
      <div className="actions"><Link className="action outline" href="/concepts">Explore product concepts</Link><Link className="action outline" href="/industries">Browse industries</Link></div>
      <PageCTA title="Have a system in mind?" href="/project-builder" label="Explore your idea">Use the Project Builder to sketch requirements and connections.</PageCTA>
    </>
    case "concepts": return <>
      <div className="card-grid trio">{platforms.map(([title, area, text, approach]) => <Reveal key={title} className="glass content-card spectral-card">
        <span className="topic-tag">{area}</span><h2>{title}</h2><p>{text}</p><p>{approach}</p>
        <Link className="text-link" href={title === "α1 Project Builder" ? "/project-builder" : "/contact"}>{title === "α1 Project Builder" ? "Open Project Builder" : "Discuss the concept"}</Link>
      </Reveal>)}</div>
    </>
    case "research": return <><TextCards items={[
      ["Applied AI evaluation", "Compare models and agent behavior against representative examples, meaningful measures, and real operating constraints."],
      ["Feasibility & technical audits", "Investigate data access, integration contracts, architecture, privacy, and what it would take to build."],
      ["Experimental engineering", "Build and test proof-of-concept software, edge vision, connected devices, or hardware and software together."],
    ]} trio /><Architecture /><PageCTA title="Bring a research question." href="/project-builder?purpose=research" label="Plan a research engagement">Identify what you want to learn, what evidence is available, and what a useful outcome looks like.</PageCTA></>
    case "case-studies": return <Reveal className="glass content-card spectral-card">
      <BookOpen size={23} aria-hidden="true" /><h2>Request a relevant example.</h2>
      <p>Tell us what you’re evaluating and which constraints matter. We’ll discuss examples we can share and the engineering decisions most relevant to your project.</p>
      <div className="tag-row">{["Applied AI", "Enterprise integration", "Edge IoT", "Product engineering"].map((item) => <span className="topic-tag" key={item}>{item}</span>)}</div>
      <div className="actions"><Link href="/contact" className="action primary">Request case studies</Link><Link href="/nda" className="action outline">Ask about confidentiality</Link></div>
    </Reveal>
    case "edge-cases": return <PageCTA title="What are you trying to solve?" href={`mailto:${contact.general}?subject=Alpha%20Systems%20engineering%20examples`} label="Email for examples">Send us the problem you’re investigating, the systems involved, and the constraints you’re comfortable sharing.</PageCTA>
    case "about": return <><div className="prose">
      <h2>Intelligence that fits real work.</h2>
      <p>We start inside the workflow. Operators know where time is lost, what exceptions look like, and which decisions need context. Working alongside them helps us identify where applied AI, better software, or a connected device can make the work measurably better.</p>
      <p>Our engineers and designers build across models, interfaces, services, and devices. A design audit, model evaluation, or hardware proof of concept can expose the biggest unknown before a team commits to a full build. We agree on what success looks like, make the system testable, and leave the team that runs it with clear ownership and maintenance paths.</p>
      <h2>From Web Reactor to Alpha Systems</h2>
      <p>Alpha Systems, formerly Web Reactor, is the applied AI, software, and hardware engineering division of Pritchard Company LLC. That progression reflects the work we do now, from product and experience design through AI systems architecture, applied research, and forward-deployed engineering.</p>
    </div><TextCards trio items={[
      ["Make the work observable", "Decide what the team needs to measure before selecting a model, platform, or device."],
      ["Design the whole workflow", "Consider the people, interface, data, permissions, and equipment the system depends on."],
      ["Build for the people who operate it", "Make failures visible, review meaningful exceptions, and plan for changes after release."],
    ]} /><div className="actions"><Link className="action primary" href="/team">Meet the team</Link><Link className="action parent-badge" href="/pritchard-company">Pritchard Company</Link></div></>
    case "team": return <div className="team-scale-grid">{team.map(({ name, initials, role, image }) => <Reveal key={name} className="team-member">
      <div className="team-portrait" aria-hidden="true">{image?.startsWith("/") && !image.startsWith("//")
        ? <Image src={image} width={640} height={549} alt="" unoptimized /> : initials}</div>
      <h2>{name}</h2>{role && <p>{role}</p>}
    </Reveal>)}</div>
    case "industries": return <>
      <div className="card-grid trio">{industries.map(([title, description, id]) => <Reveal key={title} className="glass content-card spectral-card"><h2>{title}</h2><p>{description}</p><Link className="text-link" href={`/capabilities#${id}`}>Explore relevant capabilities</Link></Reveal>)}</div>
      <Reveal className="glass content-card"><h2>Federal contracting and small business R&amp;D</h2>
        <p>Discuss technical teaming and scope for SAM.gov opportunities, GSA Multiple Award Schedule partner inquiries, or SBIR and STTR research topics. We can help define a research question, a prototype, and the evidence needed to assess feasibility.</p>
        <Link className="action outline" href="/contact">Discuss public-sector work</Link>
      </Reveal>
    </>
    case "careers": return <><TextCards trio items={[
      ["Applied AI & architecture", "Design intelligent workflows, model evaluation, and enterprise integrations."],
      ["Application engineering", "Build and maintain systems across web, mobile, desktop, and cloud."],
      ["Embedded & edge", "Work on device software, computer vision, and connected hardware prototypes."],
    ]} /><PageCTA title="Introduce yourself." href="/job-application" label="Prepare an application">We welcome expressions of interest for engineering, specialist, and contracting work.</PageCTA></>
    case "job-application": return <CareersApplication />
    case "contact": return <ContactPage />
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
  }
}

export default async function ContentPage({ params }: Props) {
  const { page } = await params
  if (!isPage(page)) notFound()
  const heritage = page === "pritchard-company"
  return <div className={heritage ? "heritage-page" : undefined}><PageBanner title={pages[page][0]} description={pages[page][1]} label={heritage ? "Parent company" : "Alpha Systems"} heritage={heritage} /><div className="shell page-body"><PageContent page={page} /></div></div>
}
