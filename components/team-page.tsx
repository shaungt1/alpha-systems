import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Reveal } from "@/components/reveal"
import { visibleTeamMembers } from "@/lib/team"
import styles from "./team-page.module.css"

export function TeamPage() {
  return (
    <div className={styles.page}>
      <section className={styles.intro} aria-labelledby="team-intro-heading">
        <div>
          <p className="eyebrow">Leadership &amp; engineering</p>
          <h2 id="team-intro-heading">
            Focused expertise. Accountable execution.
          </h2>
        </div>
        <p>
          Alpha Systems aligns applied AI, systems architecture, front-end
          engineering, and software delivery around one standard: build
          reliable systems that create lasting operational value.
        </p>
      </section>

      <section
        aria-label="Alpha Systems leadership and engineering team"
        className={styles.grid}
      >
        {visibleTeamMembers.map((member, index) => (
          <Reveal
            key={member.id}
            className={`glass ${styles.member}`}
            delay={index * 0.04}
          >
            <div className={styles.portrait}>
              <Image
                src={member.image}
                alt=""
                fill
                sizes="(max-width: 620px) calc(100vw - 1.65rem), (max-width: 920px) 45vw, 30vw"
                style={{ objectPosition: member.imagePosition }}
              />
            </div>
            <article className={styles.copy}>
              <span className={styles.index} aria-hidden="true">
                TEAM / {String(index + 1).padStart(2, "0")}
              </span>
              <h2>{member.name}</h2>
              <p className={styles.role}>{member.role}</p>
              <p className={styles.focus}>{member.focus}</p>
              <p className={styles.summary}>{member.summary}</p>
              <div className={styles.links}>
                {member.linkedIn && (
                  <a
                    className={styles.profileLink}
                    href={member.linkedIn}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`View ${member.name} on LinkedIn (opens in a new tab)`}
                  >
                    <span aria-hidden="true">in</span> View LinkedIn
                  </a>
                )}
              </div>
              <details className={styles.experience}>
                <summary>Experience &amp; focus</summary>
                <ul>
                  {member.experience.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </details>
            </article>
          </Reveal>
        ))}
      </section>

      <Reveal className={`glass ${styles.working}`}>
        <p className="eyebrow">How we work</p>
        <h2>One team from strategy through delivery.</h2>
        <p>
          Product, design, and engineering decisions stay connected. That
          reduces handoff loss, surfaces constraints earlier, and keeps the user
          experience aligned with the system behind it.
        </p>
        <div className={styles.workingGrid}>
          <div>
            <strong>Understand</strong>
            <span>
              Clarify the people, workflow, evidence, and operating constraints.
            </span>
          </div>
          <div>
            <strong>Engineer</strong>
            <span>
              Design the experience and technical system as one connected
              product.
            </span>
          </div>
          <div>
            <strong>Validate</strong>
            <span>
              Test behavior, usability, and production readiness before release.
            </span>
          </div>
        </div>
        <div className="actions">
          <Link className="action primary" href="/project-builder">
            Start a project <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link className="action outline" href="/contact">
            Talk with the team
          </Link>
        </div>
      </Reveal>
    </div>
  )
}
