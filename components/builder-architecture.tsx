import { ChevronDown } from "lucide-react"
import type { ReactNode } from "react"
import { BuilderIcon } from "@/components/builder-icons"
import type { Architecture, ArchitectureSection, Entity } from "@/lib/builder-architecture"

function ArchitectureNode({ entity, caption }: { entity: Entity; caption?: string }) {
  return <div className="architecture-branch">
    <details className="architecture-node" data-kind={entity.kind}>
      <summary>
        <span className="purpose-icon"><BuilderIcon name={entity.icon} size={17} /></span>
        <span>{caption && <small>{caption}</small>}<strong>{entity.label}</strong></span>
        <ChevronDown size={15} aria-hidden="true" />
      </summary>
      <p>{entity.definition}</p>
    </details>
    {entity.components.length > 0 && <ul className="architecture-components" aria-label={`Potential components for ${entity.label}`}>
      {entity.components.map(({ icon, label }) => <li key={label}><BuilderIcon name={icon} size={14} />{label}</li>)}
    </ul>}
  </div>
}

function ArchitectureBand({ number, title, icon, children }: { number: number; title: string; icon: string; children: ReactNode }) {
  return <section className="architecture-band">
    <h2><span className="architecture-index">{String(number).padStart(2, "0")}</span><BuilderIcon name={icon} />{title}</h2>
    {children}
  </section>
}

function ArchitectureGroup({ section }: { section: ArchitectureSection }) {
  return <div className="architecture-group">
    <h3><BuilderIcon name={section.icon} size={16} />{section.title}</h3>
    {section.entities.length ? <div className="architecture-branches">
      {section.entities.map((entity) => <ArchitectureNode key={entity.id} entity={entity} />)}
    </div> : <p className="architecture-empty">Open for discussion</p>}
  </div>
}

export function ArchitectureCanvas({ architecture }: { architecture: Architecture }) {
  const { context, purpose, sections } = architecture
  const industry = context.find(({ id }) => id === "industry")
  const idea = context.find(({ id }) => id === "idea")
  const discovery = sections.filter(({ id }) => !["planning", "resources", "constraints"].includes(id))
  const planning = sections.find(({ id }) => id === "planning")
  const requirements = sections.filter(({ id }) => id === "resources" || id === "constraints")

  return <div className="architecture-diagram" aria-label="Project architecture">
    <ArchitectureBand number={1} title="Purpose and context" icon={purpose.icon}>
      <div className="architecture-context" data-has-idea={Boolean(idea)}>
        <div className="architecture-context-main">
          {industry && <ArchitectureNode key={industry.label} entity={industry} caption="Industry" />}
          <ArchitectureNode key={purpose.id} entity={purpose} caption="Project direction" />
        </div>
        {idea && <ArchitectureNode entity={idea} />}
      </div>
    </ArchitectureBand>
    <ArchitectureBand number={2} title="Project discovery" icon="Network">
      <div className="architecture-groups">{discovery.map((section) => <ArchitectureGroup key={section.id} section={section} />)}</div>
    </ArchitectureBand>
    <ArchitectureBand number={3} title="Timeline and investment" icon="CalendarDays">
      {planning?.entities.length ? <div className="architecture-branches">
        {planning.entities.map((entity) => <ArchitectureNode key={entity.id} entity={entity} />)}
      </div> : <p className="architecture-empty">Open for discussion</p>}
    </ArchitectureBand>
    <ArchitectureBand number={4} title="Resources and special requirements" icon="ShieldCheck">
      <div className="architecture-groups">{requirements.map((section) => <ArchitectureGroup key={section.id} section={section} />)}</div>
    </ArchitectureBand>
  </div>
}
