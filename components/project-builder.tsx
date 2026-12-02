"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Boxes, BrainCircuit, CalendarDays, ChartNoAxesCombined, Check, CircleHelp, Cpu, FileDown, Handshake, Layers, Lightbulb, Mail, MessageSquare, Microscope, Network, Phone, ShieldCheck, Workflow } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { mailDraft } from "@/components/inquiry-form"
import { NdaRequest } from "@/components/nda-request"
import { BlueprintCapture } from "@/components/blueprint-capture"
import { company, contact } from "@/lib/site"
import { compileBrief, discovery, downloadFile, draftKey, initialSteps, newIntake, toggleChoice, type BlueprintStep, type Intake, type Item, type Parameters } from "@/lib/project-builder"

const Canvas = dynamic(() => import("./blueprint-canvas").then((module) => module.BlueprintCanvas), { ssr: false, loading: () => <div className="canvas-loading">Loading diagram…</div> })
const icons = { Boxes, BrainCircuit, ChartNoAxesCombined, Cpu, Handshake, Layers, Lightbulb, Microscope, Workflow }
const stageLabels = ["Purpose", "Project Discovery", "Project Parameters"]
const headings = [
  "Your vision. Engineered.",
  "What can we help you with?",
  "Tell us what you want to explore.",
  "Let’s establish a few project details.",
  "Your solution blueprint",
  "Connect & export",
]
const viewLabels = ["Diagram", "Workflow", "Roadmap", "Project brief"] as const
type View = (typeof viewLabels)[number]
const bookingUrl = contact.booking

export function ProjectBuilderEntry() {
  const search = useSearchParams()
  return <ProjectBuilder key={search.get("purpose") ?? ""} suggested={search.get("purpose") ?? ""} resumeExport={search.get("resume") === "export"} />
}

function ChoiceButtons({ options, selected, select }: { options: Item[]; selected: string[]; select: (id: string) => void }) {
  return <div className="choice-list">{options.map((option) => <button key={option.id} type="button" aria-pressed={selected.includes(option.id)} onClick={() => select(option.id)}>{selected.includes(option.id) && <Check size={15} />}{option.label}</button>)}</div>
}

function StageHeading({ stage }: { stage: number }) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (stage > 0) title.current?.focus()
  }, [stage])
  return <h1 ref={title} tabIndex={-1}>{headings[stage]}</h1>
}

function SelectField({ label, value, setValue, options }: { label: string; value: string; setValue: (value: string) => void; options: Item[] }) {
  return <label>{label}<select value={value} onChange={(event) => setValue(event.target.value)}><option value="">Choose if applicable</option>{options.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}</select></label>
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="glass builder-panel"><h2>{title}</h2>{children}</section>
}

const pendingKey = "alpha-builder-pending"
type Pending = { intake: Intake; steps: BlueprintStep[]; diagram: string | null }

/** Returning from "Continue with Google": restore the blueprint so the download dialog can reopen. */
function takePending(resumeExport: boolean): Pending | null {
  if (!resumeExport || typeof window === "undefined") return null
  try {
    const raw = sessionStorage.getItem(pendingKey)
    sessionStorage.removeItem(pendingKey)
    const saved = raw ? (JSON.parse(raw) as Pending) : null
    return saved && discovery.branches.some(({ id }) => id === saved.intake?.purpose) ? saved : null
  } catch { return null }
}

function ProjectBuilder({ suggested, resumeExport }: { suggested: string; resumeExport: boolean }) {
  const [pending] = useState(() => takePending(resumeExport))
  const [stage, setStage] = useState(pending ? 5 : 0)
  const [intake, setIntake] = useState(() => pending?.intake ?? newIntake(discovery.branches.some((branch) => branch.id === suggested) ? suggested : ""))
  const [expanded, setExpanded] = useState<string[]>([])
  const [steps, setSteps] = useState<BlueprintStep[]>(() => pending?.steps ?? [])
  const [view, setView] = useState<View>("Diagram")
  const [locked, setLocked] = useState(false)
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState("")
  const [newStep, setNewStep] = useState("")
  const [diagram, setDiagram] = useState<string | null>(() => pending?.diagram ?? null)
  const autoCapture = Boolean(pending)
  const qr = useRef<SVGSVGElement>(null)
  const reduced = useReducedMotion()
  const branch = discovery.branches.find(({ id }) => id === intake.purpose)
  const brief = branch && compileBrief(branch, intake)
  const params = intake.parameters
  const today = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())
  const invalidDeadline = Boolean(params.deadline && params.deadline < today)

  function rememberForGoogle() {
    try { sessionStorage.setItem(pendingKey, JSON.stringify({ intake, steps, diagram })) }
    catch { try { sessionStorage.setItem(pendingKey, JSON.stringify({ intake, steps, diagram: null })) } catch {} }
  }

  async function exportStage() {
    const flow = document.querySelector<HTMLElement>(".react-flow")
    if (flow) {
      try {
        const { toPng } = await import("html-to-image")
        setDiagram(await toPng(flow, { backgroundColor: "#07111c", pixelRatio: 1.5, cacheBust: true }))
      } catch { setDiagram(null) }
    }
    go(5)
  }

  function go(next: number) {
    setStatus("")
    setStage(next)
  }

  function choosePurpose(purpose: string) {
    if (purpose === intake.purpose) return
    setIntake(newIntake(purpose))
    setExpanded([])
  }

  function choose(group: string, id: string) {
    setIntake((current) => ({ ...current, choices: { ...current.choices, [group]: toggleChoice(current.choices[group] ?? [], id) } }))
  }

  function parameter<K extends keyof Parameters>(key: K, value: Parameters[K]) {
    setIntake((current) => ({ ...current, parameters: { ...current.parameters, [key]: value } }))
  }

  function generate() {
    if (!branch || invalidDeadline) return
    setSteps(initialSteps(branch))
    setLocked(false)
    setView("Diagram")
    go(4)
  }

  function saveDraft() {
    try {
      const choices = Object.fromEntries(Object.entries(intake.choices).filter(([key]) => !key.endsWith(":custom")))
      localStorage.setItem(draftKey, JSON.stringify({ ...intake, notes: "", choices }))
      setStatus("Selections saved on this device.")
    } catch { setStatus("This browser could not save the draft.") }
  }

  function resumeDraft() {
    try {
      const raw = localStorage.getItem(draftKey)
      if (!raw) { setStatus("There’s no saved draft on this device."); return }
      const saved: Intake = JSON.parse(raw)
      const match = discovery.branches.find(({ id }) => saved.purpose === id)
      if (!match || !saved.parameters || !saved.choices) throw new Error("Invalid draft")
      setIntake({ ...saved, notes: "" })
      go(2)
    } catch { setStatus("The saved draft could not be opened. You can start a new project.") }
  }

  function clearDraft() {
    try { localStorage.removeItem(draftKey); setStatus("Saved draft cleared.") }
    catch { setStatus("This browser could not clear the draft.") }
  }

  function alterStep(index: number, direction: number) {
    const target = index + direction
    if (locked || target < 0 || target >= steps.length) return
    setSteps((current) => current.map((step, position) => {
      if (position === index || position === target) {
        const swap = current[position === index ? target : index]
        return { ...swap, x: step.x, y: step.y }
      }
      return step
    }))
  }

  function summaryText() {
    if (!brief) return ""
    return ["Alpha Systems | α1 Project Builder", "Preliminary solution blueprint", brief.purpose,
      ...brief.groups.map((group) => `${group.question} ${group.options.join(", ")}`),
      ...(brief.industry ? [`Industry: ${brief.industry}`] : []),
      `Conceptual workflow: ${steps.map((step) => step.label).join(" → ")}`,
      "Proposed roadmap:", ...brief.roadmap.map((item) => `- ${item}`),
      `Open questions: ${brief.openQuestions}`,
      ...(brief.parameters.start ? [`Preferred start: ${brief.parameters.start}`] : []),
      ...(brief.parameters.targetCompletion ? [`Target completion: ${brief.parameters.targetCompletion}`] : []),
      ...(brief.parameters.resources.length ? [`Available resources: ${brief.parameters.resources.join(", ")}`] : []),
      ...(brief.parameters.requirements.length ? [`Special requirements: ${brief.parameters.requirements.join(", ")}`] : []),
      ...(brief.notes ? [`Notes: ${brief.notes}`] : []),
    ].join("\n")
  }

  return (
    <section className="builder-surface">
      <div className="shell builder-main">
        <div className="builder-top"><p className="eyebrow">α1 Project Builder</p><NdaRequest source="Project Builder"><ShieldCheck size={17} /> NDA & help</NdaRequest></div>
        {stage >= 1 && stage <= 3 && <ol className="stepper" aria-label="Planning progress">{stageLabels.map((label, index) => <li key={label} aria-current={stage === index + 1 ? "step" : undefined}>{stage > index + 1 ? <button onClick={() => go(index + 1)}><Check size={17} />{label}</button> : <span><b>{index + 1}</b>{label}</span>}</li>)}</ol>}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={stage}
            initial={reduced ? false : { opacity: 0, filter: "blur(5px)", transform: "translateY(8px)" }}
            animate={{ opacity: 1, filter: "blur(0px)", transform: "translateY(0px)" }}
            exit={reduced ? {} : { opacity: 0, filter: "blur(4px)", transform: "translateY(-4px)", transition: { duration: 0.14 } }}
            transition={{ duration: reduced ? 0 : 0.26 }}>
            <StageHeading stage={stage} />
            {stage === 0 && <>
              <p className="builder-lead">Turn your idea into a preliminary solution blueprint. Select what you need, see how the pieces could fit together, and take a plan into your first engineering conversation.</p>
              <div className="card-grid trio builder-benefits">
                <div className="glass content-card"><Lightbulb /><h3>Define your idea</h3><p>Start with one goal and explore relevant capabilities.</p></div>
                <div className="glass content-card"><Network /><h3>Explore a solution</h3><p>See a conceptual workflow you can refine.</p></div>
                <div className="glass content-card"><FileDown /><h3>Take your plan</h3><p>Sign up to receive your blueprint by email and download your copy.</p></div>
              </div>
              <div className="glass privacy-note"><ShieldCheck size={22} /><div><strong>You control what you share.</strong><p>Keep confidential material, credentials, and sensitive personal data out of this experience. <NdaRequest source="Project Builder" className="text-link">Request an NDA</NdaRequest> before sharing protected information.</p></div></div>
              <div className="actions builder-actions"><button className="action primary" onClick={() => go(1)}>Start building my project</button><button className="action outline" onClick={resumeDraft}>Resume saved draft</button><button className="quiet-button" onClick={clearDraft}>Clear saved draft</button></div>
            </>}
            {stage === 1 && <>
              <p className="builder-lead">Choose the direction that best matches what you want to accomplish.</p>
              <div className="purpose-grid">{discovery.branches.map((option) => {
                const Icon = icons[option.icon as keyof typeof icons] ?? CircleHelp
                return <button className="glass purpose-card" key={option.id} aria-pressed={option.id === intake.purpose} onClick={() => choosePurpose(option.id)}>
                  <span className="purpose-icon"><Icon size={23} /></span><strong>{option.label}</strong><span>{option.description}</span>
                  {option.id === intake.purpose && <Check className="selection-check" size={19} />}
                </button>
              })}</div>
              <div className="builder-actions spread"><button className="action outline" onClick={() => go(0)}>Back</button><button className="action primary" disabled={!branch} onClick={() => go(2)}>Continue</button></div>
            </>}
            {stage === 2 && branch && <>
              <p className="builder-lead">{branch.label}. Every field on this step is optional.</p>
              <div className="discovery-layout">
                <div className="stacked">
                  {branch.groups.map((group) => {
                    const isExpanded = expanded.includes(group.id)
                    const chosen = intake.choices[group.id] ?? []
                    return <Panel key={group.id} title={group.question}>
                      <ChoiceButtons options={isExpanded ? group.options : group.options.filter((option, index) => index < group.initialVisible || chosen.includes(option.id))} selected={chosen} select={(id) => choose(group.id, id)} />
                      {group.options.length > group.initialVisible && <button className="text-link" aria-expanded={isExpanded} onClick={() => setExpanded((current) => isExpanded ? current.filter((id) => id !== group.id) : [...current, group.id])}>{isExpanded ? "Show fewer options" : "Show all options"}</button>}
                      <div className="fallback-choices"><ChoiceButtons options={discovery.fallbacks} selected={chosen} select={(id) => choose(group.id, id)} /></div>
                      {chosen.includes("other") && <label>Specify another option <Input maxLength={130} value={intake.choices[`${group.id}:custom`]?.[0] ?? ""} onChange={(event) => setIntake((current) => ({ ...current, choices: { ...current.choices, [`${group.id}:custom`]: [event.target.value] } }))} /></label>}
                    </Panel>
                  })}
                  <Panel title="Context & notes">
                    <SelectField label="Industry" value={intake.industry} setValue={(industry) => setIntake((current) => ({ ...current, industry }))} options={discovery.industries} />
                    <label>Optional concept notes <Textarea maxLength={1200} value={intake.notes} onChange={(event) => setIntake((current) => ({ ...current, notes: event.target.value }))} placeholder="What would a useful outcome look like?" /></label>
                  </Panel>
                </div>
                <aside className="glass builder-panel summary"><h2>Your project so far</h2><p>{branch.label}</p>{brief?.groups.length ? brief.groups.map((group) => <div key={group.question}><strong>{group.question}</strong><ul className="builder-list">{group.options.map((option, index) => <li key={`${option}-${index}`}>{option}</li>)}</ul></div>) : <p>Your selections will appear here.</p>}<button className="quiet-button" onClick={saveDraft}>Save selections on this device</button></aside>
              </div>
              <div className="builder-actions spread"><button className="action outline" onClick={() => go(1)}>Back</button><button className="action primary" onClick={() => go(3)}>Continue</button></div>
            </>}
            {stage === 3 && branch && <>
              <p className="builder-lead">These preferences help us prepare the right approach. You can leave any of them open.</p>
              <div className="card-grid">
                <Panel title="Timeline"><SelectField label="When would you like to begin?" value={params.timeline} setValue={(value) => parameter("timeline", value)} options={discovery.parameters.timeline.map((label) => ({ label, id: label }))} />
                <label>Target completion (optional)<Input type="date" value={params.deadline} onChange={(event) => parameter("deadline", event.target.value)} min={today} aria-invalid={invalidDeadline} aria-describedby={invalidDeadline ? "deadline-error" : undefined} /></label>{invalidDeadline && <p id="deadline-error" className="field-error">Choose today or a future date.</p>}</Panel>
                <Panel title="Resources"><p>What do you already have available?</p><ChoiceButtons options={[...branch.resources, { id: "none", label: "None Yet" }, ...discovery.fallbacks.filter((option) => option.id !== "na")]} selected={params.resources} select={(id) => parameter("resources", toggleChoice(params.resources, id))} />{params.resources.includes("other") && <label>Other resources <Input maxLength={130} value={intake.choices["resources:custom"]?.[0] ?? ""} onChange={(event) => setIntake((current) => ({ ...current, choices: { ...current.choices, "resources:custom": [event.target.value] } }))} /></label>}</Panel>
                <Panel title="Investment"><SelectField label="Anticipated investment (USD)" value={params.investment} setValue={(value) => parameter("investment", value)} options={discovery.parameters.investment} /><p>These ranges help guide discussion.</p></Panel>
                <Panel title="Special requirements"><p>Is there anything we should account for?</p><ChoiceButtons options={[...branch.constraints, { id: "none", label: "None Known" }, ...discovery.fallbacks.filter((option) => option.id !== "na")]} selected={params.constraints} select={(id) => parameter("constraints", toggleChoice(params.constraints, id))} />{params.constraints.includes("other") && <label>Other requirements <Input maxLength={130} value={intake.choices["constraints:custom"]?.[0] ?? ""} onChange={(event) => setIntake((current) => ({ ...current, choices: { ...current.choices, "constraints:custom": [event.target.value] } }))} /></label>}</Panel>
              </div>
              <div className="builder-actions spread"><button className="action outline" onClick={() => go(2)}>Back</button><button className="action primary" disabled={invalidDeadline} onClick={generate}>Generate my project plan</button></div>
            </>}
            {stage === 4 && brief && <>
              <p className="builder-lead">{brief.purpose}. This conceptual plan gives us a starting point for engineering discovery.</p>
              <div className="glass workspace">
                <div className="workspace-toolbar"><div className="pills" aria-label="Blueprint views">{viewLabels.map((item) => <button key={item} aria-pressed={view === item} onClick={() => setView(item)}>{item}</button>)}</div>
                  <button className="quiet-button" aria-pressed={locked} onClick={() => setLocked((value) => !value)}>{locked ? "Unlock blueprint" : "Lock blueprint"}</button>
                </div>
                {view === "Diagram" && <><Canvas steps={steps} setSteps={setSteps} locked={locked} paused={paused || !!reduced} /><div className="canvas-caption"><span>Drag nodes to arrange them, or use Workflow to edit the order.</span>{!reduced && <button className="quiet-button" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>{paused ? "Resume motion" : "Pause motion"}</button>}</div></>}
                {view === "Workflow" && <div className="workspace-pane"><ol className="workflow-list">{steps.map((step, index) => <li key={step.id}><Input aria-label={`Step ${index + 1}`} disabled={locked} maxLength={100} value={step.label} onChange={(event) => setSteps((current) => current.map((item) => item.id === step.id ? { ...item, label: event.target.value } : item))} /><button className="quiet-button" disabled={locked || index === 0} onClick={() => alterStep(index, -1)} aria-label={`Move step ${index + 1} up`}>Up</button><button className="quiet-button" disabled={locked || index === steps.length - 1} onClick={() => alterStep(index, 1)} aria-label={`Move step ${index + 1} down`}>Down</button><button className="quiet-button" disabled={locked || steps.length === 1} onClick={() => setSteps((current) => current.filter((item) => item.id !== step.id))} aria-label={`Remove step ${index + 1}`}>Remove</button></li>)}</ol><div className="add-step"><Input aria-label="New step name" maxLength={100} placeholder="Name a new step" value={newStep} disabled={locked} onChange={(event) => setNewStep(event.target.value)} /><button className="action outline" disabled={locked || !newStep.trim() || steps.length >= 12} onClick={() => { setSteps((current) => [...current, { id: crypto.randomUUID(), label: newStep.trim(), x: 24 + (current.length % 3) * 245, y: 40 + Math.floor(current.length / 3) * 125 }]); setNewStep("") }}>Add step</button></div></div>}
                {view === "Roadmap" && <div className="workspace-pane"><ol className="roadmap">{brief.roadmap.map((item) => <li key={item}>{item}</li>)}</ol></div>}
                {view === "Project brief" && <div className="workspace-pane"><h2>Planning summary</h2><pre>{summaryText()}</pre></div>}
              </div>
              <div className="builder-actions spread"><button className="action outline" onClick={() => go(3)}>Back to parameters</button><button className="action primary" onClick={exportStage}>Connect & export</button></div>
            </>}
            {stage === 5 && brief && <>
              <p className="builder-lead">Your blueprint is ready. Download it as a branded PDF — we’ll email you a copy and our engineers can walk through it with you.</p>
              <div className="card-grid">
                <Panel title="Take your blueprint">
                  <p>Get a polished PDF of your plan{diagram ? ", including your solution diagram" : ""}, or export the raw data.</p>
                  <div className="actions"><BlueprintCapture autoOpen={autoCapture} onBeforeGoogle={rememberForGoogle} payload={() => ({ brief, steps: steps.map((step) => step.label), diagram })} /><button className="action outline" onClick={() => downloadFile("alpha-project-brief.txt", summaryText(), "text/plain;charset=utf-8")}>Text brief</button><button className="quiet-button" onClick={() => downloadFile("alpha-project-blueprint.json", JSON.stringify({ version: 1, ...brief, steps }, null, 2), "application/json")}>Export JSON</button></div>
                </Panel>
                <Panel title="Talk through the plan">
                  <p>Booking a time is the fastest way to review your blueprint with us. If you prefer, text, call, or email instead.</p>
                  <a className="action primary" href={bookingUrl} target="_blank" rel="noreferrer"><CalendarDays size={17} /> Choose a time</a>
                  <div className="contact-methods" aria-label="Other contact options">
                    <a className="action outline" href={company.textHref}><MessageSquare size={17} /> Text us</a>
                    <a className="action outline" href={company.phoneHref}><Phone size={17} /> Call {company.phone}</a>
                    <a className="action outline" href={mailDraft(contact.briefings, "α1 Project Builder consultation", `Hi Alpha Systems,\n\nI’d like to discuss a project in this area: ${brief.purpose}.\n`)}><Mail size={17} /> Email us</a>
                    <Link className="quiet-button" href="/contact">View all contact options</Link>
                  </div>
                  <details className="contact-qr"><summary>Scan to schedule on your phone</summary><QRCodeSVG value={bookingUrl} marginSize={4} size={154} ref={qr} title="Schedule an Alpha Systems project consultation" /><div className="actions"><a className="text-link" href={bookingUrl} target="_blank" rel="noreferrer">Open scheduling calendar</a><button className="quiet-button" onClick={() => { if (qr.current) downloadFile("alpha-systems-schedule.svg", new XMLSerializer().serializeToString(qr.current), "image/svg+xml") }}>Download QR</button></div></details>
                </Panel>
              </div>
              <div className="builder-actions spread"><button className="action outline" onClick={() => go(4)}>Back to blueprint</button><button className="quiet-button" onClick={saveDraft}>Save selections on this device</button></div>
            </>}
          </motion.div>
        </AnimatePresence>
        <p className="builder-status" role="status">{status}</p>
      </div>
    </section>
  )
}
