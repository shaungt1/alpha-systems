import type { NextRequest } from "next/server"
import { contactLimits, inquiryById } from "@/lib/contact"
import { inquiryAreas, inquirySources } from "@/lib/contact-fields"
import { boundedBody, isEmail, isRequestId, limit, reply, sameOrigin } from "@/lib/intake-server"
import { renderEmail, shortRef, type Row } from "@/lib/server/email-layout"
import { inbox, mailConfigured, sendEmail } from "@/lib/server/mail"
import { saveRecord } from "@/lib/server/records"

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return reply({ error: "Open the form from this website." }, 403)
  if (!limit(request, "contact", 8)) return reply({ error: "Too many requests. Try again in a few minutes." }, 429)
  const buffer = await boundedBody(request, 16_000)
  if (!buffer) return reply({ error: "Your message is too long." }, 413)
  const body: unknown = await new Response(new Uint8Array(buffer)).json().catch(() => null)
  if (!body || typeof body !== "object") return reply({ error: "Check the form and try again." }, 400)
  const fields = body as Record<string, unknown>
  const value = (key: string, max = 200) => (typeof fields[key] === "string" ? (fields[key] as string).trim().slice(0, max) : "")

  if (value("companyFax")) return reply({ accepted: true }) // spam trap: pretend success
  const type = inquiryById(value("inquiryType") || "general")
  const name = value("name", contactLimits.name)
  const email = value("email", contactLimits.email)
  const phone = value("phone", contactLimits.phone)
  const company = value("company", contactLimits.company)
  const role = value("role", 100)
  const area = value("area")
  const source = value("source")
  const subject = value("subject", contactLimits.subject).replace(/[\r\n]+/g, " ")
  const message = typeof fields.message === "string" ? fields.message.trim() : ""
  const id = value("id", 40)
  if (!type || !name || !isEmail(email) || !subject || !message || message.length > contactLimits.message || !isRequestId(id)) {
    return reply({ error: "Enter your name, a valid email address, an inquiry type, a subject, and a message." }, 422)
  }
  if ((area && !inquiryAreas.some((option) => option === area)) || (source && !inquirySources.some((option) => option === source))) {
    return reply({ error: "Check the project area and referral fields." }, 422)
  }
  if (!mailConfigured()) return reply({ error: "Email delivery is being configured. Please call or email us directly." }, 503)

  const ref = shortRef(id)
  const extras: Row[] = type.extra.map((field) => [field.label, value(field.name, field.max ?? 250)])
  const details: Row[] = [["Name", name], ["Email", email], ["Phone", phone], ["Company", company], ["Role", role], ["Project area", area], ["Referral source", source], ["Inquiry type", type.label], ...extras, ["Subject", subject]]

  const record = await saveRecord({
    type: "contact", reference: ref, label: name,
    record: Object.fromEntries([...details, ["Message", message]]),
  })

  const notice = renderEmail({
    preheader: `${type.label} from ${name}: ${subject}`,
    eyebrow: `New ${type.label}`,
    title: subject,
    intro: `${name} sent a message through the website. Reply to this email to answer them directly.`,
    sections: [
      { heading: "Message", paragraphs: [message] },
      { heading: "Contact details", rows: details },
      { heading: "Record", rows: [["Reference", ref], ["Saved to Google Sheet", record.ok ? "Yes — Contacts tab" : "No — this email is the only copy"]] },
    ],
  })
  const sent = await sendEmail({ to: inbox.contact(), replyTo: email, subject: `${type.emoji} New ${type.label} — ${subject} · ${name} (Ref ${ref})`, ...notice }, `contact/${id}/notify`)
  if (!sent.ok) return reply({ error: "We couldn’t deliver your message. Please try again or call us." }, 502)

  const confirmation = renderEmail({
    preheader: "We received your message and will be in touch shortly.",
    eyebrow: "Message received",
    title: `Thanks, ${name.split(" ")[0]} — we’ve got your message`,
    intro: "A member of the Alpha Systems team will review it and contact you shortly. Here’s a copy for your records.",
    sections: [{ heading: "What you sent", rows: [["Inquiry type", type.label], ...extras, ["Subject", subject], ["Message", message]] }, { heading: "Reference", rows: [["Reference", ref]] }],
    note: "If you didn’t send this message, you can ignore this email.",
  })
  const receipt = await sendEmail({ to: email, replyTo: inbox.contact(), subject: `We received your message — Alpha Systems (Ref ${ref})`, ...confirmation }, `contact/${id}/confirm`)

  return reply({ accepted: true, reference: ref, confirmed: receipt.ok })
}
