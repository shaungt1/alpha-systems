import Link from "next/link"
import type { Metadata } from "next"
import { AppWindow, BrainCircuit, Cable, Cpu, FlaskConical, Layers3, Network, ScanLine, Workflow } from "lucide-react"
import { Architecture } from "@/components/architecture"
import { BrandMark } from "@/components/site-shell"
import { Reveal } from "@/components/reveal"
import { SolarCorona } from "@/components/solar-corona"
import { FieldParallax } from "@/components/field-parallax"
import { HeroHeadline } from "@/components/hero-headline"
import { HeroSignalBand } from "@/components/hero-signal-band"
import { WordRotate } from "@/components/ui/word-rotate"
import { LightRays } from "@/components/ui/light-rays"
import { GlowingEffect } from "@/components/ui/glowing-effect"
import { EngineeringTrajectory } from "@/components/engineering-trajectory"
import { MissionSchematic } from "@/components/home-schematics"
import { FooterSchematic } from "@/components/footer-schematic"
import { BlueprintShowcase } from "@/components/blueprint-showcase"

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { url: "/", images: [{ url: "/corona.webp", width: 1672, height: 941, alt: "Electric-blue plasma at the edge of a dark corona" }] } }

const focus = [
  { icon: BrainCircuit, title: "Agentic AI", description: "Connect models, tools, and business workflows with human oversight where it matters.", href: "/services#agents", visual: "inference" },
  { icon: AppWindow, title: "Full-Stack Software", description: "Build the web, mobile, and desktop applications people use to get work done.", href: "/services#software", visual: "stack" },
  { icon: Cpu, title: "Edge AI & IoT", description: "Bring computer vision and intelligence to the devices closest to the work.", href: "/services#edge", visual: "chip" },
] as const

const disciplines = [
  { icon: Layers3, title: "Products & Solutions", description: "Intelligent platforms, private AI, and connected hardware.", href: "/solutions" },
  { icon: FlaskConical, title: "Applied Research", description: "Model evaluation, feasibility testing, and experimental prototypes.", href: "/research" },
  { icon: ScanLine, title: "Case Studies", description: "Ask for project examples relevant to your workflow and constraints.", href: "/case-studies" },
  { icon: Cable, title: "Enterprise Integration", description: "Link existing tools, data, and business processes through stable API boundaries.", href: "/services#integration" },
  { icon: Cpu, title: "Embedded Systems", description: "Build firmware, sensor interfaces, and compact models for constrained devices.", href: "/services#edge" },
  { icon: Network, title: "Systems Architecture", description: "Define the interfaces, decisions, and dependencies that hold a complex system together.", href: "/services#advisory" },
] as const

export default function Home() {
  return (
    <>
      <section className="hero">
        <SolarCorona />
        <div className="hero-shading" aria-hidden="true" />
        <div className="hero-light-rays" aria-hidden="true" />
        <div className="shell hero-inner">
          <div className="hero-lockup"><BrandMark size={77} /><div><strong>ALPHA SYSTEMS</strong><span>Applied AI and Advanced Software Engineering</span></div></div>
          <HeroHeadline />
          <p>We are an AI-first technology company specializing in custom software engineering, artificial intelligence, systems architecture, and technology research and development. From enterprise AI integration, custom models, and cross-platform applications to computer vision, IoT, and edge computing, we turn complex challenges and ambitious ideas into real-world technology solutions.</p>
          <p>
            As a business registered with <a href="https://sam.gov/">SAM.gov</a>, we are positioned to support commercial enterprises, federal agencies, and government contractors through technology consulting, advanced engineering, research and development, and federal contracting opportunities.
          </p>
          <div className="actions"><Link className="action primary" href="/project-builder"><Workflow size={18} /> Build a Project</Link><Link className="action outline" href="/capabilities">Explore Capabilities</Link></div>
        </div>
        <HeroSignalBand />
      </section>

      <section className="shell home-shell section" id="architecture">
        <Reveal className="section-heading split-heading"><div><p className="eyebrow">Systems in Practice</p><h2>See How the Pieces <WordRotate words={["Connect.", "Work."]} /></h2></div><p>Choose a workflow, then select a checkpoint to see what happens there.</p></Reveal>
        <Reveal><Architecture /></Reveal>
      </section>

      <section className="shell home-shell section section-topline" id="capabilities">
        <Reveal className="section-heading split-heading"><div><p className="eyebrow">Engineering Capabilities</p><h2>From Idea to <WordRotate words={["Operation.", "Deployment."]} /></h2></div><Link className="action outline" href="/services">See All Services</Link></Reveal>
        <EngineeringTrajectory />
        <div className="engineering-reflection">
        <LightRays className="engineering-reflection-rays" />
        <h3 className="eyebrow focus-heading">Core Engineering Services</h3>
        <div className="focus-grid">
          {focus.map(({ icon: Icon, title, description, href, visual }, index) => (
            <Reveal key={title} className="focus-tile" delay={index * .07}><Link href={href} className="glass focus-card">
              <div className={"focus-visual " + visual} aria-hidden="true"><span /><span /><span /><Icon size={36} strokeWidth={1.3} /></div>
              <div className="focus-copy"><h3>{title}</h3><p>{description}</p></div>
            </Link></Reveal>
          ))}
        </div>
        </div>
      </section>

      <FieldParallax mark={<BrandMark size={53} />} />

      <section className="shell home-shell section mission-section">
        <Reveal className="mission-panel glass">
          <div><p className="eyebrow">Our Mission</p><h2>Help Businesses Put AI to Work.</h2><p>Alpha Systems is an AI engineering consultancy and forward-deployed R&amp;D firm. We help teams find the right opportunity, connect the systems they already have, and build what they need to move forward.</p><Link className="action outline" href="/about">About Alpha Systems</Link></div>
          <MissionSchematic />
        </Reveal>
      </section>

      <section className="disciplines-section">
        <div className="shell home-shell section">
          <Reveal className="section-heading split-heading"><div><p className="eyebrow">Explore the Work</p><h2>Built Across <WordRotate words={["Disciplines.", "Systems."]} /></h2></div><p>Explore our platforms, engineering methods, and examples of how the work comes together.</p></Reveal>
          <div className="card-grid trio discipline-grid">
            {disciplines.map(({ icon: Icon, title, description, href }, index) => <Reveal key={title} delay={(index % 3) * .07}>
              <Link className="glass content-card discipline-card spectral-card" href={href}>
                <div><Icon size={22} /></div><h3>{title}</h3><p>{description}</p>
                <GlowingEffect className="spectral-border" disabled={false} glow spread={36} proximity={26} inactiveZone={.01} />
              </Link>
            </Reveal>)}
          </div>
        </div>
      </section>

      <BlueprintShowcase mark={<BrandMark size={46} />} />
      <FooterSchematic />
    </>
  )
}
