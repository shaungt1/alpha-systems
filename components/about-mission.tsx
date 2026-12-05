import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Boxes,
  Compass,
  Eye,
  Radar,
  Settings2,
  UsersRound,
  Waypoints,
} from "lucide-react"
import { MissionDisplay } from "@/components/mission-display"
import { Reveal } from "@/components/reveal"
import { SpaceBackdrop } from "@/components/site-content"
import { BrandMark } from "@/components/site-shell"
import { visibleTeamMembers } from "@/lib/team"
import styles from "./about-mission.module.css"

const principles = [
  {
    Icon: Radar,
    title: "Diagnose Before Building",
    description:
      "Start with the operating problem. Look at the workflow, data, and constraints before deciding what to build.",
  },
  {
    Icon: Boxes,
    title: "Build Across Boundaries",
    description:
      "Design models, interfaces, APIs, data, and devices together so each part works in the system people actually use.",
  },
  {
    Icon: Settings2,
    title: "Prepare for Real Operations",
    description:
      "Plan for human oversight, monitoring, maintenance, and the operating conditions the system will face.",
  },
] as const

const disciplines = [
  [
    "Applied AI",
    "Models, agents, evaluation, automation, and intelligent workflows.",
  ],
  [
    "Product Engineering",
    "Web, mobile, desktop, and enterprise software built for real use.",
  ],
  [
    "Systems Integration",
    "APIs, data, infrastructure, and existing tools connected responsibly.",
  ],
  [
    "Hardware & Edge",
    "Intelligent devices, embedded computing, sensors, and prototypes.",
  ],
  [
    "Applied Research",
    "Feasibility studies and experiments that turn uncertainty into evidence.",
  ],
  [
    "Technical Advisory",
    "Architecture, engineering leadership, governance, and modernization.",
  ],
] as const

export function AboutMission() {
  return (
    <>
      <section aria-labelledby="about-heading" className="page-banner page-banner-orbit">
        <SpaceBackdrop variant="about" />
        <div className="shell">
          <Reveal className={styles.intro}>
            <p className="eyebrow">Engineering what comes next</p>
            <h1 id="about-heading">
              Complex ideas. Practical systems. Lasting value.
            </h1>
            <p>
              Alpha Systems is an applied AI, advanced software engineering, and
              technology research firm. We connect people, knowledge, software,
              data, and hardware to solve problems that do not fit neatly inside
              one discipline.
            </p>
          </Reveal>
        </div>
      </section>
      <div className={`shell ${styles.page}`}>
      <section aria-label="Alpha Systems mission display">
        <MissionDisplay />
      </section>
      <section aria-labelledby="about-story" className={styles.story}>
        <Reveal className={styles.storyHeading}>
          <p className="eyebrow">Our evolution</p>
          <h2 id="about-story">Built to work across boundaries.</h2>
        </Reveal>
        <Reveal className={styles.storyCopy}>
          <p>
            Our work began under the Web Reactor name, with a focus on software
            development, digital products, and technical consulting. As our
            projects and expertise expanded, the work moved further into
            artificial intelligence, systems architecture, data engineering,
            embedded computing, and research.
          </p>
          <p>
            Alpha Systems represents that evolution: one technical identity for
            the disciplines required to take an idea from early investigation to
            a reliable, production-ready system.
          </p>
          <p>
            Today, we partner with startups, businesses, enterprises, and
            organizations that need to create a new product, modernize an
            existing system, investigate an emerging technology, or solve a
            difficult operating problem.
          </p>
          <div
            className={styles.journey}
            aria-label="Alpha Systems company evolution"
          >
            <div>
              <span>01</span>
              <strong>Understand</strong>
              <p>
                Start with the problem, workflow, evidence, and constraints.
              </p>
            </div>
            <div>
              <span>02</span>
              <strong>Unify</strong>
              <p>Bring the right engineering disciplines around one system.</p>
            </div>
            <div>
              <span>03</span>
              <strong>Deliver</strong>
              <p>Validate the concept and prepare it for real operations.</p>
            </div>
          </div>
        </Reveal>
      </section>

      <section
        aria-labelledby="about-disciplines"
        className={styles.disciplines}
      >
        <div className={styles.sectionHeading}>
          <div>
            <p className="eyebrow">What we bring together</p>
            <h2 id="about-disciplines">
              Engineering beyond a single technology.
            </h2>
          </div>
          <p>
            More than 15 years of collective experience across product
            development, architecture, AI, design, and technical consulting
            informs how we approach each engagement.
          </p>
        </div>
        <div className={styles.disciplineGrid}>
          {disciplines.map(([title, description], index) => (
            <Reveal
              className={styles.discipline}
              key={title}
              delay={index * 0.03}
            >
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
            </Reveal>
          ))}
        </div>
        <Link className="text-link" href="/capabilities">
          Explore all capabilities <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <section
        aria-label="Alpha Systems mission and vision"
        className={styles.missionVision}
      >
        <Reveal className={`glass ${styles.missionCard}`}>
          <span className={styles.icon}>
            <Compass size={21} aria-hidden="true" />
          </span>
          <p className="eyebrow">Our mission</p>
          <h2>Make advanced engineering practical and impactful.</h2>
          <p>
            We help organizations navigate a complex technology landscape,
            connect emerging capabilities to meaningful needs, and build the
            foundations required for long-term value.
          </p>
        </Reveal>
        <Reveal className={`glass ${styles.missionCard}`} delay={0.06}>
          <span className={styles.icon}>
            <Eye size={21} aria-hidden="true" />
          </span>
          <p className="eyebrow">Our vision</p>
          <h2>Intelligence that expands what people can accomplish.</h2>
          <p>
            We see intelligent software, connected hardware, and human expertise
            operating together—not as isolated technologies, but as systems
            designed around people and purpose.
          </p>
        </Reveal>
      </section>

      <section aria-labelledby="about-principles" className={styles.principles}>
        <div className={styles.sectionHeading}>
          <div>
            <p className="eyebrow">Our engineering philosophy</p>
            <h2 id="about-principles">Purpose before technology.</h2>
          </div>
          <p>
            We evaluate before selecting, validate before committing, and design
            for security, reliability, scalability, and maintainability from the
            beginning.
          </p>
        </div>
        <div className="card-grid trio">
          {principles.map(({ Icon, title, description }) => (
            <Reveal key={title} className="glass content-card">
              <div className={styles.principleTitle}>
                <span className={styles.icon}>
                  <Icon size={21} aria-hidden="true" />
                </span>
                <h3>{title}</h3>
              </div>
              <p>{description}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="about-team" className={styles.teamCta}>
        <Reveal className={`glass ${styles.teamCard}`}>
          <div className={styles.teamVisual} aria-hidden="true">
            <span className={styles.teamIcon}>
              <UsersRound size={24} />
            </span>
            <div className={styles.teamPortraits}>
              {visibleTeamMembers.map((member) => (
                <span key={member.id}>
                  <Image
                    src={member.image}
                    alt=""
                    fill
                    sizes="64px"
                    style={{ objectPosition: member.imagePosition }}
                  />
                </span>
              ))}
              <span className={styles.teamLogo}>
                <BrandMark variant="orbit" size={50} />
              </span>
            </div>
            <Waypoints className={styles.teamWaypoints} size={110} />
          </div>
          <div className={styles.teamCopy}>
            <p className="eyebrow">Our team</p>
            <h2 id="about-team">
              Cross-functional expertise. One accountable team.
            </h2>
            <p>
              Meet the team aligning applied AI, technical strategy, front-end
              engineering, and software delivery around business and operational
              outcomes.
            </p>
            <div className="actions">
              <Link className="action primary" href="/team">
                Meet the team{" "}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link className="action outline" href="/contact">
                Start a conversation
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
      </div>
    </>
  )
}
