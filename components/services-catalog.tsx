"use client"

import { useState } from "react"
import Link from "next/link"
import { AppWindow, BrainCircuit, Cable, Cpu, FlaskConical, Lightbulb, LibraryBig, ShieldCheck, TrendingUp } from "lucide-react"
import { services } from "@/lib/site"
import { Reveal } from "@/components/reveal"

const filters = ["All capabilities", "AI & Models", "Products & Integration", "Infrastructure & Edge", "Strategy & Risk"]
const icons = {
  agents: BrainCircuit, advisory: Lightbulb, integration: Cable, software: AppWindow, edge: Cpu,
  growth: TrendingUp, knowledge: LibraryBig, governance: ShieldCheck, "fine-tuning": FlaskConical,
}

function CapabilitySteps({ title, steps }: { title: string; steps: ReadonlyArray<readonly [string, string]> }) {
  const [active, setActive] = useState(0)
  return <>
    <div className="capability-steps" role="group" aria-label={`${title} engineering steps`}>
      {steps.map(([name], index) => <button key={name} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>{name}</button>)}
    </div>
    <p className="capability-readout" aria-live="polite"><span key={active}>{steps[active][1]}</span></p>
  </>
}

export function ServicesCatalog() {
  const [filter, setFilter] = useState(filters[0])
  return (
    <>
      <div className="pills filters" role="group" aria-label="Filter capabilities">{filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
      <div className="card-grid capability-grid">
        {services.filter((service) => filter === filters[0] || filter === service.category).map((service) => {
          const Icon = icons[service.id]
          return <Reveal key={service.id} className="glass content-card service-card capability-card spectral-card">
            <article id={service.id}>
              <Icon /><p className="eyebrow">{service.category}</p><h2>{service.title}</h2><p>{service.description}</p>
              <ul>{service.items.map((item) => <li key={item}>{item}</li>)}</ul>
              <CapabilitySteps title={service.title} steps={service.steps} />
              <p><strong>Typical deliverable.</strong> {service.deliverable}</p>
              <Link className="text-link" href={`/project-builder?purpose=${service.purpose}`}>Explore in Project Builder</Link>
            </article>
          </Reveal>
        })}
      </div>
    </>
  )
}
