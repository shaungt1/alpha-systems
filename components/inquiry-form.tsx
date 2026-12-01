"use client"

import Link from "next/link"
import { useRef, useState, type FormEvent } from "react"
import { Check, Mail, Phone } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { contactLimits, inquiryById, inquiryTypes } from "@/lib/contact"
import { inquiryAreas, inquiryDetails, inquirySources } from "@/lib/contact-fields"
import { company, contact } from "@/lib/site"

export function mailDraft(to: string, subject: string, body: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subject.replace(/[\r\n]+/g, " "))}&body=${encodeURIComponent(body)}`
}

export function InquiryForm({ initialType = "general" }: { initialType?: string }) {
  const id = useRef("")
  const [type, setType] = useState(inquiryById(initialType) ? initialType : "general")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [fallbackDraft, setFallbackDraft] = useState("")
  const [done, setDone] = useState<{ reference?: string; confirmed: boolean }>()
  const selected = inquiryById(type)!

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>
    const { name, email, phone, subject, message, company, role, area, source } = values
    const extra = selected.extra.filter((field) => values[field.name]).map((field) => `${field.label}: ${values[field.name]}`)
    const draft = mailDraft(contact.general, subject, [`Name: ${name}`, `Email: ${email}`, phone && `Phone: ${phone}`, ...inquiryDetails({ company, role, area, source }), `Inquiry type: ${selected.label}`, ...extra, message].filter(Boolean).join("\n\n"))
    id.current ||= crypto.randomUUID()
    setPending(true)
    setError("")
    setFallbackDraft("")
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, inquiryType: type, id: id.current }) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.accepted) {
        setError(data.error || "We couldn’t send your message. Please try again.")
        setFallbackDraft(draft)
        return
      }
      form.reset()
      id.current = ""
      setDone({ reference: data.reference, confirmed: data.confirmed === true })
    } catch {
      setError("We couldn’t reach the server. Check your connection and try again.")
      setFallbackDraft(draft)
    } finally { setPending(false) }
  }

  if (done) return <div className="glass content-card inquiry-form shine-panel" role="status">
    <Check /><h2>Thank you — we’ll be in contact shortly.</h2>
    <p>Your message was received.{done.confirmed && " A confirmation was sent to your email."}{done.reference && <> Reference <strong>{done.reference}</strong>.</>}</p>
    <div className="actions"><button className="action outline" onClick={() => setDone(undefined)}>Send another message</button></div>
  </div>

  return <form className="glass content-card inquiry-form shine-panel" onSubmit={send} onChange={() => { id.current = ""; setError(""); setFallbackDraft("") }}>
    <h2>Send us a message</h2>
    <p>Tell us what you’d like to build or improve. Prefer to talk? Call <a className="text-link" href={company.phoneHref}><Phone size={14} aria-hidden /> {company.phone}</a>.</p>
    <fieldset disabled={pending} className="inquiry-fields">
      <label>What can we help with?
        <NativeSelect className="w-full" name="inquiryTypeDisplay" value={type} onChange={(event) => setType(event.target.value)}>
          {inquiryTypes.map((option) => <NativeSelectOption key={option.id} value={option.id}>{option.label}</NativeSelectOption>)}
        </NativeSelect>
      </label>
      <div className="field-row"><label>Name <Input name="name" autoComplete="name" required maxLength={contactLimits.name} /></label><label>Email <Input name="email" autoComplete="email" type="email" required maxLength={contactLimits.email} /></label></div>
      <div className="field-row"><label>Phone <span className="optional-mark">Optional</span><Input name="phone" type="tel" autoComplete="tel" maxLength={contactLimits.phone} /></label><label>Company <span className="optional-mark">Optional</span><Input name="company" autoComplete="organization" maxLength={contactLimits.company} /></label></div>
      <label>Role <span className="optional-mark">Optional</span><Input name="role" autoComplete="organization-title" maxLength={100} /></label>
      <div className="field-row">
        <label>Project area <span className="optional-mark">Optional</span><NativeSelect className="w-full" name="area" defaultValue=""><NativeSelectOption value="">Select an area</NativeSelectOption>{inquiryAreas.map((item) => <NativeSelectOption key={item} value={item}>{item}</NativeSelectOption>)}</NativeSelect></label>
        <label>How did you hear about us? <span className="optional-mark">Optional</span><NativeSelect className="w-full" name="source" defaultValue=""><NativeSelectOption value="">Select a source</NativeSelectOption>{inquirySources.map((item) => <NativeSelectOption key={item} value={item}>{item}</NativeSelectOption>)}</NativeSelect></label>
      </div>
      {selected.extra.length > 0 && <div className="field-row">{selected.extra.map((field) => <label key={field.name}>{field.label} <span className="optional-mark">Optional</span>
        {field.type === "select"
          ? <NativeSelect className="w-full" name={field.name} defaultValue=""><NativeSelectOption value="">Choose…</NativeSelectOption>{field.options!.map((option) => <NativeSelectOption key={option} value={option}>{option}</NativeSelectOption>)}</NativeSelect>
          : <Input name={field.name} type={field.type === "url" ? "url" : "text"} maxLength={field.max ?? 250} />}
      </label>)}</div>}
      {type === "careers" && <p>Applying for a role? Start at <Link className="text-link" href="/careers">Careers</Link>.</p>}
      {type === "project" && <p>Want a head start? Map your idea in the <Link className="text-link" href="/project-builder">α1 Project Builder</Link>.</p>}
      <label>Subject <Input name="subject" required maxLength={contactLimits.subject} /></label>
      <label>How can we help?<Textarea name="message" required rows={6} maxLength={contactLimits.message} /></label>
      <div hidden><label>Leave this field empty<input name="companyFax" tabIndex={-1} autoComplete="off" /></label></div>
    </fieldset>
    <div className="actions"><button className="action primary" type="submit" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
      {fallbackDraft && <a className="action outline" href={fallbackDraft}><Mail size={17} aria-hidden="true" /> Open email draft</a>}
    </div>
    <p className="fine-print">By sending, you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy</Link> notice.</p>
    <div aria-live="polite">{error && <p className="field-error">{error}</p>}</div>
  </form>
}
