"use client"

import { useState, type FormEvent } from "react"
import { Mail } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { contact } from "@/lib/site"

export function mailDraft(to: string, subject: string, body: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subject.replace(/[\r\n]+/g, " "))}&body=${encodeURIComponent(body)}`
}

export function InquiryForm({ kind, initialSubject }: { kind: "contact" | "careers"; initialSubject?: string }) {
  const [draft, setDraft] = useState<{ href: string; file: string }>()
  const isJob = kind === "careers"

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const file = fields.get("resume")
    const filename = file instanceof File ? file.name : ""
    const subject = String(fields.get("subject") || "Website inquiry").trim()
    const values = [
      `Name: ${fields.get("name")}`,
      `Email: ${fields.get("email")}`,
      fields.get("phone") ? `Phone: ${fields.get("phone")}` : "",
      fields.get("portfolio") ? `Portfolio: ${fields.get("portfolio")}` : "",
      filename ? `Résumé: ${filename} (attach before sending)` : "",
      String(fields.get("message") ?? "").trim(),
    ].filter(Boolean)
    setDraft({ href: mailDraft(isJob ? contact.careers : contact.general, isJob ? `Alpha Systems application — ${subject}` : subject, values.join("\n\n")), file: filename })
  }

  return (
    <form className="glass content-card inquiry-form" onSubmit={prepare} onChange={() => draft && setDraft(undefined)}>
      <div className="field-row">
        <label>Name <Input name="name" autoComplete="name" required maxLength={100} /></label>
        <label>Email <Input name="email" autoComplete="email" type="email" required maxLength={254} /></label>
      </div>
      <div className="field-row">
        <label>{isJob ? "Role or discipline" : "Subject"} <Input name="subject" required maxLength={120} defaultValue={initialSubject} /></label>
        {isJob
          ? <label>Portfolio URL (optional) <Input name="portfolio" type="url" maxLength={300} placeholder="https://" /></label>
          : <label>Phone (optional) <Input name="phone" type="tel" autoComplete="tel" maxLength={35} /></label>}
      </div>
      <label>{isJob ? "Tell us about your experience" : "How can we help?"}<Textarea name="message" required rows={6} maxLength={1500} /></label>
      {isJob && <label>Résumé (optional) <Input name="resume" type="file" accept=".pdf,.docx,.doc" aria-describedby="resume-hint" /><small id="resume-hint">Attach your résumé in your email app before you send.</small></label>}
      <p className="form-hint">This form prepares an email for you to review and send from your email app.</p>
      <div className="actions"><button className="action primary" type="submit">Prepare email</button>
        {draft && <a className="action outline" href={draft.href}><Mail size={17} /> Open email draft</a>}
      </div>
      <div aria-live="polite">{draft && <p className="form-hint">{draft.file ? `Draft ready. Attach ${draft.file} before sending.` : "Draft ready to open."}</p>}</div>
    </form>
  )
}
