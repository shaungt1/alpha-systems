"use client"

import { useState, type CSSProperties } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { AppWindow, BrainCircuit, Cable, ChartNoAxesColumn, CheckCheck, ClipboardCheck, Cpu, Database, FlaskConical, Layers, MessageSquareText, Network, Radio, ScanLine, ShieldCheck, Workflow, Wrench, type LucideIcon } from "lucide-react"

type Step = readonly [LucideIcon, string, string]
type Spoke = { from: number; x: number; y: number; label: string; icon: LucideIcon }
type Route = {
  label: string
  title: string
  heights: readonly number[]
  steps: readonly Step[]
  alternate?: readonly [number, number]
  positions?: readonly number[]
  path?: string
  spokes?: readonly Spoke[]
}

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
    label: "AI Integration", title: "Add AI to an Existing Workflow", heights: [115, 76, 124, 82],
    positions: [95, 335, 653, 906],
    path: "M95 115 C197 115 185 50 265 50 Q305 50 335 76 C438 169 480 178 546 153 S624 124 653 124 C752 124 808 50 863 54 Q890 55 906 82",
    spokes: [
      { from: 2, x: 574, y: 44, label: "Text model", icon: MessageSquareText },
      { from: 2, x: 788, y: 191, label: "Vision model", icon: ScanLine },
    ], steps: [
      [AppWindow, "Existing Application", "Start from the interface and permissions your team already uses."],
      [Cable, "Validate & Scope", "Validate the request against a versioned API and pass only the records the current user is allowed to see."],
      [BrainCircuit, "Run the Model", "Route text to a language model or imagery to a vision-capable model. Return a structured draft with source references."],
      [ClipboardCheck, "Return & Evaluate", "Show the draft inside the existing workflow and evaluate agreed success criteria."],
    ],
  },
  {
    label: "Full-Stack", title: "Build a Product from Interface to Release", heights: [72, 111, 63, 116],
    positions: [92, 349, 663, 907],
    path: "M92 72 H180 C242 72 239 111 295 111 H349 H470 C529 111 513 63 574 63 H663 H731 C790 63 793 116 851 116 H907",
    spokes: [
      { from: 1, x: 246, y: 191, label: "Identity", icon: ShieldCheck },
      { from: 1, x: 477, y: 192, label: "Product data", icon: Database },
    ], steps: [
      [AppWindow, "Product Interface", "Design the web, mobile, or desktop screens around a defined user task."],
      [Layers, "Application Logic", "Apply the business rules, check permissions through the identity layer, and read or write product records."],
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
    label: "Prototyping", title: "Test an Engineering Hypothesis", heights: [109, 61, 110, 68],
    positions: [93, 341, 638, 898],
    path: "M93 109 C188 109 228 61 341 61 S535 110 638 110 C755 110 803 68 898 68",
    alternate: [3, 0],
    spokes: [{ from: 2, x: 765, y: 193, label: "Experiment log", icon: Database }], steps: [
      [FlaskConical, "Define the Question", "Agree on the technical uncertainty and what evidence would resolve it."],
      [Cpu, "Build the Test Rig", "Construct the smallest prototype that exercises the unknown."],
      [ChartNoAxesColumn, "Measure the Result", "Test under representative conditions, compare with the baseline, and keep the measurements in an experiment log."],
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
  const x = route.positions ?? route.steps.map((_, index) => 83 + index * (834 / (route.steps.length - 1)))
  const height = route.spokes ? 245 : 210
  const line = route.path ?? (`M${x[0]} ${route.heights[0]} ` + x.slice(1).map((point, index) => segment(x[index], route.heights[index], point, route.heights[index + 1])).join(" "))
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
          <div className={route.spokes ? "path-graph has-spokes" : "path-graph"}>
            <svg className="path-lines" viewBox={`0 0 1000 ${height}`} preserveAspectRatio="none" aria-hidden="true">
              {branch && <path className="route-branch" d={branch} />}
              {route.spokes?.map((spoke) => <path key={spoke.label} className="route-spoke-wire"
                d={`M${x[spoke.from]} ${route.heights[spoke.from]} ${segment(x[spoke.from], route.heights[spoke.from], spoke.x, spoke.y)}`} />)}
              <path className="track" d={line} />
              <path className={paused ? "runner paused" : "runner"} pathLength="100" d={line} />
              {x.map((point, index) => <circle key={point} cx={point} cy={route.heights[index]} r={26} className="route-reticle" />)}
            </svg>
            <ol aria-label={route.title}>
              {route.steps.map(([Icon, title], index) => <li key={title} style={{ "--route-x": `${x[index] / 10}%`, "--route-y": `${route.heights[index] / height * 100}%` } as CSSProperties}>
                <button type="button" aria-pressed={checkpoint === index} onClick={() => setCheckpoint(index)}><span className="node-icon"><Icon size={19} /></span><span className="route-node-label">{title}</span></button>
              </li>)}
            </ol>
            {route.spokes && <ul className="route-spokes" aria-label="Connected systems">
              {route.spokes.map(({ from, x, y, label, icon: Icon }) => <li key={label} style={{ "--route-x": `${x / 10}%`, "--route-y": `${y / height * 100}%` } as CSSProperties}>
                <Icon size={14} aria-hidden="true" /><span className="route-spoke-origin">{route.steps[from][1]}: </span>{label}
              </li>)}
            </ul>}
          </div>
          <div className="arch-detail" aria-live="polite"><span className="example-label">Step {checkpoint + 1} of {route.steps.length}</span><strong>{route.steps[checkpoint][1]}</strong><p>{route.steps[checkpoint][2]}</p></div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
