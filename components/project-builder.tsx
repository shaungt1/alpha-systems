"use client"

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CalendarDays, Check, Mail, MessageSquare, Network, Phone, ShieldCheck, X } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { mailDraft } from "@/components/inquiry-form"
import { NdaRequest } from "@/components/nda-request"
import { BlueprintCapture } from "@/components/blueprint-capture"
import { BuilderSchematic } from "@/components/builder-schematic"
import { BuilderWelcome } from "@/components/builder-welcome"
import { BuilderIcon } from "@/components/builder-icons"
import { ArchitectureCanvas } from "@/components/builder-architecture"
import { BuilderWorkflow } from "@/components/builder-workflow"
import { BuilderPanel, IndustryField, OptionGrid, SectionPreferences } from "@/components/builder-fields"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { company, contact } from "@/lib/site"
import { compileBrief, discovery, downloadFile, draftKey, newIntake, restoreIntake, toggleChoice, type Intake, type Parameters } from "@/lib/project-builder"
import { composeArchitecture, durationLabel, investmentPreferences, investmentRanges, noConstraints, noResources, planningError, startWindows, type Entity } from "@/lib/builder-architecture"
import { briefSections, deliveryWorkflow } from "@/lib/builder-review"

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
const viewLabels = ["Architecture", "Workflow diagram", "Project brief"] as const
type View = (typeof viewLabels)[number]
const bookingUrl = contact.booking
const subscribeToHydration = () => () => {}
const clientSnapshot = () => true
const serverSnapshot = () => false

export function ProjectBuilderEntry() {
  const search = useSearchParams()
  const signInFailed = search.get("signin") === "failed"
  const resumeExport = search.get("resume") === "export" || signInFailed
  const suggested = search.get("purpose") ?? ""
  const hydrated = useSyncExternalStore(subscribeToHydration, clientSnapshot, serverSnapshot)
  if (resumeExport && !hydrated) return <div className="shell page-body"><h1>α1 Project Builder</h1><p>Restoring your blueprint…</p></div>
  return <ProjectBuilder key={`${suggested}/${resumeExport}`} suggested={suggested} resumeExport={resumeExport} signInFailed={signInFailed} />
}

function StageHeading({ stage }: { stage: number }) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (stage > 0) {
      title.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: "instant" })
    }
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
type Pending = { intake: Intake }
type Draft = Intake & { lastStep?: number; reviewed?: boolean }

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
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetExpanded, setSheetExpanded] = useState(false)
  const sheetToggle = useRef<HTMLButtonElement>(null)
  const [lastStep, setLastStep] = useState(pending ? 4 : 1)
  const [reviewed, setReviewed] = useState(Boolean(pending))
  const [view, setView] = useState<View>("Architecture")
  const [paused, setPaused] = useState(false)
  const [replay, setReplay] = useState(0)
  const [status, setStatus] = useState("")
  const [exportReady, setExportReady] = useState(false)
  const autoCapture = Boolean(pending)
  const qr = useRef<SVGSVGElement>(null)
  const reduced = useReducedMotion()
  const branch = discovery.branches.find(({ id }) => id === intake.purpose)
  const brief = branch && compileBrief(branch, intake)
  const architecture = useMemo(() => branch && composeArchitecture(branch, intake), [branch, intake])
  const sections = architecture ? briefSections(architecture) : []
  const workflow = deliveryWorkflow(intake.purpose)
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
      sessionStorage.setItem(pendingKey, JSON.stringify({ intake }))
      return true
    } catch {
      return false
    }
  }

  function go(next: number) {
    setStatus("")
    if (next === 0) window.scrollTo({ top: 0, behavior: "instant" })
    if (next < 1 || next > 4) {
      setSheetOpen(false)
      setSheetExpanded(false)
    }
    if (next >= 1 && next <= 4) setLastStep((previous) => Math.max(previous, next))
    setStage(next)
  }

  function choosePurpose(purpose: string) {
    if (purpose === intake.purpose) return
    setIntake(newIntake(purpose))
    setLastStep(1)
    setReviewed(false)
    setExportReady(false)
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

  function changeSheet(open: boolean) {
    setSheetOpen(open)
    if (!open) setSheetExpanded(false)
    sheetToggle.current?.focus()
  }

  function generate() {
    if (!branch || scheduleError) return
    setReviewed(true)
    setView("Architecture")
    go(5)
  }

  function saveDraft() {
    try {
      const choices = Object.fromEntries(Object.entries(intake.choices).filter(([key]) => !key.endsWith(":custom")))
      localStorage.setItem(draftKey, JSON.stringify({ ...intake, notes: "", customIndustry: "", choices, lastStep, reviewed }))
      setStatus("Selections saved on this device.")
    } catch { setStatus("This browser could not save the draft.") }
  }

  function resumeDraft() {
    try {
      const raw = localStorage.getItem(draftKey)
      if (!raw) { setStatus("There’s no saved draft on this device."); return }
      const saved: Draft = JSON.parse(raw)
      const match = discovery.branches.find(({ id }) => saved.purpose === id)
      if (!match || !saved.parameters || !saved.choices) throw new Error("Invalid draft")
      const { lastStep: savedStep, reviewed: savedReview, ...savedIntake } = saved
      const restored = restoreIntake({ ...savedIntake, notes: "" })
      const accessibleStep = savedStep === 3 || savedStep === 4 ? savedStep : 2
      setIntake(restored)
      setLastStep(accessibleStep)
      setReviewed(savedReview === true && accessibleStep === 4)
      setExportReady(false)
      go(planningError(restored.parameters, today) && accessibleStep === 4 ? 3 : accessibleStep)
    } catch { setStatus("The saved draft could not be opened. You can start a new project.") }
  }

  function clearDraft() {
    try { localStorage.removeItem(draftKey); setStatus("Saved draft cleared.") }
    catch { setStatus("This browser could not clear the draft.") }
  }

  function summaryText() {
    if (!brief) return ""
    return ["Alpha Systems | α1 Project Builder", "Preliminary solution blueprint",
      ...sections.flatMap(({ title, lead, entities }, index) => ["", `${index + 1}. ${title}`, lead,
        ...(entities.length ? entities.flatMap(({ label, definition }) => [label, definition]) : ["Open for discussion"])]),
      "", "Proposed next steps", ...workflow.map(({ title, description }, index) => `${index + 1}. ${title}. ${description}`),
      brief.openQuestions, "", `Schedule a consultation: ${bookingUrl}`, `Text or call ${company.phone}`,
    ].join("\n")
  }

  return (
    <section className="builder-surface" data-builder-stage={stage}>
      <div className="shell builder-main">
        <div className="builder-top"><p className="eyebrow">α1 Project Builder</p>{stage > 0 && <NdaRequest source="Project Builder"><ShieldCheck size={17} /> NDA & help</NdaRequest>}</div>
        <div className="builder-workbench">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={stage}
            initial={reduced ? false : { opacity: 0, filter: "blur(5px)", transform: "translateY(8px)" }}
            animate={{ opacity: 1, filter: "blur(0px)", transform: "translateY(0px)" }}
            exit={reduced ? {} : { opacity: 0, filter: "blur(4px)", transform: "translateY(-4px)", transition: { duration: 0.14 } }}
            transition={{ duration: reduced ? 0 : 0.26 }}>
            <header className="builder-stage-hero" data-welcome={stage === 0}>
              <div>
                <StageHeading stage={stage} />
                {stage === 0 && <p className="builder-lead">Turn your idea into a preliminary solution blueprint. Choose what you need, see how the pieces could fit together, and take a plan into your first engineering conversation.</p>}
                {stage === 1 && <p className="builder-lead">Choose the direction that best matches what you want to accomplish.</p>}
                {stage === 2 && <p className="builder-lead">Choose what applies to your project. Every field on this step is optional.</p>}
                {stage === 3 && <p className="builder-lead">Share any timing or investment preferences that would help us scope the work.</p>}
                {stage === 4 && <p className="builder-lead">Identify the resources you already have and any boundaries we should plan for.</p>}
                {stage === 5 && brief && <p className="builder-lead">{brief.purpose}. Review what your solution could include and how we’d deliver it.</p>}
              </div>
              <div className="builder-schematic-panel">
                <BuilderSchematic purpose={stage === 0 ? "workspace" : branch?.id ?? "ai-integration"} paused={motionPaused} replay={replay} />
                <div className="schematic-controls">
                  <button className="quiet-button" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Resume motion" : "Pause motion"}</button>
                  <button className="quiet-button" type="button" onClick={() => { setReplay(replay + 1); setPaused(false) }}>Replay</button>
                </div>
              </div>
            </header>
            {showSheet && <>
              <div className="builder-sheet-controls">
                <button ref={sheetToggle} className="action outline" type="button" aria-expanded={sheetOpen} aria-haspopup="dialog"
                  aria-controls={sheetOpen ? "builder-live-architecture" : undefined} disabled={!architecture} onClick={() => changeSheet(!sheetOpen)}>
                  <Network size={17} aria-hidden="true" /> {sheetOpen ? "Hide live blueprint" : "Open live blueprint"}
                </button>
                {reviewed && <button className="action primary" type="button" onClick={() => scheduleError ? go(3) : generate()}>Review blueprint</button>}
              </div>
              <ol className="stepper" aria-label="Planning progress">{stageLabels.map((label, index) => {
                const step = index + 1
                const completed = step < lastStep || (step === 4 && reviewed)
                const current = stage === step
                const marker = completed ? <Check size={17} aria-hidden="true" /> : <b>{step}</b>
                return <li key={label} aria-current={current ? "step" : undefined}>
                  {step <= lastStep && !current
                    ? <button type="button" onClick={() => go(step === 4 && scheduleError ? 3 : step)}>{marker}{label}</button>
                    : <span>{marker}{label}</span>}
                </li>
              })}</ol>
            </>}
            {stage === 0 && <BuilderWelcome start={() => go(1)} resume={resumeDraft} clear={clearDraft} status={status} />}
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
              <div className="glass workspace">
                <div className="workspace-toolbar"><div className="pills" aria-label="Blueprint views">{viewLabels.map((item) => <button key={item} aria-pressed={view === item} onClick={() => setView(item)}>{item}</button>)}</div>
                </div>
                {view === "Architecture" && <ArchitectureCanvas architecture={architecture} />}
                {view === "Workflow diagram" && <BuilderWorkflow purpose={brief.purpose} industry={brief.industry} phases={workflow} />}
                {view === "Project brief" && <div className="workspace-pane builder-written">
                  {sections.map((section, index) => <section key={section.id}>
                    <h2>{index + 1}. {section.title}</h2>
                    <p>{section.lead}</p>
                    {section.entities.length ? section.entities.map((entity) => <EntityDetails key={entity.id} entity={entity} />) : <p>Open for discussion.</p>}
                  </section>)}
                  <section>
                    <h2>Proposed next steps</h2>
                    <ol className="brief-next-steps">{workflow.map(({ title, description }) => <li key={title}><strong>{title}.</strong> {description}</li>)}</ol>
                    <p>{brief.openQuestions}</p>
                  </section>
                  <details className="brief-contact" open>
                    <summary>Connect with Alpha Systems</summary>
                    <div className="brief-contact-body">
                      <div>
                        <p>Book a consultation to review your blueprint, confirm the scope, and decide what to tackle first.</p>
                        <div className="actions">
                          <a className="action primary" href={bookingUrl} target="_blank" rel="noreferrer"><CalendarDays size={17} /> Choose a time</a>
                          <a className="action outline" href={company.phoneHref}><Phone size={17} /> Call {company.phone}</a>
                          <Link className="quiet-button" href="/contact">View all contact options</Link>
                        </div>
                      </div>
                      <QRCodeSVG value={bookingUrl} marginSize={4} size={144} title="Scan to schedule a project consultation" />
                    </div>
                  </details>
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
                    <BlueprintCapture autoOpen={autoCapture} signInFailed={signInFailed} onBeforeGoogle={rememberForGoogle} onExportReady={() => setExportReady(true)} intake={intake} />
                    {exportReady && <>
                      <button className="action outline" onClick={() => downloadFile("alpha-project-brief.txt", summaryText(), "text/plain;charset=utf-8")}>Text brief</button>
                      <button className="quiet-button" onClick={() => downloadFile("alpha-project-blueprint.json", JSON.stringify({ version: 3, ...brief, architecture, sections, workflow }, null, 2), "application/json")}>Export JSON</button>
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
        </div>
        {showSheet && architecture && <Sheet open={sheetOpen} onOpenChange={changeSheet} modal={false} disablePointerDismissal>
          <SheetContent id="builder-live-architecture" className="builder-live-sheet" side="right" showOverlay={false} showCloseButton={false}
            data-expanded={sheetExpanded} finalFocus={sheetToggle}>
            <div className="builder-sheet-header">
              <SheetTitle>Live project blueprint</SheetTitle>
              <div className="actions">
                <button type="button" className="quiet-button" aria-pressed={sheetExpanded} onClick={() => setSheetExpanded(!sheetExpanded)}>{sheetExpanded ? "Collapse" : "Expand"}</button>
                <SheetClose className="quiet-button builder-sheet-close" aria-label="Close live blueprint"><X size={20} aria-hidden="true" /></SheetClose>
              </div>
            </div>
            <SheetDescription>Inspect the components and connections as your selections update.</SheetDescription>
            <ArchitectureCanvas architecture={architecture} />
            <button type="button" className="quiet-button save-builder-draft" onClick={saveDraft}>Save selections on this device</button>
            {status && <p role="status">{status}</p>}
          </SheetContent>
        </Sheet>}
        {stage > 0 && !sheetOpen && <p className="builder-status" role="status">{status}</p>}
      </div>
    </section>
  )
}
