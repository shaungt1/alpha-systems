"use client"

import { useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { AppWindow, BrainCircuit, Cable, CheckCheck, Cpu, Database, FlaskConical, Layers, Network, Radio, ScanLine, Workflow } from "lucide-react"

const paths = [
  { label: "Agentic AI", title: "Agentic workflow", detail: "An agent coordinates work across tools, retrieves the context it needs, and sends consequential actions for review.", nodes: [[Database, "Business context", "Approved tools and sources"], [BrainCircuit, "Agent orchestration", "Route and validate tasks"], [CheckCheck, "Governed outcome", "Review, act, and log"]] },
  { label: "AI integration", title: "AI inside existing operations", detail: "A defined integration boundary gives existing applications access to AI while preserving their permissions and workflows.", nodes: [[AppWindow, "Existing system", "Your application or workflow"], [Cable, "Integration layer", "Permissions and contracts"], [BrainCircuit, "Applied intelligence", "A model or agent capability"]] },
  { label: "Full-stack", title: "Full-stack application", detail: "Build the interface, service layer and data foundation together so the product can evolve without fragmenting.", nodes: [[AppWindow, "Product interface", "Web, mobile, or desktop"], [Layers, "Application services", "Business rules and APIs"], [Database, "Data layer", "Access and persistence"]] },
  { label: "Edge IoT", title: "On-device intelligence", detail: "Process signals close to the device and synchronize useful outcomes when connectivity allows.", nodes: [[ScanLine, "Physical input", "Camera or device signal"], [Cpu, "Edge runtime", "On-device inference"], [Radio, "Connected fleet", "Events and telemetry"]] },
  { label: "Enterprise APIs", title: "Enterprise system interconnection", detail: "Define where information comes from, what may change it, and how connected tools stay synchronized.", nodes: [[Database, "Source systems", "ERP, CRM, or legacy data"], [Network, "Integration boundary", "Contracts and validation"], [Workflow, "Business workflow", "Event-driven updates"]] },
  { label: "Prototyping", title: "Research and validation", detail: "Use a narrow prototype to answer an engineering question before investing in a full product build.", nodes: [[FlaskConical, "Hypothesis", "A question worth testing"], [Cpu, "Proof of concept", "The smallest useful build"], [CheckCheck, "Evidence", "Decide what to pursue"]] },
] as const

export function Architecture() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()
  const path = paths[active]

  return (
    <div className="glass architecture">
      <div className="arch-header"><div className="arch-title"><Workflow size={19} /><h3>Request path</h3></div><span className="example-label">Illustrative architecture</span></div>
      <div className="arch-controls">
        <div className="pills" aria-label="Architecture examples">{paths.map((item, index) => <button key={item.label} aria-pressed={index === active} onClick={() => setActive(index)}>{item.label}</button>)}</div>
        <button className="quiet-button motion-toggle" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Resume motion" : "Pause motion"}</button>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={path.label} initial={reduced ? false : { opacity: 0, filter: "blur(5px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }} exit={reduced ? {} : { opacity: 0, filter: "blur(4px)" }} transition={{ duration: reduced ? 0 : 0.2 }}>
          <div className="path-graph">
            <svg className="path-lines" viewBox="0 0 900 120" preserveAspectRatio="none" aria-hidden="true">
              <path className="track" d="M150 62 C275 62 325 10 450 10 S625 62 750 62" />
              <path className={paused ? "runner paused" : "runner"} pathLength="100" d="M150 62 C275 62 325 10 450 10 S625 62 750 62" />
            </svg>
            <ol>{path.nodes.map(([Icon, title, caption]) => <li key={title}><span className="node-icon"><Icon size={21} /></span><strong>{title}</strong><span>{caption}</span></li>)}</ol>
          </div>
          <div className="arch-detail"><strong>{path.title}</strong><p>{path.detail}</p></div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
