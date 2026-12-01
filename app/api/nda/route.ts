import type { NextRequest } from "next/server"
import { clientNdaConsent, clientNdaForm, clientNdaSections, clientNdaSubtitle, clientNdaTitle, clientNdaVersion } from "@/lib/client-nda"
import { companySigner } from "@/lib/server/signer"
import { hiringPdf } from "@/lib/hiring-pdf"
import { boundedBody, isEmail, isRequestId, limit, reply, sameOrigin } from "@/lib/intake-server"
import { renderEmail, shortRef, type Row } from "@/lib/server/email-layout"
import { inbox, mailConfigured, sendEmail } from "@/lib/server/mail"
import { saveRecord } from "@/lib/server/records"

export const maxDuration = 60
const maxUpload = 4 * 1024 * 1024
const uploadTypes: Record<string, string> = { ".pdf": "application/pdf", ".doc": "application/msword", ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }
const str = (r: Record<string, unknown>, k: string, max: number) => (typeof r[k] === "string" ? (r[k] as string).trim().slice(0, max) : "")

async function executedNda(details: { name: string; title: string; company: string; email: string; signature: string; at: string; ref: string }) {
  const signer = companySigner()
  return hiringPdf(clientNdaTitle, `Form ${clientNdaForm} · Version ${clientNdaVersion} · Reference ${details.ref}`, new Date(details.at), [
    { label: clientNdaSubtitle, text: "Governed by the laws of the State of Florida" },
    ...clientNdaSections.map(([label, text]) => ({ label, text })),
    { label: "Signatures", text: "The Parties have executed this Agreement as of the Effective Date." },
    { label: "Alpha Systems — Pritchard Company LLC, a Florida limited liability company", text: `Signature: ${signer.name}\nName: ${signer.name}\nTitle: ${signer.title}\nDate: ${details.at} (UTC)\nSigned in advance by an authorized representative and effective on Client’s acceptance.` },
    { label: "Client", text: `Signature: ${details.signature}\nFull legal name: ${details.name}\nTitle: ${details.title || "—"}\nOrganization: ${details.company}\nEmail: ${details.email}\nDate: ${details.at} (UTC)\n\n${clientNdaConsent}` },
  ])
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return reply({ error: "Open the form from this website." }, 403)
  if (!limit(request, "nda", 6)) return reply({ error: "Too many requests. Try again in a few minutes." }, 429)
  if (!mailConfigured()) return reply({ error: "NDA delivery is being configured. Please email nda@alphasystems.io." }, 503)
  const buffer = await boundedBody(request, maxUpload + 60_000)
  if (!buffer) return reply({ error: "Your file is too large. Upload a file under 4 MB." }, 413)
  const form = await new Response(new Uint8Array(buffer), { headers: { "Content-Type": request.headers.get("content-type") || "" } }).formData().catch(() => null)
  const payload = form?.get("request")
  if (!form || typeof payload !== "string") return reply({ error: "Check the form and try again." }, 400)
  const body = (await new Response(payload).json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return reply({ error: "Check the form and try again." }, 400)

  const id = str(body, "id", 40)
  const path_ = str(body, "path", 10)
  const name = str(body, "name", 120), title = str(body, "title", 120), company = str(body, "company", 150)
  const email = str(body, "email", 254), phone = str(body, "phone", 36), note = str(body, "note", 1500), source = str(body, "source", 60)
  if (!isRequestId(id) || !["ours", "theirs"].includes(path_) || !name || !company || !isEmail(email)) return reply({ error: "Enter your name, company and a valid email address." }, 422)
  const ref = shortRef(id)
  const contactRows: Row[] = [["Name", name], ["Title", title], ["Company", company], ["Email", email], ["Phone", phone], ["Requested from", source || "Website"], ["Note", note]]

  if (path_ === "ours") {
    const signature = str(body, "signature", 120).normalize("NFC")
    if (body.consent !== true || body.scrolled !== true || signature.toLocaleLowerCase() !== name.normalize("NFC").toLocaleLowerCase()) {
      return reply({ error: "Scroll through the NDA, type your full name exactly as entered, and check the box to sign." }, 422)
    }
    const at = new Date().toISOString()
    let pdf: string
    try { pdf = await executedNda({ name, title, company, email, signature, at, ref }) }
    catch (error) { console.error("[nda] pdf failed", error); return reply({ error: "We couldn’t prepare the NDA. Please try again." }, 500) }
    const filename = `alpha-systems-mutual-nda-${company.replace(/[^\w]+/g, "-").toLowerCase()}-${ref}.pdf`
    const saved = await saveRecord({ type: "nda", reference: ref, label: `${company} – ${name}`, record: { Path: "Alpha Systems NDA (signed by both)", ...Object.fromEntries(contactRows), "Signed as": signature, "Signed at (UTC)": at, Version: clientNdaVersion, Status: "Executed — sent to client" }, files: [{ filename, mimeType: "application/pdf", content: pdf }] })

    const clientCopy = renderEmail({
      preheader: "Your signed mutual NDA with Alpha Systems is attached.",
      eyebrow: "NDA executed", title: "Your signed NDA with Alpha Systems",
      intro: `Hi ${name.split(" ")[0]}, thank you. Our mutual non-disclosure agreement is now signed by both parties and attached for your records. You can share your project details with us in confidence.`,
      sections: [{ heading: "Agreement", rows: [["Parties", `Pritchard Company, LLC d/b/a Alpha Systems and ${company}`], ["Signed by", `${signature} (${title || "Client"})`], ["Date (UTC)", at], ["Reference", ref]] }],
      button: { label: "Continue in the Project Builder", href: `${process.env.NEXT_PUBLIC_SITE_URL || "https://alphasystems.io"}/project-builder` },
    })
    const delivered = await sendEmail({ to: email, replyTo: inbox.nda(), subject: `Your signed NDA with Alpha Systems (Ref ${ref})`, attachments: [{ filename, content: pdf }], ...clientCopy }, `nda/${id}/client`)
    const notice = renderEmail({
      preheader: `${company} signed the Alpha Systems NDA`, eyebrow: "NDA sent", title: `NDA executed with ${company}`,
      intro: `${name} signed our mutual NDA. The executed copy ${delivered.ok ? "was emailed to them" : "could NOT be emailed to them — send it manually"} and is attached here.`,
      sections: [{ heading: "Client", rows: contactRows }, { heading: "Record", rows: [["Reference", ref], ["Stored copy", saved.ok ? saved.folderUrl : "⚠️ Not saved to Google — keep this email"]] }],
      button: saved.ok && saved.folderUrl ? { label: "Open stored NDA", href: saved.folderUrl } : undefined,
    })
    await sendEmail({ to: inbox.nda(), replyTo: email, subject: `🔐✅ NDA SENT!! — ${company} · ${name} (Ref ${ref})`, attachments: [{ filename, content: pdf }], ...notice }, `nda/${id}/notify`)
    if (!delivered.ok && !saved.ok) return reply({ error: "We couldn’t send your NDA. Please try again." }, 502)
    return reply({ accepted: true, reference: ref, emailed: delivered.ok, pdf })
  }

  // ---- theirs: client uploads their own NDA ----
  const file = form.get("nda")
  if (!(file instanceof File) || file.size < 5) return reply({ error: "Attach your NDA (PDF, DOC or DOCX)." }, 422)
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
  if (!uploadTypes[ext]) return reply({ error: "Upload a PDF, DOC or DOCX file." }, 422)
  if (file.size > maxUpload) return reply({ error: "Upload a file under 4 MB." }, 413)
  const content = Buffer.from(await file.arrayBuffer()).toString("base64")
  const filename = `client-nda-${company.replace(/[^\w]+/g, "-").toLowerCase()}-${ref}${ext}`
  const saved = await saveRecord({ type: "nda", reference: ref, label: `${company} – ${name}`, record: { Path: "Client's own NDA (needs our signature)", ...Object.fromEntries(contactRows), "Original file": file.name.slice(0, 150), Status: "Received — needs review & signature" }, files: [{ filename, mimeType: uploadTypes[ext], content }] })
  const notice = renderEmail({
    preheader: `${company} sent an NDA for Alpha Systems to sign`, eyebrow: "‼️ Action needed", title: `NDA request from ${company}`,
    intro: `${name} sent their own NDA for Alpha Systems to review and sign. Their file is attached. Reply to this email to respond to them.`,
    sections: [{ heading: "Requester", rows: contactRows }, { heading: "Record", rows: [["Reference", ref], ["Stored copy", saved.ok ? saved.folderUrl : "⚠️ Not saved to Google — keep this email"]] }],
    button: saved.ok && saved.folderUrl ? { label: "Open stored file", href: saved.folderUrl } : undefined,
  })
  const sent = await sendEmail({ to: inbox.nda(), replyTo: email, subject: `‼️🔐 NDA REQUEST — ACTION NEEDED!! — ${company} · ${name} (Ref ${ref})`, attachments: [{ filename, content }], ...notice }, `nda/${id}/notify`)
  if (!sent.ok && !saved.ok) return reply({ error: "We couldn’t send your NDA. Please try again or email nda@alphasystems.io." }, 502)
  const confirm = renderEmail({
    preheader: "We received your NDA.", eyebrow: "NDA received", title: "We received your NDA",
    intro: `Thanks, ${name.split(" ")[0]}. Our team will review your NDA and get back to you as soon as possible — usually within one business day.`,
    sections: [{ heading: "Your request", rows: [["Company", company], ["File", file.name], ["Reference", ref]] }],
  })
  await sendEmail({ to: email, replyTo: inbox.nda(), subject: `We received your NDA — Alpha Systems (Ref ${ref})`, ...confirm }, `nda/${id}/client`)
  return reply({ accepted: true, reference: ref })
}
