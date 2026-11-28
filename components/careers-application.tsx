"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Check, FileDown, LockKeyhole, Plus } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { candidateFields, educationFields, maxEntries, maxUploadBytes, ndaConsent, ndaSections, ndaVersion, requiredCandidateFields, sensitiveNotice, workFields, type Candidate, type CandidateKey } from "@/lib/hiring"

const stepNames = ["Application", "NDA", "Review & submit"]
const uploadFields = { resume: "Résumé", cv: "CV", "cover-letter": "Cover letter" } as const
type UploadKey = keyof typeof uploadFields
const keys = Object.keys(candidateFields) as CandidateKey[]
const emptyCandidate = () => Object.fromEntries(keys.map((key) => [key, ""])) as Candidate
const requiredFields = new Set<CandidateKey>(requiredCandidateFields)
const defaults = { organization: "", title: "", start: "", end: "", details: "" }
const educationDefaults = { school: "", qualification: "", focus: "" }
const autocomplete: Partial<Record<CandidateKey, string>> = { legalName: "name", preferredName: "nickname", email: "email", phone: "tel", address: "street-address", city: "address-level2", region: "address-level1", postal: "postal-code", country: "country-name", website: "url" }

export function NdaText() {
  return <div className="nda-copy"><p className="eyebrow">Version {ndaVersion}</p>{ndaSections.map(([label, entry]) => <div key={label}><h3>{label}</h3><p>{entry}</p></div>)}</div>
}

function RepeatedFields<T extends Record<string, string>>({ label, fields, blank, entries, update }: { label: string; fields: Record<keyof T, string>; blank: T; entries: T[]; update: (rows: T[]) => void }) {
  return <section className="hiring-group">
    <h3>{label}</h3>
    {entries.map((row, index) => <fieldset className="history-card" key={index}><legend>{label} {index + 1}</legend>
      <div className="field-row">{(Object.keys(fields) as (keyof T)[]).map((key) => {
        const assign = (value: string) => update(entries.map((entry, i) => i === index ? { ...entry, [key]: value } : entry))
        return <label key={String(key)}>{fields[key]}{key === "details"
          ? <Textarea maxLength={1200} value={row[key]} onChange={(event) => assign(event.target.value)} />
          : <Input type={key === "start" ? "month" : "text"} placeholder={key === "end" ? "YYYY-MM or ongoing" : undefined} maxLength={150} value={row[key]} onChange={(event) => assign(event.target.value)} />}</label>
      })}</div>
      {entries.length > 1 && <button type="button" className="text-link" onClick={() => update(entries.filter((_, i) => index !== i))}>Remove entry {index + 1}</button>}
    </fieldset>)}
    <button className="action outline" type="button" disabled={entries.length >= maxEntries} onClick={() => update([...entries, { ...blank }])}><Plus size={16} /> Add {label === "Work experience" ? "another role" : "education"}</button>
  </section>
}

export function CareersApplication() {
  const reduced = useReducedMotion()
  const heading = useRef<HTMLHeadingElement>(null)
  const requestId = useRef("")
  const [access, setAccess] = useState<"checking" | "locked" | "unlocked">("checking")
  const [step, setStep] = useState(0)
  const [status, setStatus] = useState("")
  const [busy, setBusy] = useState(false)
  const [candidate, setCandidate] = useState(emptyCandidate)
  const [work, setWork] = useState([{ ...defaults }])
  const [education, setEducation] = useState([{ ...educationDefaults }])
  const [uploads, setUploads] = useState<Partial<Record<UploadKey, File>>>({})
  const [started, setStarted] = useState("")
  const [signature, setSignature] = useState("")
  const [consent, setConsent] = useState(false)
  const [signedAt, setSignedAt] = useState("")
  const [certified, setCertified] = useState(false)
  const [receipt, setReceipt] = useState<{ reference: string; emailed: boolean; signedNda: string }>()

  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/careers/access", { signal: controller.signal, cache: "no-store" })
      .then((response) => response.json()).then((result) => {
        setStarted(new Date().toLocaleDateString(undefined, { dateStyle: "long" }))
        setAccess(result.unlocked ? "unlocked" : "locked")
      }).catch(() => {
        if (!controller.signal.aborted) setAccess("locked")
      })
    return () => controller.abort()
  }, [])

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = new FormData(event.currentTarget).get("code")
    setStatus("")
    setBusy(true)
    try {
      const response = await fetch("/api/careers/access", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }),
      })
      const result = await response.json()
      if (!response.ok) { setStatus(result.error); return }
      setStarted(new Date().toLocaleDateString(undefined, { dateStyle: "long" }))
      setAccess("unlocked")
    } catch { setStatus("Couldn’t reach the application. Try again in a moment.") }
    finally { setBusy(false) }
  }

  function move(next: number) {
    setStatus("")
    setStep(next)
    requestId.current = ""
    setCertified(false)
    if (next === 0) { setConsent(false); setSignature(""); setSignedAt("") }
  }

  function verifySignature(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (signature.trim().normalize("NFC").toLocaleLowerCase() !== candidate.legalName.trim().normalize("NFC").toLocaleLowerCase()) {
      setStatus("Type your full legal name exactly as entered on your application.")
      return
    }
    setSignedAt(new Date().toISOString())
    move(2)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!certified) return
    setStatus("")
    setBusy(true)
    const data = new FormData()
    requestId.current ||= crypto.randomUUID()
    data.append("application", JSON.stringify({ id: requestId.current, candidate, work, education, signature, consent, signedAt, certified, ndaVersion }))
    for (const [key, file] of Object.entries(uploads)) if (file) data.append(key, file)
    try {
      const response = await fetch("/api/careers/submit", { method: "POST", body: data })
      const result = await response.json()
      if (!response.ok || !result.accepted) {
        setStatus(result.error || "Your application hasn’t been sent.")
        if (response.status === 403) setAccess("locked")
        return
      }
      setReceipt({ reference: result.reference, emailed: result.emailed, signedNda: result.signedNda })
      setCandidate(emptyCandidate())
      setWork([{ ...defaults }])
      setEducation([{ ...educationDefaults }])
      setUploads({})
      setSignature("")
    } catch { setStatus("We couldn’t confirm submission. Keep this page open and retry.") }
    finally { setBusy(false) }
  }

  function field(key: CandidateKey) {
    const [label, maxLength] = candidateFields[key]
    const required = requiredFields.has(key)
    return <label key={key}>{label}{!required && <span className="optional-mark">Optional</span>}
      {maxLength > 1000
        ? <Textarea required={required} maxLength={maxLength} value={candidate[key]} onChange={(event) => setCandidate({ ...candidate, [key]: event.target.value })} />
        : <Input required={required} maxLength={maxLength} type={key === "email" ? "email" : ["github", "linkedin", "website"].includes(key) ? "url" : key === "phone" ? "tel" : "text"} autoComplete={autocomplete[key]} value={candidate[key]} onChange={(event) => setCandidate({ ...candidate, [key]: event.target.value })} />}
    </label>
  }

  if (access === "checking") return <p role="status">Checking application access…</p>
  if (access === "locked") return <form className="glass content-card inquiry-form shine-panel" onSubmit={unlock}>
    <LockKeyhole /><h2>Unlock your application</h2><p>Use the access code you received from Alpha Systems Careers.</p>
    <label>Access code<Input name="code" type="password" autoComplete="off" required maxLength={160} /></label>
    <div className="actions"><button type="submit" className="action primary" disabled={busy}>{busy ? "Checking…" : "Unlock application"}</button><Link href="/careers/nda" className="text-link">Read the applicant NDA</Link></div>
    {status && <p className="field-error" role="alert">{status}</p>}
  </form>
  if (receipt) return <div className="glass content-card inquiry-form">
    <Check /><h2>Application submitted</h2><p>Reference {receipt.reference}. {receipt.emailed ? "Your signed NDA was sent to your email address." : "We couldn’t confirm delivery of your NDA copy. Download it here."}</p>
    <div className="actions"><a className="action primary" href={`data:application/pdf;base64,${receipt.signedNda}`} download="alpha-systems-signed-nda.pdf"><FileDown size={17} /> Download signed NDA</a></div>
  </div>

  return <div className="hiring">
    <ol className="stepper" aria-label="Application progress">{stepNames.map((name, index) => <li key={name} aria-current={step === index ? "step" : undefined}>
      {index < step ? <button type="button" onClick={() => move(index)} disabled={busy}><Check size={16} /> {name}</button> : <span><b>{index + 1}</b> {name}</span>}
    </li>)}</ol>
    <AnimatePresence mode="wait" initial={false}>
      <motion.form key={step} className="glass content-card inquiry-form hiring-step shine-panel"
        initial={reduced ? false : { opacity: 0, filter: "blur(6px)", transform: "translateY(9px)" }}
        animate={{ opacity: 1, filter: "blur(0px)", transform: "translateY(0px)" }}
        exit={reduced ? {} : { opacity: 0, filter: "blur(4px)", transition: { duration: .16 } }}
        transition={{ duration: reduced ? 0 : .28 }} onAnimationComplete={() => heading.current?.focus({ preventScroll: true })}
        onSubmit={step === 0 ? (event) => { event.preventDefault(); move(1) } : step === 1 ? verifySignature : submit}>
        <h2 ref={heading} tabIndex={-1}>{["Build your application", "Read and sign the NDA", "Review your submission"][step]}</h2>
        {step === 0 && <>
          <p>{started && <>Started {started}. </>}Fields marked optional can be skipped. {sensitiveNotice}</p>
          <section className="hiring-group"><h3>Contact and role</h3><div className="field-row">{keys.slice(0, 12).map(field)}</div></section>
          <section className="hiring-group"><h3>Profiles and work samples</h3><div className="field-row">{keys.slice(12, 15).map(field)}</div>{keys.slice(15).map(field)}</section>
          <RepeatedFields label="Work experience" fields={workFields} blank={defaults} entries={work} update={setWork} />
          <RepeatedFields label="Education and training" fields={educationFields} blank={educationDefaults} entries={education} update={setEducation} />
          <section className="hiring-group"><h3>Supporting documents</h3><p>Optional. PDF only, up to 1 MB each.</p>
            {(Object.keys(uploadFields) as UploadKey[]).map((key) => <label key={key}>{uploadFields[key]}
              <Input type="file" accept=".pdf,application/pdf" onChange={(event) => {
                const file = event.target.files?.[0]
                if (file && (!file.name.toLowerCase().endsWith(".pdf") || file.size > maxUploadBytes)) {
                  setStatus("Choose a PDF up to 1 MB.")
                  event.currentTarget.value = ""
                  return
                }
                setStatus("")
                setUploads({ ...uploads, [key]: file })
              }} />
              {uploads[key] && <span className="chosen-file">{uploads[key].name}<button type="button" className="text-link" onClick={(event) => {
                const input = event.currentTarget.closest("label")?.querySelector("input")
                if (input) input.value = ""
                setUploads({ ...uploads, [key]: undefined })
              }}>Remove</button></span>}
            </label>)}
          </section>
        </>}
        {step === 1 && <>
          <p>Review the full agreement before signing. You can also <Link className="text-link" href="/careers/nda" target="_blank">open it separately</Link>.</p>
          <NdaText />
          <label className="native-check"><input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} /> <span>{ndaConsent}</span></label>
          <label>Type your legal name to sign<Input required maxLength={120} value={signature} onChange={(event) => setSignature(event.target.value)} /></label>
        </>}
        {step === 2 && <>
          <section className="history-card">
            <h3>{candidate.legalName}</h3><p>{candidate.role} · {candidate.email}</p>
            <p>{work.filter((entry) => Object.values(entry).some((item) => item.trim())).length} work entries · {education.filter((entry) => Object.values(entry).some((item) => item.trim())).length} education entries</p>
            <p>{Object.values(uploads).filter(Boolean).map((file) => file?.name).join(", ") || "No separate files attached"}</p>
            <p>NDA signed as {signature.trim()} · Version {ndaVersion}</p>
          </section>
          <p>Alpha Systems receives your application and attachments. Your email copy contains your signed NDA.</p>
          <label className="native-check"><input type="checkbox" required checked={certified} onChange={(event) => setCertified(event.target.checked)} /> <span>I confirm this application is accurate and authorize Alpha Systems to use it to evaluate my application.</span></label>
        </>}
        {status && <p className="field-error" role="alert">{status}</p>}
        <div className="actions">
          {step > 0 && <button type="button" className="action outline" disabled={busy} onClick={() => move(step - 1)}>Back</button>}
          <button className="action primary" type="submit" disabled={busy}>{busy ? "Submitting…" : ["Continue to NDA", "Sign and review", "Submit application"][step]}</button>
        </div>
      </motion.form>
    </AnimatePresence>
  </div>
}
