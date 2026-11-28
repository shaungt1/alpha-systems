import type { NextRequest } from "next/server"
import { candidateFields, educationFields, maxEntries, maxUploadBytes, ndaConsent, ndaSections, ndaTitle, ndaVersion, requiredCandidateFields, workFields, type Candidate, type CandidateKey } from "@/lib/hiring"
import { hiringPdf } from "@/lib/hiring-pdf"
import { authorized, boundedBody, careersCookie, deliver, isEmail, isRequestId, limit, mailSettings, reply, sameOrigin, type Attachment } from "@/lib/intake-server"

function text(record: Record<string, unknown>, key: string) {
  return typeof record[key] === "string" ? record[key].trim() : ""
}

function rows(value: unknown, definitions: Record<string, string>) {
  if (!Array.isArray(value) || value.length > maxEntries) return
  const entries: string[] = []
  for (const item of value) {
    if (!item || typeof item !== "object") return
    const fields = Object.entries(definitions).map(([key, label]) => [label, text(item, key)])
    if (fields.some(([label, entry]) => entry.length > (label === workFields.details ? 1200 : 150))) return
    const entry = fields.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`).join("\n")
    if (entry) entries.push(entry)
  }
  return entries
}

function link(value: string) {
  if (!value) return true
  try { return ["http:", "https:"].includes(new URL(value).protocol) } catch { return false }
}

async function pdfAttachment(data: FormData, key: string) {
  const file = data.get(key)
  if (!file || (file instanceof File && file.size === 0 && !file.name)) return null
  if (!(file instanceof File) || file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf") || file.size > maxUploadBytes || file.size < 5) return false
  const bytes = Buffer.from(await file.arrayBuffer())
  if (bytes.toString("ascii", 0, 5) !== "%PDF-") return false
  return { filename: `${key}.pdf`, content: bytes.toString("base64") }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request) || !authorized(request.cookies.get(careersCookie)?.value)) return reply({ error: "Your access expired. Unlock the application and try again." }, 403)
  if (!limit(request, "careers-submit", 7)) return reply({ error: "Too many attempts. Wait a few minutes and try again." }, 429)
  const primary = process.env.CAREERS_NOTIFY_TO?.trim() || ""
  const fallback = process.env.CAREERS_NOTIFY_FALLBACK_TO?.trim() || ""
  if (process.env.CAREERS_NDA_APPROVED_VERSION !== ndaVersion || !mailSettings() || !isEmail(primary) || !isEmail(fallback) || primary.toLowerCase() === fallback.toLowerCase()) {
    return reply({ error: "Online submission is awaiting hiring and email setup. Your application hasn’t been sent." }, 503)
  }
  const buffer = await boundedBody(request, maxUploadBytes * 3 + 50_000)
  if (!buffer) return reply({ error: "The total upload is too large. Use PDFs up to 1 MB each." }, 413)
  const form = await new Response(new Uint8Array(buffer), { headers: { "Content-Type": request.headers.get("content-type") || "" } }).formData().catch(() => null)
  const payload = form?.get("application")
  if (!form || typeof payload !== "string" || payload.length > 38_000) return reply({ error: "Check the application and try again." }, 400)
  const data: unknown = await new Response(payload).json().catch(() => null)
  if (!data || typeof data !== "object") return reply({ error: "Check the application and try again." }, 400)
  const record = data as Record<string, unknown>
  const fields = record.candidate
  if (!fields || typeof fields !== "object") return reply({ error: "Fill in your application details." }, 422)
  const keys = Object.keys(candidateFields) as CandidateKey[]
  const candidate = Object.fromEntries(keys.map((key) => [key, text(fields as Record<string, unknown>, key)])) as Candidate
  const work = rows(record.work, workFields)
  const education = rows(record.education, educationFields)
  if (requiredCandidateFields.some((key) => !candidate[key]) || keys.some((key) => candidate[key].length > candidateFields[key][1]) ||
      !isEmail(candidate.email) || ![candidate.website, candidate.github, candidate.linkedin].every(link) || !work || !education) {
    return reply({ error: "Check your required details, email address, and profile links." }, 422)
  }
  const signature = text(record, "signature").normalize("NFC")
  const id = text(record, "id")
  const signedAt = new Date(text(record, "signedAt"))
  const age = Date.now() - signedAt.getTime()
  if (record.consent !== true || record.certified !== true || record.ndaVersion !== ndaVersion ||
      signature.toLocaleLowerCase() !== candidate.legalName.normalize("NFC").toLocaleLowerCase() ||
      !isRequestId(id) || !Number.isFinite(age) || age < -60_000 || age > 2 * 60 * 60 * 1000) {
    return reply({ error: "Review the current NDA, type your legal name, and confirm your application before submitting." }, 422)
  }
  const files = await Promise.all(["resume", "cv", "cover-letter"].map((key) => pdfAttachment(form, key)))
  if (files.some((file) => file === false)) return reply({ error: "Use a valid PDF up to 1 MB for each attachment." }, 422)
  const uploads = files.filter((file): file is Attachment => Boolean(file))
  const ref = `Application reference: ${id.slice(0, 8).toUpperCase()}`
  let application: string
  let nda: string
  try {
    [application, nda] = await Promise.all([
      hiringPdf("Employment or contractor application", ref, signedAt, [
        { label: "Candidate details", text: keys.slice(0, 15).filter((key) => candidate[key]).map((key) => `${candidateFields[key][0]}: ${candidate[key]}`).join("\n") },
        ...keys.slice(15).map((key) => ({ label: candidateFields[key][0], text: candidate[key] })),
        { label: "Employment history", text: work.join("\n\n") || "No entries supplied." },
        { label: "Education and training", text: education.join("\n\n") || "No entries supplied." },
        { label: "Application certification", text: `Certified by ${signature}.\nSignature timestamp (UTC): ${signedAt.toISOString()}\nAttachments: ${uploads.map((item) => item.filename).join(", ") || "None"}` },
      ]),
      hiringPdf("Signed applicant confidentiality agreement", ref, signedAt, [
        { label: "Agreement version", text: `${ndaTitle} / ${ndaVersion}` },
        ...ndaSections.map(([label, detail]) => ({ label, text: detail })),
        { label: "Electronic signature record", text: `${ndaConsent}\n\nApplicant signature: ${signature}\nApplicant email: ${candidate.email}\nSignature timestamp (UTC): ${signedAt.toISOString()}` },
      ]),
    ])
  } catch {
    return reply({ error: "We couldn’t prepare the application PDF. Your application hasn’t been sent." }, 500)
  }
  const signed = { filename: "alpha-systems-signed-nda.pdf", content: nda }
  const packet = {
    subject: `Alpha Systems careers application ${id.slice(0, 8).toUpperCase()}`,
    text: `${ref}\n\nApplicant: ${candidate.legalName}\nRole: ${candidate.role}\n\nThe application, signed NDA, and any supplied PDF attachments are included.`,
    reply_to: candidate.email,
    attachments: [{ filename: "alpha-systems-application.pdf", content: application }, signed, ...uploads],
  }
  let receipt = await deliver({ ...packet, to: primary }, `careers/${id}/primary`)
  if (!receipt.ok && [400, 422].includes(receipt.status)) receipt = await deliver({ ...packet, to: fallback }, `careers/${id}/backup`)
  if (!receipt.ok) return reply({ error: "The mail provider hasn’t accepted your application. Keep this page open and retry." }, 502)
  const candidateReceipt = await deliver({
    to: candidate.email,
    subject: "Your signed Alpha Systems NDA",
    text: `Your application was submitted to Alpha Systems.\n${ref}\n\nThe electronically signed confidentiality agreement is attached for your records.`,
    attachments: [signed],
  }, `careers/${id}/candidate`)
  return reply({ accepted: true, reference: id.slice(0, 8).toUpperCase(), emailed: candidateReceipt.ok, signedNda: nda })
}
