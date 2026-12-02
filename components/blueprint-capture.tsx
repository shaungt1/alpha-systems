"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Check, FileDown } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { Intake } from "@/lib/project-builder"

type User = { email: string; name: string; role: string; provider: string } | null

export function GoogleButton({ href, onBeforeNavigate, label = "Continue with Google" }: { href: string; onBeforeNavigate?: () => boolean; label?: string }) {
  return <a className="google-button" href={href} onClick={(event) => { if (onBeforeNavigate?.() === false) event.preventDefault() }}>
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
    {label}
  </a>
}

export function BlueprintCapture({ intake, autoOpen, signInFailed, onBeforeGoogle, onExportReady }: {
  intake: Intake
  autoOpen?: boolean
  signInFailed?: boolean
  onBeforeGoogle: () => boolean
  onExportReady: () => void
}) {
  const [open, setOpen] = useState(Boolean(autoOpen))
  const [user, setUser] = useState<User>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(signInFailed ? "Google sign-in did not finish. Try again or use your name and email." : "")
  const [done, setDone] = useState<{ reference: string; emailed: boolean; pdf: string }>()
  const id = useRef("")
  const emailField = useRef<HTMLInputElement>(null)
  const emailEdited = useRef(false)

  useEffect(() => {
    if (!open) return
    const request = new AbortController()
    fetch("/api/auth/session", { cache: "no-store", signal: request.signal }).then((r) => r.json()).then(({ user }: { user: User }) => {
      if (request.signal.aborted) return
      setUser(user)
      if (user && emailField.current && !emailField.current.value && !emailEdited.current) emailField.current.value = user.email
    }).catch(() => {})
    return () => request.abort()
  }, [open])

  function download(pdf: string, reference: string) {
    const a = document.createElement("a")
    a.href = `data:application/pdf;base64,${pdf}`
    a.download = `alpha-systems-blueprint-${reference}.pdf`
    a.click()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>
    id.current ||= crypto.randomUUID()
    setBusy(true); setError("")
    try {
      const response = await fetch("/api/builder", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: id.current, name: form.name, deliveryEmail: form.deliveryEmail, company: form.company, phone: form.phone, optIn: form.optIn === "on", intake }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok || !body.accepted) { setError(body.error || "We couldn’t create your blueprint. Please try again."); return }
      setDone({ reference: body.reference, emailed: body.emailed, pdf: body.pdf })
      onExportReady()
      download(body.pdf, body.reference)
    } catch { setError("We couldn’t reach the server. Please try again.") }
    finally { setBusy(false) }
  }

  return <>
    <button type="button" className="action primary" onClick={() => setOpen(true)}><FileDown size={17} /> Download my blueprint (PDF)</button>
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) { setError(""); id.current = ""; emailEdited.current = false } }}>
      <DialogContent className="alpha-dialog blueprint-capture-dialog sm:max-w-lg">
        {done ? <div style={{ display: "grid", gap: ".9rem" }} role="status">
          <DialogHeader><DialogTitle><Check size={20} style={{ display: "inline", verticalAlign: "-4px" }} /> Your blueprint is ready</DialogTitle>
            <DialogDescription>{done.emailed ? "We also emailed you a copy." : "Your download has started."} Reference {done.reference}. Our team will be in touch to help you build it.</DialogDescription></DialogHeader>
          <div className="actions"><button type="button" className="action primary" onClick={() => download(done.pdf, done.reference)}><FileDown size={16} /> Download again</button><button type="button" className="action outline" onClick={() => setOpen(false)}>Done</button></div>
        </div> : <form onSubmit={submit} style={{ display: "grid", gap: ".85rem" }}>
          <DialogHeader><DialogTitle>Get your project blueprint</DialogTitle>
            <DialogDescription>Tell us where to send it. We’ll email you the PDF and save your blueprint so we can walk through it with you.</DialogDescription></DialogHeader>
          {user ? <p className="form-hint">Signed in as <strong>{user.name}</strong> ({user.email}).</p> : <>
            <GoogleButton href="/api/auth/google?next=%2Fproject-builder%3Fresume%3Dexport" onBeforeNavigate={() => {
              if (busy) return false
              if (onBeforeGoogle()) return true
              setError("This browser could not save your plan for Google sign-in. Use your name and email instead.")
              return false
            }} label="Sign up with Google" />
            <div className="or-divider">or sign up with your name and email</div>
          </>}
          <fieldset disabled={busy} className="capture-fields">
            <label>Full name<input name="name" required maxLength={120} autoComplete="name" defaultValue={user?.name ?? ""} key={`n-${user?.email}`} /></label>
            <label>Delivery email<input ref={emailField} name="deliveryEmail" type="email" required maxLength={254} autoComplete="email" defaultValue={user?.email ?? ""} onChange={() => { emailEdited.current = true }} /></label>
            <label>Company <span className="optional-mark">Optional</span><input name="company" maxLength={150} autoComplete="organization" /></label>
            <label>Phone <span className="optional-mark">Optional</span><input name="phone" type="tel" maxLength={36} autoComplete="tel" /></label>
            {!user && <p className="form-hint">We’ll create your free Alpha Systems client account and email your blueprint to you.</p>}
            <label className="native-check"><input type="checkbox" name="optIn" /> <span>Send project tips and Alpha Systems updates to {user ? "my account email" : "my email"} (unsubscribe anytime)</span></label>
          </fieldset>
          {error && <p className="field-error" role="alert">{error}</p>}
          <div className="actions"><button className="action primary" disabled={busy}>{busy ? "Preparing your PDF…" : "Email & download my blueprint"}</button></div>
          <p className="fine-print">By continuing you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy</Link> notice, including creating a user account and receiving emails about your project. Marketing updates are optional. Alpha Systems — Pritchard Company, LLC.</p>
        </form>}
      </DialogContent>
    </Dialog>
  </>
}
