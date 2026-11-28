"use client"

import { useState, type CSSProperties } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { AppWindow, BrainCircuit, Cable, ChartNoAxesColumn, CheckCheck, ClipboardCheck, Cpu, Database, FlaskConical, Layers, Network, Radio, ScanLine, ShieldCheck, Workflow, Wrench, type LucideIcon } from "lucide-react"

type Step = readonly [LucideIcon, string, string]
type Route = { label: string; title: string; heights: readonly number[]; steps: readonly Step[]; alternate?: readonly [number, number] }

const routes: readonly Route[] = [
  {
    label: "Agentic AI", title: "Resolve a Support Request", heights: [95, 47, 111, 51, 89], alternate: [3, 1], steps: [
      [AppWindow, "Request In", "A customer asks about an invoice. The existing support portal provides the request and account context."],
      [BrainCircuit, "Route the Task", "Identify the intent and choose an approved route for invoice lookup."],
      [Database, "Retrieve Evidence", "Read the permitted invoice records and attach the relevant source details."],
      [ShieldCheck, "Review the Action", "Send uncertain answers or proposed account changes to a human. Return a rejected draft for revision."],
      [CheckCheck, "Answer & Record", "Return the approved answer and record which sources and tools supported it."],
    ],
  },
  {
    label: "AI Integration", title: "Add AI to an Existing Workflow", heights: [90, 90, 48, 48, 100], steps: [
      [AppWindow, "Existing Application", "Start from the interface and permissions your team already uses."],
      [Cable, "API Boundary", "Translate the application’s request into a versioned, validated contract."],
      [ShieldCheck, "Scope the Context", "Pass the records the current user is allowed to see."],
      [BrainCircuit, "Run the Model", "Generate a structured draft with source references."],
      [ClipboardCheck, "Return & Evaluate", "Show the draft inside the existing workflow and evaluate agreed success criteria."],
    ],
  },
  {
    label: "Full-Stack", title: "Build a Product from Interface to Release", heights: [49, 79, 109, 109, 79, 49], steps: [
      [AppWindow, "Product Interface", "Design the web, mobile, or desktop screens around a defined user task."],
      [ShieldCheck, "Identity & Permissions", "Decide who can sign in, read records, and make changes."],
      [Layers, "Application Logic", "Encode the business rules and expose testable service boundaries."],
      [Database, "Data Model", "Persist the records, constraints, and history the product depends on."],
      [CheckCheck, "Release Checks", "Test workflows, accessibility, and recovery before the release."],
      [ChartNoAxesColumn, "Operate & Improve", "Observe real usage and errors, then prioritize improvements."],
    ],
  },
  {
    label: "Edge IoT", title: "Detect and Report an Event from the Edge", heights: [106, 69, 41, 72, 100], alternate: [3, 4], steps: [
      [ScanLine, "Capture the Signal", "Read a frame or sensor sample close to the equipment."],
      [Cpu, "Infer on the Device", "Run a compact model on local hardware and keep working offline."],
      [Wrench, "Filter the Event", "Filter weak or duplicate detections before they reach the fleet."],
      [Database, "Buffer Locally", "Queue useful events and retry when connectivity returns."],
      [Radio, "Synchronize the Fleet", "Deliver events and device health to the operator’s dashboard."],
    ],
  },
  {
    label: "Enterprise APIs", title: "Connect Two Systems Without Replacing Them", heights: [45, 104, 104, 50], steps: [
      [Database, "Source System", "Read the customer, order, or operational event from the system of record."],
      [Cable, "Normalize the Contract", "Validate inputs and reconcile the fields that differ between systems."],
      [Network, "Route the Event", "Deliver through a controlled integration boundary with retry and audit behavior."],
      [Workflow, "Update the Workflow", "Apply the update and expose failures an operator can resolve."],
    ],
  },
  {
    label: "Prototyping", title: "Test an Engineering Hypothesis", heights: [94, 48, 48, 104], alternate: [3, 0], steps: [
      [FlaskConical, "Define the Question", "Agree on the technical uncertainty and what evidence would resolve it."],
      [Cpu, "Build the Test Rig", "Construct the smallest prototype that exercises the unknown."],
      [ChartNoAxesColumn, "Measure the Result", "Test under representative conditions and compare with the baseline."],
      [CheckCheck, "Decide the Next Move", "Use the findings to commit, revise the hypothesis, or stop."],
    ],
  },
]

function segment(x: number, y: number, nextX: number, nextY: number) {
  const midpoint = (x + nextX) / 2
  return `C${midpoint} ${y} ${midpoint} ${nextY} ${nextX} ${nextY}`
}

export function Architecture() {
  const [active, setActive] = useState(0)
  const [checkpoint, setCheckpoint] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()
  const route = routes[active]
  const x = route.steps.map((_, index) => 83 + index * (834 / (route.steps.length - 1)))
  const line = `M${x[0]} ${route.heights[0]} ` + x.slice(1).map((point, index) => segment(x[index], route.heights[index], point, route.heights[index + 1])).join(" ")
  const branch = route.alternate && (() => {
    const [from, to] = route.alternate
    return `M${x[from]} ${route.heights[from]} C${x[from]} 149 ${x[to]} 154 ${x[to]} ${route.heights[to]}`
  })()

  return (
    <div className="glass architecture">
      <div className="arch-header"><div className="arch-title"><Workflow size={19} /><h3>Request Path</h3></div><span className="example-label">Illustrative Workflows</span></div>
      <div className="arch-controls">
        <div className="pills" role="group" aria-label="Architecture examples">{routes.map((item, index) => <button key={item.label} type="button" aria-pressed={index === active} onClick={() => { setActive(index); setCheckpoint(0) }}>{item.label}</button>)}</div>
        <button type="button" className="quiet-button motion-toggle" aria-label={paused ? "Resume path motion" : "Pause path motion"} onClick={() => setPaused(!paused)}>{paused ? "Resume Motion" : "Pause Motion"}</button>
      </div>
      <h4 className="route-title">{route.title}</h4>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={route.label} initial={reduced ? false : { opacity: 0, filter: "blur(5px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }} exit={reduced ? undefined : { opacity: 0, filter: "blur(4px)" }} transition={{ duration: reduced ? 0 : 0.18 }}>
          <div className="path-graph">
            <svg className="path-lines" viewBox="0 0 1000 210" preserveAspectRatio="none" aria-hidden="true">
              {branch && <path className="route-branch" d={branch} />}
              <path className="track" d={line} />
              <path className={paused ? "runner paused" : "runner"} pathLength="100" d={line} />
              {x.map((point, index) => <circle key={point} cx={point} cy={route.heights[index]} r={26} className="route-reticle" />)}
            </svg>
            <ol aria-label={route.title}>
              {route.steps.map(([Icon, title], index) => <li key={title} style={{ "--route-x": `${x[index] / 10}%`, "--route-y": `${route.heights[index] / 2.1}%` } as CSSProperties}>
                <button type="button" aria-pressed={checkpoint === index} onClick={() => setCheckpoint(index)}><span className="node-icon"><Icon size={19} /></span><span className="route-node-label">{title}</span></button>
              </li>)}
            </ol>
          </div>
          <div className="arch-detail" aria-live="polite"><span className="example-label">Step {checkpoint + 1} of {route.steps.length}</span><strong>{route.steps[checkpoint][1]}</strong><p>{route.steps[checkpoint][2]}</p></div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
