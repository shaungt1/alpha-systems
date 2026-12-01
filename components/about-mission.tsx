import Link from "next/link"
import { Boxes, Radar, Settings2, ShieldCheck } from "lucide-react"
import { MissionDisplay } from "@/components/mission-display"
import { Reveal } from "@/components/reveal"
import { SpaceBackdrop } from "@/components/site-content"
import styles from "./about-mission.module.css"

const principles = [
  { Icon: Radar, title: "Diagnose Before Building", description: "Start with the operating problem. Look at the workflow, data, and constraints before deciding what to build." },
  { Icon: Boxes, title: "Build Across Boundaries", description: "Design models, interfaces, APIs, data, and devices together so each part works in the system people actually use." },
  { Icon: Settings2, title: "Prepare for Real Operations", description: "Plan for human oversight, monitoring, maintenance, and the operating conditions the system will face." },
] as const

export function AboutMission() {
  return (
    <div className={`shell ${styles.page}`}>
      <section aria-labelledby="about-heading">
        <div className="about-orbit">
          <SpaceBackdrop />
          <Reveal className={styles.intro}>
            <p className="eyebrow">Our Mission</p>
            <h1 id="about-heading">Help Organizations Put Intelligence to Work.</h1>
            <p>Alpha Systems is a veteran-owned AI engineering consultancy and forward-deployed R&amp;D firm. We connect people, knowledge, and technology so teams can put AI to work in daily operations.</p>
          </Reveal>
        </div>
        <MissionDisplay />
      </section>
      <section aria-labelledby="about-story" className={styles.story}>
        <Reveal>
          <div className={styles.storyTitle}>
            <span className={styles.icon}><ShieldCheck size={22} aria-hidden="true" /></span>
            <h2 id="about-story">Our Story</h2>
          </div>
          <p>Our team brings 15 years of experience building full-stack software, helping startups launch products, and taking greenfield systems from an initial idea through production deployment.</p>
          <p>That work spans custom applications, AI model development and evaluation, enterprise integrations, and edge systems. We bring those disciplines together to connect what an organization already knows with the tools its people use every day.</p>
          <p>Formerly Web Reactor, Alpha Systems is the applied AI, software, and hardware engineering division of Pritchard Company LLC.</p>
          <div className="actions">
            <Link className="action primary" href="/team">Meet the Team</Link>
            <Link className="action outline" href="/pritchard-company">Pritchard Company</Link>
          </div>
        </Reveal>
      </section>
      <section aria-labelledby="about-principles" className={styles.principles}>
        <h2 id="about-principles">How We Engineer</h2>
        <div className="card-grid trio">
          {principles.map(({ Icon, title, description }) => (
            <Reveal key={title} className="glass content-card">
              <div className={styles.principleTitle}><span className={styles.icon}><Icon size={21} aria-hidden="true" /></span><h3>{title}</h3></div>
              <p>{description}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  )
}
