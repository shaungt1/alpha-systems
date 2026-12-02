import { ArrowRight, GitBranch } from "lucide-react"
import { BuilderIcon } from "@/components/builder-icons"
import type { WorkflowPhase } from "@/lib/builder-review"

export function BuilderWorkflow({ purpose, industry, phases }: { purpose: string; industry: string; phases: WorkflowPhase[] }) {
  return <section className="builder-delivery" aria-labelledby="builder-delivery-heading">
    <header>
      <div>
        <h2 id="builder-delivery-heading">How we’d deliver your project</h2>
        <p>{purpose}. We’ll confirm the scope and milestones with you before work begins.</p>
      </div>
      {industry && <span className="delivery-industry"><BuilderIcon name="Building2" size={17} />{industry}</span>}
    </header>
    <ol className="delivery-phases">
      {phases.map((phase, index) => <li key={phase.title} className="delivery-phase">
        <div className="delivery-card">
          <div className="delivery-marker"><span className="purpose-icon"><BuilderIcon name={phase.icon} size={22} /></span><span>{String(index + 1).padStart(2, "0")}</span></div>
          <h3>{phase.title}</h3>
          <p>{phase.description}</p>
          {index < phases.length - 1 && <ArrowRight className="delivery-arrow" size={19} aria-hidden="true" />}
        </div>
        <ul className="delivery-activities">
          {phase.activities.map((activity) => <li key={activity}><GitBranch size={14} aria-hidden="true" />{activity}</li>)}
        </ul>
      </li>)}
    </ol>
  </section>
}
