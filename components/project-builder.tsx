"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CalendarDays, Check, FileDown, Lightbulb, Mail, MessageSquare, Network, Phone, ShieldCheck } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { mailDraft } from "@/components/inquiry-form"
import { NdaRequest } from "@/components/nda-request"
import { BlueprintCapture } from "@/components/blueprint-capture"
import { BuilderSchematic } from "@/components/builder-schematic"
import { BuilderIcon } from "@/components/builder-icons"
import { BuilderPanel, IndustryField, OptionGrid, SectionPreferences } from "@/components/builder-fields"
import { company, contact } from "@/lib/site"
import { compileBrief, discovery, downloadFile, draftKey, initialSteps, newIntake, restoreIntake, toggleChoice, type BlueprintStep, type Intake, type Parameters } from "@/lib/project-builder"
import { composeArchitecture, durationLabel, investmentPreferences, investmentRanges, noConstraints, noResources, planningError, startWindows, type Entity } from "@/lib/builder-architecture"

const Canvas = dynamic(() => import("./blueprint-canvas").then((module) => module.BlueprintCanvas), { ssr: false, loading: () => <div className="canvas-loading">Loading diagram…</div> })
const ArchitectureCanvas = dynamic(() => import("./builder-architecture").then((module) => module.ArchitectureCanvas), { ssr: false, loading: () => <div className="canvas-loading">Loading architecture…</div> })
const stageLabels = ["Purpose", "Project Discovery", "Timeline and Investment", "Resources and Special Requirements"]
const headings = [
  "Your vision. Engineered.",
  "What can we help you with?",
  "Tell us what you want to explore.",
  "Set your planning preferences.",
  "What should we account for?",
  "Your solution blueprint",
  "Connect & export",
]
const viewLabels = ["Architecture", "Workflow diagram", "Workflow", "Roadmap", "Project brief"] as const
type View = (typeof viewLabels)[number]
const bookingUrl = contact.booking

export function ProjectBuilderEntry() {
  const search = useSearchParams()
  const signInFailed = search.get("signin") === "failed"
  return <ProjectBuilder key={search.get("purpose") ?? ""} suggested={search.get("purpose") ?? ""} resumeExport={search.get("resume") === "export" || signInFailed} signInFailed={signInFailed} />
}

function StageHeading({ stage }: { stage: number }) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (stage > 0) title.current?.focus()
  }, [stage])
  return <h1 ref={title} tabIndex={-1}>{headings[stage]}</h1>
}

function EntityDetails({ entity }: { entity: Entity }) {
  return <div className="brief-entity">
    <span className="purpose-icon"><BuilderIcon name={entity.icon} /></span>
    <div><h3>{entity.label}</h3><p>{entity.definition}</p>
      {entity.components.length > 0 && <p className="brief-components">Potential components · {entity.components.map(({ label }) => label).join(", ")}</p>}
    </div>
  </div>
}

const pendingKey = "alpha-builder-pending"
type Pending = { intake: Intake; steps: BlueprintStep[] }

/** Returning from "Continue with Google": restore the blueprint so the download dialog can reopen. */
function takePending(resumeExport: boolean): Pending | null {
  if (!resumeExport || typeof window === "undefined") return null
  try {
    const raw = sessionStorage.getItem(pendingKey)
    const saved = raw ? (JSON.parse(raw) as Pending) : null
    return saved && discovery.branches.some(({ id }) => id === saved.intake?.purpose) ? { ...saved, intake: restoreIntake(saved.intake) } : null
  } catch { return null }
}

function ProjectBuilder({ suggested, resumeExport, signInFailed }: { suggested: string; resumeExport: boolean; signInFailed: boolean }) {
  const [pending] = useState(() => takePending(resumeExport))
  const [stage, setStage] = useState(pending ? 6 : 0)
  const [intake, setIntake] = useState(() => pending?.intake ?? newIntake(discovery.branches.some((branch) => branch.id === suggested) ? suggested : ""))
  const [sheetOpen, setSheetOpen] = useState<boolean | null>(null)
  const [sheetExpanded, setSheetExpanded] = useState(false)
  const sheetToggle = useRef<HTMLButtonElement>(null)
  const [steps, setSteps] = useState<BlueprintStep[]>(() => pending?.steps ?? [])
  const [view, setView] = useState<View>("Architecture")
  const [locked, setLocked] = useState(false)
  const [paused, setPaused] = useState(false)
  const [replay, setReplay] = useState(0)
  const [status, setStatus] = useState("")
  const [newStep, setNewStep] = useState("")
  const [exportReady, setExportReady] = useState(false)
  const autoCapture = Boolean(pending)
  const qr = useRef<SVGSVGElement>(null)
  const reduced = useReducedMotion()
  const branch = discovery.branches.find(({ id }) => id === intake.purpose)
  const brief = branch && compileBrief(branch, intake)
  const architecture = useMemo(() => branch && composeArchitecture(branch, intake), [branch, intake])
  const params = intake.parameters
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())
  const scheduleError = planningError(params, today)
  const showSheet = stage >= 1 && stage <= 4
  const motionPaused = paused || !!reduced

  useEffect(() => {
    if (pending) sessionStorage.removeItem(pendingKey)
  }, [pending])

  function rememberForGoogle() {
    try {
      sessionStorage.setItem(pendingKey, JSON.stringify({ intake, steps }))
      return true
    } catch {
      return false
    }
  }

  function go(next: number) {
    setStatus("")
    if (next === 2 && stage < 2) setSheetOpen((current) => current ?? true)
    setStage(next)
  }

  function choosePurpose(purpose: string) {
    if (purpose === intake.purpose) return
    setIntake(newIntake(purpose))
    setSteps([])
  }

  function choose(group: string, id: string) {
    setIntake((current) => ({ ...current, choices: { ...current.choices, [group]: toggleChoice(current.choices[group] ?? [], id) } }))
  }

  function parameter<K extends keyof Parameters>(key: K, value: Parameters[K]) {
    setIntake((current) => ({ ...current, parameters: { ...current.parameters, [key]: value } }))
  }

  function custom(section: string, value: string) {
    setIntake((current) => ({ ...current, choices: { ...current.choices, [`${section}:custom`]: [value] } }))
  }

  function closeSheet() {
    setSheetOpen(false)
    setSheetExpanded(false)
    sheetToggle.current?.focus()
  }

  function generate() {
    if (!branch || scheduleError) return
    if (!steps.length) setSteps(initialSteps(branch))
    setLocked(false)
    setView("Architecture")
    go(5)
  }

  function saveDraft() {
    try {
      const choices = Object.fromEntries(Object.entries(intake.choices).filter(([key]) => !key.endsWith(":custom")))
      localStorage.setItem(draftKey, JSON.stringify({ ...intake, notes: "", customIndustry: "", choices }))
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
      setIntake(restoreIntake({ ...saved, notes: "" }))
      setSteps([])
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
      ...(brief.parameters.startDate ? [`Start date: ${brief.parameters.startDate}`] : []),
      ...(brief.parameters.duration ? [`Desired duration: ${durationLabel(brief.parameters.duration)}`] : []),
      ...(brief.parameters.investment ? [`Investment: ${brief.parameters.investment.label}`] : []),
      ...((architecture?.sections.find(({ id }) => id === "planning")?.entities ?? []).filter(({ kind }) => kind === "preference").map(({ label }) => label)),
      ...(brief.parameters.targetCompletion ? [`Target completion: ${brief.parameters.targetCompletion}`] : []),
      ...(brief.parameters.resources.length ? [`Available resources: ${brief.parameters.resources.join(", ")}`] : []),
      ...(brief.parameters.requirements.length ? [`Special requirements: ${brief.parameters.requirements.join(", ")}`] : []),
      ...(brief.notes ? [`Notes: ${brief.notes}`] : []),
    ].join("\n")
  }

  return (
    <section className="builder-surface" data-builder-stage={stage}>
      <div className="shell builder-main">
        <div className="builder-top"><p className="eyebrow">α1 Project Builder</p><NdaRequest source="Project Builder"><ShieldCheck size={17} /> NDA & help</NdaRequest></div>
        {showSheet && <ol className="stepper" aria-label="Planning progress">{stageLabels.map((label, index) => <li key={label} aria-current={stage === index + 1 ? "step" : undefined}>{stage > index + 1 ? <button onClick={() => go(index + 1)}><Check size={17} />{label}</button> : <span><b>{index + 1}</b>{label}</span>}</li>)}</ol>}
        <div className="builder-workbench" data-sheet-open={Boolean(showSheet && sheetOpen && architecture)} data-expanded={sheetExpanded}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={stage}
            initial={reduced ? false : { opacity: 0, filter: "blur(5px)", transform: "translateY(8px)" }}
            animate={{ opacity: 1, filter: "blur(0px)", transform: "translateY(0px)" }}
            exit={reduced ? {} : { opacity: 0, filter: "blur(4px)", transform: "translateY(-4px)", transition: { duration: 0.14 } }}
            transition={{ duration: reduced ? 0 : 0.26 }}>
            <div className={stage === 0 ? undefined : "builder-stage-hero"}>
              <div>
                <StageHeading stage={stage} />
                {stage === 1 && <p className="builder-lead">Choose the direction that best matches what you want to accomplish.</p>}
                {stage === 2 && <p className="builder-lead">Choose what applies to your project. Every field on this step is optional.</p>}
                {stage === 3 && <p className="builder-lead">Share any timing or investment preferences that would help us scope the work.</p>}
                {stage === 4 && <p className="builder-lead">Identify the resources you already have and any boundaries we should plan for.</p>}
              </div>
              {stage > 0 && <div className="builder-schematic-panel">
                <BuilderSchematic purpose={branch?.id ?? ""} paused={motionPaused} replay={replay} />
                {!reduced && <div className="schematic-controls">
                  <button className="quiet-button" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Resume motion" : "Pause motion"}</button>
                  <button className="quiet-button" type="button" onClick={() => { setReplay(replay + 1); setPaused(false) }}>Replay</button>
                </div>}
              </div>}
            </div>
            {showSheet && architecture && <div className="builder-sheet-controls">
              <button ref={sheetToggle} className="action outline" type="button" aria-expanded={Boolean(sheetOpen)} aria-controls="builder-live-architecture" onClick={() => sheetOpen ? closeSheet() : setSheetOpen(true)}>
                <Network size={17} /> {sheetOpen ? "Hide live blueprint" : "Open live blueprint"}
              </button>
              {sheetOpen && <button className="quiet-button" type="button" aria-pressed={sheetExpanded} onClick={() => setSheetExpanded(!sheetExpanded)}>{sheetExpanded ? "Collapse blueprint" : "Expand blueprint"}</button>}
            </div>}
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
              <div className="purpose-grid" role="radiogroup" aria-label="Project purpose">
                {discovery.branches.map((option) => <label className="glass purpose-card" key={option.id}>
                  <input type="radio" name="project-purpose" checked={option.id === intake.purpose} onChange={() => choosePurpose(option.id)} />
                  <span className="purpose-card-heading">
                    <span className="purpose-icon"><BuilderIcon name={option.icon} size={21} /></span>
                    <strong>{option.label}</strong>
                    <span className="choice-indicator" aria-hidden="true"><Check size={13} /></span>
                  </span>
                  <span className="purpose-description">{option.description}</span>
                </label>)}
              </div>
              <div className="builder-actions spread"><button className="action outline" onClick={() => go(0)}>Back</button><button className="action primary" disabled={!branch} onClick={() => go(2)}>Continue</button></div>
            </>}
            {stage === 2 && branch && <>
              <div className="builder-section-stack">
                <IndustryField industry={intake.industry} custom={intake.customIndustry ?? ""} update={(values) => setIntake((current) => ({ ...current, ...values }))} />
                <BuilderPanel title="Tell us your design idea" icon="Lightbulb">
                  <label>Design idea (optional)
                    <Textarea rows={5} maxLength={2400} value={intake.notes} onChange={(event) => setIntake((current) => ({ ...current, notes: event.target.value }))} placeholder="Describe what you want to build, who it should help, and what a useful outcome would look like." />
                  </label>
                </BuilderPanel>
                {branch.groups.map((group) => {
                  const selected = intake.choices[group.id] ?? []
                  const select = (id: string) => choose(group.id, id)
                  return <BuilderPanel key={group.id} title={group.question} icon={group.id === "target" ? branch.icon : "Workflow"}>
                    <p>Select all that apply.</p>
                    <OptionGrid options={group.options} selected={selected} onSelect={select} section={group.id} />
                    <SectionPreferences selected={selected} onSelect={select} custom={intake.choices[`${group.id}:custom`]?.[0] ?? ""} onCustom={(value) => custom(group.id, value)} includeNA={false} />
                  </BuilderPanel>
                })}
              </div>
              <div className="builder-actions spread"><button className="action outline" onClick={() => go(1)}>Back</button><button className="action primary" onClick={() => go(3)}>Continue</button></div>
            </>}
            {stage === 3 && <>
              <div className="builder-section-stack">
                <BuilderPanel title="Timeline" icon="CalendarDays">
                  <p>Preferred start window</p>
                  <OptionGrid options={startWindows} selected={[params.timeline]} onSelect={(id) => parameter("timeline", id)} section="timeline" single />
                  {params.timeline && <button className="quiet-button" onClick={() => parameter("timeline", "")}>Clear start window</button>}
                  <label>Specific start date (optional)
                    <Input type="date" value={params.startDate ?? ""} min={today} onChange={(event) => parameter("startDate", event.target.value)} />
                  </label>
                  <label className="timeline-range">
                    <span>Desired duration <strong>{params.duration ? `${params.duration} mo.` : "Open"}</strong></span>
                    <input type="range" min={0} max={12} value={params.duration ?? 0} aria-valuetext={params.duration ? durationLabel(params.duration) : "Open"} onChange={(event) => parameter("duration", event.target.valueAsNumber)} />
                    <span className="timeline-segments" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <span key={i} data-filled={i < (params.duration ?? 0)}>{i + 1}</span>)}</span>
                  </label>
                  <label>Target completion (optional)
                    <Input type="date" value={params.deadline} min={params.startDate && params.startDate > today ? params.startDate : today} aria-invalid={Boolean(scheduleError)} aria-describedby={scheduleError ? "planning-error" : undefined} onChange={(event) => parameter("deadline", event.target.value)} />
                  </label>
                  {scheduleError && <p className="field-error" id="planning-error" role="alert">{scheduleError}</p>}
                </BuilderPanel>
                <BuilderPanel title="Investment" icon="Coins">
                  <p>Choose an anticipated range in USD. These preferences guide the conversation and are subject to scoping.</p>
                  <OptionGrid options={investmentRanges} selected={[params.investment]} onSelect={(id) => parameter("investment", id)} section="investment" single />
                  {investmentRanges.some(({ id }) => id === params.investment) && <button className="quiet-button" onClick={() => parameter("investment", "")}>Clear range</button>}
                  <div className="builder-preferences">
                    {investmentPreferences.map((option) => <label className="builder-check" key={option.id}>
                      <input type="checkbox" checked={params.investmentPreferences?.includes(option.id) ?? false} onChange={() => parameter("investmentPreferences", toggleChoice(params.investmentPreferences ?? [], option.id))} />
                      <BuilderIcon name={option.icon} size={15} /> {option.label}
                    </label>)}
                  </div>
                </BuilderPanel>
              </div>
              <div className="builder-actions spread"><button className="action outline" onClick={() => go(2)}>Back</button><button className="action primary" disabled={Boolean(scheduleError)} onClick={() => go(4)}>Continue</button></div>
            </>}
            {stage === 4 && branch && <>
              <div className="builder-section-stack">
                {([
                  { key: "resources", title: "Available resources", icon: "Boxes", options: [...branch.resources, noResources], description: "What do you already have available?" },
                  { key: "constraints", title: "Special requirements", icon: "ShieldCheck", options: [...branch.constraints, noConstraints], description: "Is there anything we should account for?" },
                ] as const).map(({ key, title, icon, options, description }) => {
                  const select = (id: string) => parameter(key, toggleChoice(params[key], id))
                  return <BuilderPanel key={key} title={title} icon={icon}>
                    <p>{description}</p>
                    <OptionGrid options={options} selected={params[key]} onSelect={select} section={key} />
                    <SectionPreferences selected={params[key]} onSelect={select} custom={intake.choices[`${key}:custom`]?.[0] ?? ""} onCustom={(value) => custom(key, value)} includeNA />
                  </BuilderPanel>
                })}
              </div>
              <div className="builder-actions spread"><button className="action outline" onClick={() => go(3)}>Back</button><button className="action primary" disabled={Boolean(scheduleError)} onClick={generate}>Generate my project plan</button></div>
            </>}
            {stage === 5 && brief && architecture && <>
              <p className="builder-lead">{brief.purpose}. This conceptual plan gives us a starting point for engineering discovery.</p>
              <div className="glass workspace">
                <div className="workspace-toolbar"><div className="pills" aria-label="Blueprint views">{viewLabels.map((item) => <button key={item} aria-pressed={view === item} onClick={() => setView(item)}>{item}</button>)}</div>
                  <button className="quiet-button" aria-pressed={locked} onClick={() => setLocked((value) => !value)}>{locked ? "Unlock blueprint" : "Lock blueprint"}</button>
                </div>
                {view === "Architecture" && <><ArchitectureCanvas architecture={architecture} paused={motionPaused} /><div className="canvas-caption">Select a node to inspect it. Use the canvas controls to zoom or fit the diagram.</div></>}
                {view === "Workflow diagram" && <><Canvas steps={steps} setSteps={setSteps} locked={locked} paused={motionPaused} /><div className="canvas-caption">Drag nodes to arrange them, or use Workflow to edit the order.</div></>}
                {view === "Workflow" && <div className="workspace-pane"><ol className="workflow-list">{steps.map((step, index) => <li key={step.id}><Input aria-label={`Step ${index + 1}`} disabled={locked} maxLength={100} value={step.label} onChange={(event) => setSteps((current) => current.map((item) => item.id === step.id ? { ...item, label: event.target.value } : item))} /><button className="quiet-button" disabled={locked || index === 0} onClick={() => alterStep(index, -1)} aria-label={`Move step ${index + 1} up`}>Up</button><button className="quiet-button" disabled={locked || index === steps.length - 1} onClick={() => alterStep(index, 1)} aria-label={`Move step ${index + 1} down`}>Down</button><button className="quiet-button" disabled={locked || steps.length === 1} onClick={() => setSteps((current) => current.filter((item) => item.id !== step.id))} aria-label={`Remove step ${index + 1}`}>Remove</button></li>)}</ol><div className="add-step"><Input aria-label="New step name" maxLength={100} placeholder="Name a new step" value={newStep} disabled={locked} onChange={(event) => setNewStep(event.target.value)} /><button className="action outline" disabled={locked || !newStep.trim() || steps.length >= 12} onClick={() => { setSteps((current) => [...current, { id: crypto.randomUUID(), label: newStep.trim(), x: 24 + (current.length % 3) * 245, y: 40 + Math.floor(current.length / 3) * 125 }]); setNewStep("") }}>Add step</button></div></div>}
                {view === "Roadmap" && <div className="workspace-pane"><ol className="roadmap">{brief.roadmap.map((item) => <li key={item}>{item}</li>)}</ol></div>}
                {view === "Project brief" && <div className="workspace-pane builder-written">
                  <section><h2>1. Project overview</h2><EntityDetails entity={architecture.purpose} />{architecture.context.map((entity) => <EntityDetails key={entity.id} entity={entity} />)}</section>
                  {architecture.sections.filter(({ entities }) => entities.length).map((section, index) => <section key={section.id}>
                    <h2>{index + 2}. {section.title}</h2>{section.entities.map((entity) => <EntityDetails key={entity.id} entity={entity} />)}
                  </section>)}
                  <section><h2>Proposed next steps</h2><ol className="roadmap">{brief.roadmap.map((item) => <li key={item}>{item}</li>)}</ol><p>{brief.openQuestions}</p></section>
                </div>}
              </div>
              <div className="builder-actions spread"><button className="action outline" onClick={() => go(4)}>Back to requirements</button><button className="action primary" onClick={() => go(6)}>Connect & export</button></div>
            </>}
            {stage === 6 && brief && <>
              <p className="builder-lead">Your blueprint is ready. Download it as a branded PDF — we’ll email you a copy and our engineers can walk through it with you.</p>
              <div className="card-grid">
                <BuilderPanel title="Take your blueprint" icon="FileText">
                  <p>Sign up to receive the branded PDF with your architecture diagram and written project brief.</p>
                  <div className="actions">
                    <BlueprintCapture autoOpen={autoCapture} signInFailed={signInFailed} onBeforeGoogle={rememberForGoogle} onExportReady={() => setExportReady(true)} payload={() => ({ steps: steps.map((step) => step.label), intake })} />
                    {exportReady && <>
                      <button className="action outline" onClick={() => downloadFile("alpha-project-brief.txt", summaryText(), "text/plain;charset=utf-8")}>Text brief</button>
                      <button className="quiet-button" onClick={() => downloadFile("alpha-project-blueprint.json", JSON.stringify({ version: 2, ...brief, architecture, steps }, null, 2), "application/json")}>Export JSON</button>
                    </>}
                  </div>
                </BuilderPanel>
                <BuilderPanel title="Talk through the plan" icon="CalendarDays">
                  <p>Booking a time is the fastest way to review your blueprint with us. If you prefer, text, call, or email instead.</p>
                  <a className="action primary" href={bookingUrl} target="_blank" rel="noreferrer"><CalendarDays size={17} /> Choose a time</a>
                  <div className="contact-methods" aria-label="Other contact options">
                    <a className="action outline" href={company.textHref}><MessageSquare size={17} /> Text us</a>
                    <a className="action outline" href={company.phoneHref}><Phone size={17} /> Call {company.phone}</a>
                    <a className="action outline" href={mailDraft(contact.briefings, "α1 Project Builder consultation", `Hi Alpha Systems,\n\nI’d like to discuss a project in this area: ${brief.purpose}.\n`)}><Mail size={17} /> Email us</a>
                    <Link className="quiet-button" href="/contact">View all contact options</Link>
                  </div>
                  <details className="contact-qr"><summary>Scan to schedule on your phone</summary><QRCodeSVG value={bookingUrl} marginSize={4} size={154} ref={qr} title="Schedule an Alpha Systems project consultation" /><div className="actions"><a className="text-link" href={bookingUrl} target="_blank" rel="noreferrer">Open scheduling calendar</a><button className="quiet-button" onClick={() => { if (qr.current) downloadFile("alpha-systems-schedule.svg", new XMLSerializer().serializeToString(qr.current), "image/svg+xml") }}>Download QR</button></div></details>
                </BuilderPanel>
              </div>
              <div className="builder-actions spread"><button className="action outline" onClick={() => go(5)}>Back to blueprint</button><button className="quiet-button" onClick={saveDraft}>Save selections on this device</button></div>
            </>}
          </motion.div>
        </AnimatePresence>
        {showSheet && architecture && <div id="builder-live-architecture" className="builder-sheet-slot">
          <AnimatePresence initial={false}>
            {sheetOpen && <motion.aside
              initial={reduced ? false : { opacity: 0, transform: "translate(var(--sheet-x), var(--sheet-y))" }}
              animate={{ opacity: 1, transform: "translate(0, 0)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, transform: "translate(var(--sheet-x), var(--sheet-y))" }}
              transition={{ duration: reduced ? 0 : .24 }}
              className="builder-sheet glass" aria-label="Live project blueprint" data-expanded={sheetExpanded}
              onKeyDown={(event) => { if (event.key === "Escape") closeSheet() }}
            >
              <div className="builder-sheet-header">
                <h2>Live project blueprint</h2>
                <div className="actions">
                  <button type="button" className="quiet-button" aria-pressed={sheetExpanded} onClick={() => setSheetExpanded(!sheetExpanded)}>{sheetExpanded ? "Collapse" : "Expand"}</button>
                  <button type="button" className="quiet-button" onClick={closeSheet}>Close</button>
                </div>
              </div>
              <ArchitectureCanvas architecture={architecture} paused={motionPaused} followChanges />
              <button type="button" className="quiet-button save-builder-draft" onClick={saveDraft}>Save selections on this device</button>
            </motion.aside>}
          </AnimatePresence>
        </div>}
        </div>
        <p className="builder-status" role="status">{status}</p>
      </div>
    </section>
  )
}
