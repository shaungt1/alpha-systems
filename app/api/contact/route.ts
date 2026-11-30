import type { NextRequest } from "next/server"
import { boundedBody, deliver, isEmail, isRequestId, limit, mailSettings, reply, sameOrigin } from "@/lib/intake-server"
import { inquiryAreas, inquiryDetails, inquirySources } from "@/lib/contact-fields"

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return reply({ error: "Open the form from this website." }, 403)
  if (!limit(request, "contact", 8)) return reply({ error: "Too many requests. Try again in a few minutes." }, 429)
  const buffer = await boundedBody(request, 12_000)
  if (!buffer) return reply({ error: "Your message is too long." }, 413)
  const body: unknown = await new Response(new Uint8Array(buffer)).json().catch(() => null)
  if (!body || typeof body !== "object") return reply({ error: "Check the form and try again." }, 400)
  const fields = body as Record<string, unknown>
  const value = (key: string) => typeof fields[key] === "string" ? fields[key].trim() : ""
  const [name, email, phone, subject, message, id] = ["name", "email", "phone", "subject", "message", "id"].map(value)
  const [company, role, area, source] = ["company", "role", "area", "source"].map(value)
  if (value("companyFax")) return reply({ error: "Check the form and try again." }, 400)
  if (!name || name.length > 100 || !isEmail(email) || phone.length > 36 || !subject || subject.length > 120 || !message || message.length > 2500 || !isRequestId(id)) {
    return reply({ error: "Enter your name, a valid email address, a subject, and a message." }, 422)
  }
  if (company.length > 120 || role.length > 100 || (area && !inquiryAreas.some((item) => area === item)) || (source && !inquirySources.some((item) => source === item))) {
    return reply({ error: "Check the organization, role, project area, and referral fields." }, 422)
  }
  const to = process.env.CONTACT_NOTIFY_TO?.trim()
  if (!mailSettings() || !to || !isEmail(to)) return reply({ error: "Email delivery is being configured. You can open a draft in your email app below." }, 503)
  const details = [`Name: ${name}`, `Email: ${email}`, phone && `Phone: ${phone}`, ...inquiryDetails({ company, role, area, source })].filter(Boolean)
  const result = await deliver({ to, reply_to: email, subject: `Alpha Systems inquiry: ${subject.replace(/[\r\n]+/g, " ")}`, text: `${details.join("\n")}\n\n${message}` }, `contact/${id}`)
  return result.ok ? reply({ accepted: true }) : reply({ error: "The mail provider hasn’t confirmed your message. You can retry or open an email draft." }, 502)
}
