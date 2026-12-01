"use client"

import { useEffect, useRef, useState, type FormEvent, type ReactNode, type UIEvent } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Check, Eye, EyeOff, FileDown, LockKeyhole, Plus, Trash2, Upload } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  allowedUpload, blank, candidateFields, documentKinds, educationFields, eligibilityKeys, filled, formatSsn, legalStatements, maxEducation,
  maxFiles, maxJobs, maxReferences, maxTotalUploadBytes, ndaConsent, ndaForm, ndaSections, ndaSubtitle, ndaTitle, ndaVersion, personalKeys, positionKeys, profileKeys,
  referenceFields, signatureConsent, validSsn, workFields, type Candidate, type CandidateKey,
} from "@/lib/hiring"
import { company } from "@/lib/site"

const steps = ["Personal", "Position", "Documents", "Experience", "Sign", "NDA", "Submit"] as const
type FieldDef = { label: string; max: number; required?: boolean; type?: string; options?: readonly string[]; auto?: string; full?: boolean }
type Upload = { file: File; kind: string }

export function NdaText() {
  return <div className="nda-copy"><p className="eyebrow">Form {ndaForm} · Version {ndaVersion} · Governed by the laws of the State of Florida</p><h3>{ndaTitle}</h3><p>{ndaSubtitle}</p>{ndaSections.map(([label, entry]) => <div key={label}><h3>{label}</h3><p>{entry}</p></div>)}</div>
}

function Field({ name, def, value, set }: { name: string; def: FieldDef; value: string; set: (value: string) => void }) {
  const [reveal, setReveal] = useState(false)
  const label = <>{def.label}{!def.required && <span className="optional-mark"> Optional</span>}</>
  const style = def.full ? { gridColumn: "1 / -1" } : undefined
  if (def.type === "select") return <label style={style}>{label}
    <select required={def.required} value={value} autoComplete={def.auto} onChange={(e) => set(e.target.value)}><option value="">Choose…</option>{def.options!.map((o) => <option key={o} value={o}>{o}</option>)}</select></label>
  if (def.type === "textarea") return <label style={style}>{label}<Textarea required={def.required} maxLength={def.max} value={value} onChange={(e) => set(e.target.value)} /></label>
  if (def.type === "ssn") return <label style={style} className="masked-field">{label}
    <Input required inputMode="numeric" autoComplete="off" type={reveal ? "text" : "password"} placeholder="###-##-####" maxLength={11} value={value}
      onChange={(e) => set(formatSsn(e.target.value))} aria-invalid={value.length === 11 && !validSsn(value)} name={name} />
    <button type="button" onClick={() => setReveal((v) => !v)} aria-label={reveal ? "Hide Social Security number" : "Show Social Security number"}>{reveal ? <EyeOff size={18} /> : <Eye size={18} />}</button>
  </label>
  return <label style={style}>{label}<Input required={def.required} name={name} maxLength={def.max} autoComplete={def.auto} placeholder={def.type === "url" ? "https://" : undefined}
    type={def.type === "email" || def.type === "tel" || def.type === "url" || def.type === "date" ? def.type : "text"} value={value} onChange={(e) => set(e.target.value)} /></label>
}

function Repeater<T extends Record<string, FieldDef>>({ title, singular, fields, rows, setRows, max, disabled }: {
  title: string; singular: string; fields: T; rows: Record<keyof T, string>[]; setRows: (rows: Record<keyof T, string>[]) => void; max: number; disabled?: boolean
}) {
  return <div className={disabled ? "muted-section" : undefined} aria-disabled={disabled}>
    {rows.map((row, index) => <fieldset className="history-card" key={index} disabled={disabled}>
      <legend>{singular} {index + 1}</legend>
      <div className="field-row">{(Object.keys(fields) as (keyof T & string)[]).map((key) =>
        <Field key={key} name={`${title}-${index}-${key}`} def={fields[key]} value={row[key]} set={(value) => setRows(rows.map((r, i) => i === index ? { ...r, [key]: value } : r))} />)}</div>
      {rows.length > 1 && <button type="button" className="text-link" onClick={() => setRows(rows.filter((_, i) => i !== index))}><Trash2 size={14} /> Remove {singular.toLowerCase()} {index + 1}</button>}
    </fieldset>)}
    <button className="action outline" type="button" disabled={disabled || rows.length >= max} onClick={() => setRows([...rows, blank(fields) as Record<keyof T, string>])}><Plus size={16} /> Add {singular.toLowerCase()}{rows.length >= max ? ` (max ${max})` : ""}</button>
  </div>
}

function Group({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return <section className="hiring-group"><div className="section-toggle"><h3>{title}</h3>{aside}</div>{children}</section>
}

export function CareersApplication() {
  const reduced = useReducedMotion()
  const heading = useRef<HTMLHeadingElement>(null)
  const requestId = useRef("")
  const [access, setAccess] = useState<"checking" | "locked" | "unlocked">("checking")
  const [step, setStep] = useState(0)
  const [status, setStatus] = useState("")
  const [busy, setBusy] = useState(false)
  const [candidate, setCandidate] = useState<Candidate>(() => ({ ...(blank(candidateFields) as Candidate), country: "United States", state: "FL" }))
  const [work, setWork] = useState([blank(workFields)])
  const [education, setEducation] = useState([blank(educationFields)])
  const [references, setReferences] = useState([blank(referenceFields)])
  const [workOnResume, setWorkOnResume] = useState(false)
  const [educationOnResume, setEducationOnResume] = useState(false)
  const [uploads, setUploads] = useState<Upload[]>([])
  const [appSignature, setAppSignature] = useState("")
  const [appConsent, setAppConsent] = useState(false)
  const [ndaScrolled, setNdaScrolled] = useState(false)
  const [ndaSignature, setNdaSignature] = useState("")
  const [ndaAgree, setNdaAgree] = useState(false)
  const [priorInventions, setPriorInventions] = useState("")
  const [signedAt, setSignedAt] = useState("")
  const [receipt, setReceipt] = useState<{ reference: string; emailed: boolean; signedNda: string }>()

  const hasResume = uploads.some((u) => /résumé|cv/i.test(u.kind))
  const workSkipped = workOnResume && hasResume
  const educationSkipped = educationOnResume && hasResume
  const totalBytes = uploads.reduce((sum, u) => sum + u.file.size, 0)
  const nameMatches = (value: string) => value.trim().normalize("NFC").toLocaleLowerCase() === candidate.legalName.trim().normalize("NFC").toLocaleLowerCase() && value.trim().length > 1

  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/careers/access", { signal: controller.signal, cache: "no-store" }).then((r) => r.json())
      .then((r) => setAccess(r.unlocked ? "unlocked" : "locked")).catch(() => { if (!controller.signal.aborted) setAccess("locked") })
    return () => controller.abort()
  }, [])

  const set = (key: CandidateKey) => (value: string) => setCandidate((c) => ({ ...c, [key]: value }))
  const fieldsFor = (keys: CandidateKey[]) => <div className="field-row">{keys.map((key) => <Field key={key} name={key} def={candidateFields[key] as FieldDef} value={candidate[key]} set={set(key)} />)}</div>

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = new FormData(event.currentTarget).get("code")
    setStatus(""); setBusy(true)
    try {
      const response = await fetch("/api/careers/access", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) })
      const result = await response.json()
      if (!response.ok) { setStatus(result.error); return }
      setAccess("unlocked")
    } catch { setStatus("Couldn’t reach the application. Try again in a moment.") } finally { setBusy(false) }
  }

  function go(next: number) {
    setStatus(""); setStep(next); requestId.current = ""
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })
  }

  function addFiles(list: FileList | null) {
    if (!list) return
    const next = [...uploads]
    for (const file of Array.from(list)) {
      const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
      if (!(ext in allowedUpload)) { setStatus(`${file.name}: upload PDF, DOC or DOCX files only.`); continue }
      if (next.length >= maxFiles) { setStatus(`You can upload up to ${maxFiles} documents.`); break }
      if (next.reduce((s, u) => s + u.file.size, 0) + file.size > maxTotalUploadBytes) { setStatus("Keep all uploads under 4 MB in total."); continue }
      next.push({ file, kind: next.some((u) => u.kind === "Résumé") ? "Other" : "Résumé" })
    }
    setUploads(next)
  }

  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("")
    if (step === 0 && !validSsn(candidate.ssn)) { setStatus("Enter a valid Social Security number (###-##-####)."); return }
    if (step === 0 && candidate.over18 === "No") { setStatus("Applicants must be 18 or older. Contact us if you have questions."); return }
    if (step === 4) {
      if (!nameMatches(appSignature)) { setStatus("Type your full legal name exactly as entered on the application."); return }
      if (!appConsent) { setStatus("Check the box to confirm your signature."); return }
    }
    if (step === 5) {
      if (!ndaScrolled) { setStatus("Scroll to the end of the agreement first."); return }
      if (!priorInventions.trim()) { setStatus("List any prior inventions to exclude, or write “None.”"); return }
      if (!nameMatches(ndaSignature) || !ndaAgree) { setStatus("Type your full legal name and check the box to sign the NDA."); return }
      setSignedAt(new Date().toISOString())
    }
    if (step === 6) { void submit(); return }
    go(step + 1)
  }

  function onNdaScroll(event: UIEvent<HTMLDivElement>) {
    const el = event.currentTarget
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) setNdaScrolled(true)
  }

  async function submit() {
    setBusy(true)
    const data = new FormData()
    requestId.current ||= crypto.randomUUID()
    data.append("application", JSON.stringify({
      id: requestId.current, candidate, work, education, references, workOnResume: workSkipped, educationOnResume: educationSkipped,
      fileKinds: uploads.map((u) => u.kind), appSignature, appConsent, ndaSignature, priorInventions, ndaConsent: ndaAgree, ndaScrolled, signedAt, ndaVersion,
    }))
    uploads.forEach((u, i) => data.append(`file${i}`, u.file))
    try {
      const response = await fetch("/api/careers/submit", { method: "POST", body: data })
      const result = await response.json().catch(() => ({}))
      if (!response.ok || !result.accepted) {
        setStatus(result.error || "Your application hasn’t been sent. Please try again.")
        if (response.status === 403) setAccess("locked")
        return
      }
      setReceipt({ reference: result.reference, emailed: result.emailed, signedNda: result.signedNda })
    } catch { setStatus("We couldn’t confirm your submission. Keep this page open and try again.") }
    finally { setBusy(false) }
  }

  if (access === "checking") return <p role="status">Checking application access…</p>
  if (access === "locked") return <form className="glass content-card inquiry-form shine-panel" onSubmit={unlock}>
    <LockKeyhole /><h2>Unlock your application</h2><p>Enter the access code you received from Alpha Systems Careers.</p>
    <label>Access code<Input name="code" autoComplete="off" autoCapitalize="characters" required maxLength={160} /></label>
    <div className="actions"><button type="submit" className="action primary" disabled={busy}>{busy ? "Checking…" : "Unlock application"}</button><Link href="/careers/nda" className="text-link">Read the applicant NDA</Link></div>
    {status && <p className="field-error" role="alert">{status}</p>}
  </form>
  if (receipt) return <div className="glass content-card inquiry-form" role="status">
    <Check /><h2>Thank you — your application was received.</h2>
    <p>Our team will review it and contact you. Reference <strong>{receipt.reference}</strong>. {receipt.emailed ? "A confirmation and your signed NDA were emailed to you." : "Download your signed NDA below for your records."}</p>
    <div className="actions"><a className="action primary" href={`data:application/pdf;base64,${receipt.signedNda}`} download={`alpha-systems-signed-nda-${receipt.reference}.pdf`}><FileDown size={17} /> Download signed NDA</a></div>
  </div>

  const titles = ["Personal information", "Position & profiles", "Résumé, CV & documents", "Work history & education", "Certify & sign your application", "Applicant NDA", "Review & submit"]
  return <div className="hiring">
    <ol className="stepper" aria-label="Application progress">{steps.map((name, index) => <li key={name} aria-current={step === index ? "step" : undefined}>
      {index < step ? <button type="button" onClick={() => go(index)} disabled={busy}><Check size={16} /> {name}</button> : <span><b>{index + 1}</b> {name}</span>}
    </li>)}</ol>
    <AnimatePresence mode="wait" initial={false}>
      <motion.form key={step} className="glass content-card inquiry-form hiring-step shine-panel" onSubmit={next}
        initial={reduced ? false : { opacity: 0, transform: "translateY(9px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }}
        exit={reduced ? {} : { opacity: 0, transition: { duration: .14 } }} transition={{ duration: reduced ? 0 : .24 }}
        onAnimationComplete={() => heading.current?.focus({ preventScroll: true })}>
        <p className="eyebrow">Alpha Systems · Application for Employment</p>
        <h2 ref={heading} tabIndex={-1}>{titles[step]}</h2>

        {step === 0 && <>
          <p>Fields marked optional can be skipped. {legalStatements.privacy}</p>
          <Group title="Identity & contact">{fieldsFor(personalKeys)}</Group>
          <Group title="Eligibility">{fieldsFor(eligibilityKeys)}</Group>
        </>}

        {step === 1 && <>
          <Group title="Position">{fieldsFor(positionKeys)}</Group>
          <Group title="Profiles"><p className="form-hint">Optional. Your personal website, LinkedIn and X.com only.</p>{fieldsFor(profileKeys)}</Group>
        </>}

        {step === 2 && <>
          <p>Upload your résumé, CV, cover letter and any supporting documents — up to {maxFiles} files, PDF preferred (DOC/DOCX accepted), 4 MB total. If you upload a résumé or CV, you can skip retyping your work history and education.</p>
          <label className="action outline" style={{ justifySelf: "start", cursor: "pointer" }}><Upload size={16} /> Choose files
            <input type="file" multiple hidden accept=".pdf,.doc,.docx" onChange={(e) => { addFiles(e.target.files); e.currentTarget.value = "" }} disabled={uploads.length >= maxFiles} /></label>
          <div className="upload-list">{uploads.map((u, i) => <div className="history-card chosen-file" key={`${u.file.name}-${i}`}>
            <strong>{u.file.name}</strong><span className="optional-mark">{(u.file.size / 1024).toFixed(0)} KB</span>
            <select aria-label={`Document type for ${u.file.name}`} value={u.kind} onChange={(e) => setUploads(uploads.map((x, j) => j === i ? { ...x, kind: e.target.value } : x))} style={{ width: "auto" }}>{documentKinds.map((k) => <option key={k}>{k}</option>)}</select>
            <button type="button" className="text-link" onClick={() => setUploads(uploads.filter((_, j) => j !== i))}>Remove</button>
          </div>)}</div>
          <p className="form-hint">{uploads.length}/{maxFiles} files · {(totalBytes / 1024 / 1024).toFixed(2)} MB of 4 MB</p>
        </>}

        {step === 3 && <>
          {!hasResume && <p className="form-hint">Tip: upload a résumé or CV on the previous step to skip these sections.</p>}
          <Group title="Employment history" aside={<label className="on-resume"><input type="checkbox" disabled={!hasResume} checked={workSkipped} onChange={(e) => setWorkOnResume(e.target.checked)} /> My work history is on my résumé</label>}>
            <Repeater title="work" singular="Job" fields={workFields} rows={work} setRows={setWork} max={maxJobs} disabled={workSkipped} />
          </Group>
          <Group title="Education & training" aside={<label className="on-resume"><input type="checkbox" disabled={!hasResume} checked={educationSkipped} onChange={(e) => setEducationOnResume(e.target.checked)} /> My education is on my résumé</label>}>
            <Repeater title="education" singular="Education" fields={educationFields} rows={education} setRows={setEducation} max={maxEducation} disabled={educationSkipped} />
          </Group>
          <Group title="Professional references"><p className="form-hint">Optional, up to {maxReferences}.</p>
            <Repeater title="reference" singular="Reference" fields={referenceFields} rows={references} setRows={setReferences} max={maxReferences} />
          </Group>
        </>}

        {step === 4 && <>
          <div className="nda-copy">
            <p>{legalStatements.eeo}</p><p>{legalStatements.truthful}</p><p>{legalStatements.atWill}</p><p>{legalStatements.verify}</p><p>{legalStatements.eligibility}</p>
          </div>
          <label>Type your full legal name to sign<Input required maxLength={120} value={appSignature} onChange={(e) => setAppSignature(e.target.value)} autoComplete="off" /></label>
          <div className="signature-preview" aria-hidden>{appSignature}</div>
          <p className="fine-print">{signatureConsent} Date: {new Date().toLocaleDateString()}</p>
          <label className="native-check"><input type="checkbox" checked={appConsent} onChange={(e) => setAppConsent(e.target.checked)} /> <span>I understand and agree. My typed name is my legal signature.</span></label>
        </>}

        {step === 5 && <>
          <p>Read the full agreement. The signature section unlocks when you reach the end.</p>
          <div className="nda-scroll" tabIndex={0} onScroll={onNdaScroll} aria-label="Applicant NDA"><NdaText /></div>
          {!ndaScrolled && <p className="scroll-hint">↓ Scroll to the bottom of the agreement to continue.</p>}
          <fieldset disabled={!ndaScrolled} className={ndaScrolled ? undefined : "muted-section"} style={{ border: 0, padding: 0, display: "grid", gap: ".8rem" }}>
            <p className="form-hint">Status: Applicant · Position: {candidate.role || "—"} · Alpha Systems’ signature (Shaun Pritchard, Authorized Representative) is applied in advance and takes effect when you accept.</p>
            <label>Prior inventions to exclude (write “None” if none)<Textarea maxLength={1500} rows={3} value={priorInventions} onChange={(e) => setPriorInventions(e.target.value)} /></label>
            <label>Type your full legal name to sign the NDA<Input maxLength={120} value={ndaSignature} onChange={(e) => setNdaSignature(e.target.value)} autoComplete="off" /></label>
            <div className="signature-preview" aria-hidden>{ndaSignature}</div>
            <label className="native-check"><input type="checkbox" checked={ndaAgree} onChange={(e) => setNdaAgree(e.target.checked)} /> <span>{ndaConsent}</span></label>
          </fieldset>
        </>}

        {step === 6 && <section className="history-card">
          <h3>{candidate.legalName}</h3>
          <p>{candidate.role} · {candidate.employmentType} · available {candidate.startDate}</p>
          <p>{candidate.email} · {candidate.phone} · {candidate.city}, {candidate.state}</p>
          <p>Work history: {workSkipped ? "on résumé" : `${work.filter(filled).length} entries`} · Education: {educationSkipped ? "on résumé" : `${education.filter(filled).length} entries`} · References: {references.filter(filled).length}</p>
          <p>Documents: {uploads.map((u) => `${u.file.name} (${u.kind})`).join(", ") || "none"}</p>
          <p>Application signed as <strong>{appSignature}</strong> · NDA signed as <strong>{ndaSignature}</strong> (v{ndaVersion})</p>
        </section>}

        {status && <p className="field-error" role="alert">{status}</p>}
        <div className="actions">
          {step > 0 && <button type="button" className="action outline" disabled={busy} onClick={() => go(step - 1)}>Back</button>}
          <button className="action primary" type="submit" disabled={busy || (step === 5 && !ndaScrolled)}>{busy ? "Submitting…" : step === 6 ? "Submit application" : step === 4 ? "Sign & continue to NDA" : step === 5 ? "Sign and Accept" : "Continue"}</button>
        </div>
        <p className="fine-print">{company.name} · {company.tagline} — {company.legal} · {company.phone} · By applying you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy</Link> notice.</p>
      </motion.form>
    </AnimatePresence>
  </div>
}
