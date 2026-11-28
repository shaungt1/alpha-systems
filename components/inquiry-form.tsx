"use client"

import { useRef, useState, type FormEvent } from "react"
import { Mail } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { contact } from "@/lib/site"

export function mailDraft(to: string, subject: string, body: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subject.replace(/[\r\n]+/g, " "))}&body=${encodeURIComponent(body)}`
}

export function InquiryForm() {
  const id = useRef("")
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<{ message: string; sent: boolean; draft?: string }>()

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>
    const { name, email, phone, subject, message } = values
    const draft = mailDraft(contact.general, subject, [`Name: ${name}`, `Email: ${email}`, phone && `Phone: ${phone}`, message].filter(Boolean).join("\n\n"))
    id.current ||= crypto.randomUUID()
    setPending(true)
    setResult(undefined)
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, id: id.current }) })
      const data = await response.json()
      if (!response.ok || !data.accepted) {
        setResult({ message: data.error || "We couldn’t confirm delivery.", sent: false, draft })
        return
      }
      form.reset()
      id.current = ""
      setResult({ message: "Your message was submitted to Alpha Systems.", sent: true })
    } catch {
      setResult({ message: "We couldn’t confirm delivery. Retry or open an email draft.", sent: false, draft })
    } finally { setPending(false) }
  }

  return <form className="glass content-card inquiry-form shine-panel" onSubmit={send} onChange={() => { id.current = ""; setResult(undefined) }}>
    <h2>Send us a message</h2><p>Tell us what you’d like to build or improve. Share only information you’re comfortable sending by email.</p>
    <fieldset disabled={pending} className="inquiry-fields">
      <div className="field-row"><label>Name <Input name="name" autoComplete="name" required maxLength={100} /></label><label>Email <Input name="email" autoComplete="email" type="email" required maxLength={254} /></label></div>
      <div className="field-row"><label>Subject <Input name="subject" required maxLength={120} /></label><label>Phone (optional) <Input name="phone" type="tel" autoComplete="tel" maxLength={36} /></label></div>
      <label>How can we help?<Textarea name="message" required rows={6} maxLength={2500} /></label>
      <div hidden><label>Leave this field empty<input name="companyFax" tabIndex={-1} autoComplete="off" /></label></div>
    </fieldset>
    <div className="actions"><button className="action primary" type="submit" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
      {result?.draft && <a className="action outline" href={result.draft}><Mail size={17} /> Open email draft</a>}
    </div>
    <div aria-live="polite">{result && <p className={result.sent ? "form-success" : "field-error"}>{result.message}</p>}</div>
  </form>
}
