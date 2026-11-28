import Link from "next/link"
import type { Metadata } from "next"
import { AppWindow, BrainCircuit, Cable, Cpu, FlaskConical, Layers3, Network, ScanLine, Workflow } from "lucide-react"
import { Architecture } from "@/components/architecture"
import { BrandMark } from "@/components/site-shell"
import { Reveal } from "@/components/reveal"
import { SolarCorona } from "@/components/solar-corona"
import { FieldParallax } from "@/components/field-parallax"

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { url: "/", images: [{ url: "/corona.webp", width: 1672, height: 941, alt: "Electric-blue plasma at the edge of a dark corona" }] } }

const focus = [
  { icon: BrainCircuit, title: "Agentic AI", description: "Connect models, tools, and business workflows with human oversight where it matters.", href: "/services#agents", visual: "inference" },
  { icon: AppWindow, title: "Full-stack software", description: "Build the web, mobile, and desktop applications people use to get work done.", href: "/services#software", visual: "stack" },
  { icon: Cpu, title: "Edge AI & IoT", description: "Bring computer vision and intelligence to the devices closest to the work.", href: "/services#edge", visual: "chip" },
] as const

export default function Home() {
  return (
    <>
      <section className="hero">
        <SolarCorona />
        <div className="hero-shading" aria-hidden="true" />
        <div className="shell hero-inner">
          <div className="hero-lockup"><BrandMark size={77} /><div><strong>ALPHA SYSTEMS</strong><span>Applied AI · Software · Hardware</span></div></div>
          <h1>Intelligence,<br /><em>engineered.</em></h1>
          <p>We connect AI to the way your business works, then design and build the software, platforms, and edge systems that put it to use.</p>
          <div className="actions"><Link className="action primary" href="/project-builder"><Workflow size={18} /> Build a project</Link><Link className="action outline" href="/services">Explore capabilities</Link></div>
        </div>
        <div className="hero-band"><div className="shell"><span>Architecture</span><span>Applied intelligence</span><span>Research & development</span><span>Edge IoT</span></div></div>
      </section>

      <section className="shell section" id="architecture">
        <Reveal className="section-heading split-heading"><div><p className="eyebrow">Systems in practice</p><h2>See how the pieces connect.</h2></div><p>Explore the paths we design, from a single workflow to an interconnected platform.</p></Reveal>
        <Reveal><Architecture /></Reveal>
      </section>

      <section className="shell section section-topline" id="capabilities">
        <Reveal className="section-heading split-heading"><div><p className="eyebrow">Engineering capabilities</p><h2>From idea to operation.</h2></div><Link className="action outline" href="/services">See all services</Link></Reveal>
        <div className="focus-grid">
          {focus.map(({ icon: Icon, title, description, href, visual }, index) => (
            <Reveal key={title} className="focus-tile" delay={index * .07}><Link href={href} className="glass focus-card">
              <div className={"focus-visual " + visual} aria-hidden="true"><span /><span /><span /><Icon size={36} strokeWidth={1.3} /></div>
              <div className="focus-copy"><h3>{title}</h3><p>{description}</p></div>
            </Link></Reveal>
          ))}
        </div>
        <Reveal className="compact-grid"><Link href="/services#integration"><Cable /> Enterprise integration</Link><Link href="/research"><FlaskConical /> Research & prototyping</Link><Link href="/solutions"><Layers3 /> Products & solutions</Link></Reveal>
      </section>

      <FieldParallax />

      <section className="shell section section-topline">
        <Reveal className="mission-panel glass">
          <div><p className="eyebrow">Our mission</p><h2>Help businesses put AI to work.</h2><p>Alpha Systems is an AI engineering consultancy and forward-deployed R&amp;D firm. We help teams find the right opportunity, connect the systems they already have, and build what they need to move forward.</p><Link className="action outline" href="/about">About Alpha Systems</Link></div>
          <div className="mission-art" aria-hidden="true"><span /><span /><span /><Network size={58} strokeWidth={1} /></div>
        </Reveal>
      </section>

      <section className="shell section section-topline">
        <Reveal className="section-heading split-heading"><div><p className="eyebrow">Explore the work</p><h2>Built across disciplines.</h2></div><p>See our platform and solution portfolio, or explore the engineering methods behind it.</p></Reveal>
        <Reveal className="card-grid trio">
          <Link className="glass content-card" href="/solutions"><Layers3 /><h3>Products & solutions</h3><p>Intelligent platforms, private AI, and connected hardware.</p></Link>
          <Link className="glass content-card" href="/research"><FlaskConical /><h3>Applied research</h3><p>Model evaluation, feasibility testing, and prototypes.</p></Link>
          <Link className="glass content-card" href="/projects"><ScanLine /><h3>Projects & case studies</h3><p>Discuss relevant engineering examples with our team.</p></Link>
        </Reveal>
      </section>

      <section className="shell section last-section">
        <Reveal className="cta-panel glass"><p className="eyebrow">α1 Project Builder</p><h2>Give your idea a blueprint.</h2><p>Choose a direction, map the pieces, and take a preliminary plan into your first engineering conversation.</p><div className="actions"><Link className="action primary" href="/project-builder">Start building</Link><Link className="action outline" href="/contact">Talk to us</Link></div></Reveal>
      </section>
    </>
  )
}
