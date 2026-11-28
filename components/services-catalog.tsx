"use client"

import { useState } from "react"
import Link from "next/link"
import { AppWindow, BrainCircuit, Cable, Cpu, FlaskConical, Handshake, Lightbulb } from "lucide-react"
import { services } from "@/lib/site"
import { Reveal } from "@/components/reveal"

const filters = ["All services", "AI & Agents", "Software & APIs", "Edge & R&D", "Advisory"]
const icons = { agents: BrainCircuit, advisory: Lightbulb, integration: Cable, software: AppWindow, edge: Cpu, research: FlaskConical, delivery: Handshake }

export function ServicesCatalog() {
  const [filter, setFilter] = useState(filters[0])
  return (
    <>
      <div className="pills filters" aria-label="Filter services">{filters.map((item) => <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
      <div className="card-grid">
        {services.filter((service) => filter === filters[0] || filter === service.category).map((service) => {
          const Icon = icons[service.id]
          return <Reveal key={service.id} className="glass content-card service-card">
            <article id={service.id}>
              <Icon /><p className="eyebrow">{service.category}</p><h2>{service.title}</h2><p>{service.description}</p>
              <ul>{service.items.map((item) => <li key={item}>{item}</li>)}</ul>
              <p><strong>Typical deliverable.</strong> {service.deliverable}</p>
              <Link className="text-link" href={`/project-builder?purpose=${service.purpose}`}>Explore in Project Builder</Link>
            </article>
          </Reveal>
        })}
      </div>
    </>
  )
}
