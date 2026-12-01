"use client"

import Link from "next/link"
import { useRef, useState, type FormEvent, type ReactNode, type UIEvent } from "react"
import { BadgeCheck, Check, FileDown, FileSignature, ShieldCheck, Upload } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { clientNdaConsent, clientNdaForm, clientNdaSections, clientNdaSubtitle, clientNdaTitle, clientNdaVersion } from "@/lib/client-nda"

type View = "choose" | "ours" | "theirs" | "done"

function ContactFields() {
  return <>
    <div className="field-row"><label>Full name<input name="name" required maxLength={120} autoComplete="name" /></label><label>Title <span className="optional-mark">Optional</span><input name="title" maxLength={120} autoComplete="organization-title" /></label></div>
    <div className="field-row"><label>Company<input name="company" required maxLength={150} autoComplete="organization" /></label><label>Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label></div>
    <label>Phone <span className="optional-mark">Optional</span><input name="phone" type="tel" maxLength={36} autoComplete="tel" /></label>
  </>
}

export function NdaRequest({ source, children, className = "quiet-button" }: { source: string; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<View>("choose")
  const [scrolled, setScrolled] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [typedName, setTypedName] = useState("")
  const [signatureEdit, setSignatureEdit] = useState<string | null>(null)
  const [result, setResult] = useState<{ reference: string; pdf?: string; emailed?: boolean; path: "ours" | "theirs" }>()
  const id = useRef("")

  function reset(next: boolean) {
    setOpen(next)
    if (!next) { setView("choose"); setScrolled(false); setError(""); setResult(undefined); setTypedName(""); setSignatureEdit(null); id.current = "" }
  }

  async function submit(event: FormEvent<HTMLFormElement>, path: "ours" | "theirs") {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const fields = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>
    if (path === "ours" && (fields.signature?.trim().length ?? 0) < 2) { setError("Enter your name to sign."); return }
    id.current ||= crypto.randomUUID()
    const data = new FormData()
    data.append("request", JSON.stringify({ ...fields, id: id.current, path, source, scrolled, consent: fields.consent === "on" }))
    const file = form.get("nda")
    if (path === "theirs" && file instanceof File) data.append("nda", file)
    setBusy(true); setError("")
    try {
      const response = await fetch("/api/nda", { method: "POST", body: data })
      const body = await response.json().catch(() => ({}))
      if (!response.ok || !body.accepted) { setError(body.error || "We couldn’t send your NDA. Please try again."); return }
      setResult({ reference: body.reference, pdf: body.pdf, emailed: body.emailed, path })
      setView("done")
    } catch { setError("We couldn’t reach the server. Please try again.") }
    finally { setBusy(false) }
  }

  const onScroll = (e: UIEvent<HTMLDivElement>) => { const el = e.currentTarget; if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) setScrolled(true) }

  return <>
    <button type="button" className={className} onClick={() => setOpen(true)}>{children}</button>
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent className="alpha-dialog sm:max-w-2xl">
        {view === "choose" && <>
          <DialogHeader><DialogTitle>Do you need an NDA before sharing details?</DialogTitle>
            <DialogDescription>Protect your idea before you tell us about it. Choose how you’d like to handle the agreement.</DialogDescription></DialogHeader>
          <div className="choice-cards">
            <button type="button" onClick={() => setView("ours")}><strong><FileSignature size={17} /> Use Alpha Systems’ NDA</strong><span>Review our mutual NDA — already signed by us — sign it online, and get the fully signed copy by email right away.</span></button>
            <button type="button" onClick={() => setView("theirs")}><strong><Upload size={17} /> Send us your NDA</strong><span>Upload your company’s NDA. We’ll review, sign and return it as soon as possible.</span></button>
          </div>
        </>}

        {view === "ours" && <form onSubmit={(e) => submit(e, "ours")} onChange={(e) => { const t = e.target; if (t instanceof HTMLInputElement && t.name === "name") setTypedName(t.value) }} style={{ display: "grid", gap: ".9rem" }}>
          <DialogHeader><DialogTitle>{clientNdaTitle}</DialogTitle>
            <DialogDescription><BadgeCheck size={15} style={{ display: "inline", verticalAlign: "-3px" }} /> {clientNdaSubtitle} · Signed in advance by Shaun Pritchard, Authorized Representative · Form {clientNdaForm} v{clientNdaVersion}</DialogDescription></DialogHeader>
          <div className="nda-scroll" tabIndex={0} onScroll={onScroll} aria-label="Mutual NDA text">
            <div className="nda-copy">{clientNdaSections.map(([label, text]) => <div key={label}><h3>{label}</h3><p>{text}</p></div>)}</div>
          </div>
          {!scrolled && <p className="scroll-hint">↓ Scroll to the bottom of the agreement to sign.</p>}
          <fieldset disabled={!scrolled || busy} className={scrolled ? undefined : "muted-section"} style={{ border: 0, padding: 0, display: "grid", gap: ".75rem" }}>
            <ContactFields />
            <label>Your signature<input name="signature" required maxLength={120} autoComplete="off" value={signatureEdit ?? typedName} onChange={(e) => setSignatureEdit(e.target.value)} /></label>
            <p className="form-hint">Filled in from your name above. Change it only if you need to.</p>
            <label className="native-check"><input type="checkbox" name="consent" required /> <span>{clientNdaConsent}</span></label>
          </fieldset>
          {error && <p className="field-error" role="alert">{error}</p>}
          <div className="actions"><button type="button" className="action outline" onClick={() => setView("choose")}>Back</button><button className="action primary" disabled={!scrolled || busy}>{busy ? "Signing…" : "Sign and Accept"}</button></div>
          <p className="fine-print">Clicking Sign and Accept with your name above acts as your legal electronic signature. See our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy</Link> notice.</p>
        </form>}

        {view === "theirs" && <form onSubmit={(e) => submit(e, "theirs")} style={{ display: "grid", gap: ".9rem" }}>
          <DialogHeader><DialogTitle>Send us your NDA</DialogTitle><DialogDescription>We’ll review, sign and return it as soon as possible.</DialogDescription></DialogHeader>
          <fieldset disabled={busy} style={{ border: 0, padding: 0, display: "grid", gap: ".75rem" }}>
            <ContactFields />
            <label>Your NDA (PDF, DOC or DOCX, up to 4 MB)<input name="nda" type="file" required accept=".pdf,.doc,.docx" /></label>
            <label>Anything we should know? <span className="optional-mark">Optional</span><textarea name="note" maxLength={1500} rows={3} /></label>
          </fieldset>
          {error && <p className="field-error" role="alert">{error}</p>}
          <div className="actions"><button type="button" className="action outline" onClick={() => setView("choose")}>Back</button><button className="action primary" disabled={busy}>{busy ? "Sending…" : "Send my NDA"}</button></div>
        </form>}

        {view === "done" && result && <div style={{ display: "grid", gap: ".9rem" }} role="status">
          <DialogHeader><DialogTitle><Check size={20} style={{ display: "inline", verticalAlign: "-4px" }} /> {result.path === "ours" ? "Your NDA is signed" : "We received your NDA"}</DialogTitle>
            <DialogDescription>{result.path === "ours"
              ? `The fully signed NDA ${result.emailed ? "was emailed to you" : "is ready to download"}. You can now share your project in confidence. Reference ${result.reference}.`
              : `Thank you — we’ll be back to you as soon as possible. A confirmation was sent to your email. Reference ${result.reference}.`}</DialogDescription></DialogHeader>
          <div className="actions">
            {result.pdf && <a className="action primary" href={`data:application/pdf;base64,${result.pdf}`} download={`alpha-systems-nda-${result.reference}.pdf`}><FileDown size={16} /> Download signed NDA</a>}
            <button type="button" className="action outline" onClick={() => reset(false)}><ShieldCheck size={16} /> Done</button>
          </div>
        </div>}
      </DialogContent>
    </Dialog>
  </>
}
