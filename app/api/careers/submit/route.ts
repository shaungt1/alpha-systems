import type { NextRequest } from "next/server"
import {
  allowedUpload, candidateFields, candidateKeys, educationFields, eligibilityKeys, filled, legalStatements, maxEducation, maxFiles, maxJobs, maxReferences,
  maxTotalUploadBytes, ndaConsent, ndaForm, ndaSections, ndaSubtitle, ndaTitle, ndaVersion, personalKeys, positionKeys, profileKeys, referenceFields, signatureConsent, validSsn,
  workFields, type Candidate, type CandidateKey,
} from "@/lib/hiring"
import { hiringPdf } from "@/lib/hiring-pdf"
import { authorized, boundedBody, careersCookie, isEmail, isRequestId, limit, reply, sameOrigin } from "@/lib/intake-server"
import { maskSsn, renderEmail, shortRef, type Row } from "@/lib/server/email-layout"
import { inbox, mailConfigured, sendEmail, type Attachment } from "@/lib/server/mail"
import { saveRecord, type RecordFile } from "@/lib/server/records"
import { companySigner } from "@/lib/server/signer"

export const maxDuration = 60

const str = (record: Record<string, unknown>, key: string, max: number) => (typeof record[key] === "string" ? (record[key] as string).trim().slice(0, max) : "")

function rows<T extends Record<string, { label: string; max: number }>>(value: unknown, fields: T, max: number) {
  if (!Array.isArray(value) || value.length > max) return null
  const out: Record<keyof T, string>[] = []
  for (const item of value) {
    if (!item || typeof item !== "object") return null
    const row = Object.fromEntries(Object.entries(fields).map(([key, def]) => [key, str(item as Record<string, unknown>, key, def.max)])) as Record<keyof T, string>
    if (filled(row)) out.push(row)
  }
  return out
}

const describe = <T extends Record<string, { label: string }>>(entries: Record<keyof T, string>[], fields: T, title: (e: Record<keyof T, string>) => string) =>
  entries.map((entry, index) => `${index + 1}. ${title(entry)}\n` + (Object.keys(fields) as (keyof T)[]).filter((k) => entry[k]).map((k) => `   ${fields[k].label}: ${entry[k]}`).join("\n")).join("\n\n")

const link = (value: string) => { if (!value) return true; try { return ["http:", "https:"].includes(new URL(value).protocol) } catch { return false } }

function extension(name: string) {
  const dot = name.lastIndexOf(".")
  return (dot >= 0 ? name.slice(dot).toLowerCase() : "") as keyof typeof allowedUpload
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request) || !authorized(request.cookies.get(careersCookie)?.value)) return reply({ error: "Your access expired. Unlock the application and try again." }, 403)
  if (!limit(request, "careers-submit", 7)) return reply({ error: "Too many attempts. Wait a few minutes and try again." }, 429)
  if (!mailConfigured()) return reply({ error: "Online submission is being configured. Your application hasn’t been sent." }, 503)

  const buffer = await boundedBody(request, maxTotalUploadBytes + 200_000)
  if (!buffer) return reply({ error: "Your files are too large. Keep all uploads under 4 MB in total." }, 413)
  const form = await new Response(new Uint8Array(buffer), { headers: { "Content-Type": request.headers.get("content-type") || "" } }).formData().catch(() => null)
  const payload = form?.get("application")
  if (!form || typeof payload !== "string" || payload.length > 120_000) return reply({ error: "Check the application and try again." }, 400)
  const data: unknown = await new Response(payload).json().catch(() => null)
  if (!data || typeof data !== "object") return reply({ error: "Check the application and try again." }, 400)
  const body = data as Record<string, unknown>
  const raw = (body.candidate && typeof body.candidate === "object" ? body.candidate : {}) as Record<string, unknown>

  // ---- validate candidate ----
  const candidate = Object.fromEntries(candidateKeys.map((key) => [key, str(raw, key, candidateFields[key].max)])) as Candidate
  const missing = candidateKeys.filter((key) => "required" in candidateFields[key] && candidateFields[key].required && !candidate[key])
  if (missing.length) return reply({ error: `Complete the required fields: ${missing.map((key) => candidateFields[key].label).join(", ")}.` }, 422)
  if (!isEmail(candidate.email)) return reply({ error: "Enter a valid email address." }, 422)
  if (!validSsn(candidate.ssn)) return reply({ error: "Enter a valid Social Security number (###-##-####)." }, 422)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(candidate.dob)) return reply({ error: "Enter your date of birth." }, 422)
  if (![candidate.website, candidate.linkedin, candidate.x].every(link)) return reply({ error: "Profile links must start with https://" }, 422)

  const workOnResume = body.workOnResume === true
  const educationOnResume = body.educationOnResume === true
  const work = workOnResume ? [] : rows(body.work, workFields, maxJobs)
  const education = educationOnResume ? [] : rows(body.education, educationFields, maxEducation)
  const references = rows(body.references, referenceFields, maxReferences)
  if (!work || !education || !references) return reply({ error: "Check your work history, education and references." }, 422)

  // ---- signatures ----
  const id = str(body, "id", 40)
  const appSignature = str(body, "appSignature", 120).normalize("NFC")
  const ndaSignature = str(body, "ndaSignature", 120).normalize("NFC")
  const priorInventions = str(body, "priorInventions", 1500)
  const legal = candidate.legalName.normalize("NFC").toLocaleLowerCase()
  const signedAt = new Date(str(body, "signedAt", 40))
  const age = Date.now() - signedAt.getTime()
  if (!isRequestId(id) || body.appConsent !== true || body.ndaConsent !== true || body.ndaScrolled !== true || body.ndaVersion !== ndaVersion ||
      appSignature.toLocaleLowerCase() !== legal || !priorInventions || ndaSignature.toLocaleLowerCase() !== legal || !Number.isFinite(age) || age < -60_000 || age > 6 * 60 * 60 * 1000) {
    return reply({ error: "Sign the application and the NDA with your full legal name exactly as entered." }, 422)
  }

  // ---- uploads ----
  const kinds = Array.isArray(body.fileKinds) ? body.fileKinds.map((k) => String(k).slice(0, 40)) : []
  const uploads: RecordFile[] = []
  let total = 0
  for (let index = 0; index < maxFiles; index++) {
    const file = form.get(`file${index}`)
    if (!file) continue
    if (!(file instanceof File) || file.size < 5) return reply({ error: "One of your files couldn’t be read. Remove it and try again." }, 422)
    const ext = extension(file.name)
    if (!(ext in allowedUpload)) return reply({ error: "Upload PDF, DOC or DOCX files only." }, 422)
    total += file.size
    if (total > maxTotalUploadBytes) return reply({ error: "Keep all uploads under 4 MB in total." }, 413)
    const kind = (kinds[index] || "Document").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w\s-]/g, "").trim() || "Document"
    uploads.push({ filename: `${String(index + 1).padStart(2, "0")}-${kind.replace(/\s+/g, "-").toLowerCase()}${ext}`, mimeType: allowedUpload[ext], content: Buffer.from(await file.arrayBuffer()).toString("base64") })
  }
  if ((workOnResume || educationOnResume) && !kinds.slice(0, uploads.length).some((k: string) => /resume|r.sum|cv/i.test(k.normalize("NFD").replace(/[̀-ͯ]/g, "")))) {
    return reply({ error: "Upload your résumé or CV to use the “on my résumé” option." }, 422)
  }

  // ---- build documents ----
  const ref = shortRef(id)
  const refLine = `Application reference: ${ref}`
  const at = signedAt.toISOString()
  const signer = companySigner()
  const pairs = (keys: CandidateKey[], ssn: "full" | "masked") => keys.filter((k) => candidate[k]).map((k) => `${candidateFields[k].label}: ${k === "ssn" && ssn === "masked" ? maskSsn(candidate.ssn) : candidate[k]}`).join("\n")
  const applicationSections = (ssn: "full" | "masked") => [
    { label: "Personal information", text: pairs(personalKeys, ssn) },
    { label: "Eligibility", text: pairs(eligibilityKeys, ssn) },
    { label: "Position", text: pairs(positionKeys.filter((k) => !["skills", "project"].includes(k)), ssn) },
    { label: "Technical strengths", text: candidate.skills },
    { label: "Project example", text: candidate.project },
    { label: "Profiles", text: pairs(profileKeys, ssn) || "None provided." },
    { label: "Employment history", text: workOnResume ? "See attached résumé / CV (applicant selected “work history is on my résumé”)." : describe(work, workFields, (w) => `${w.title || "Role"} — ${w.employer || "Employer"}`) || "None provided." },
    { label: "Education and training", text: educationOnResume ? "See attached résumé / CV (applicant selected “education is on my résumé”)." : describe(education, educationFields, (e) => `${e.degree || "Program"} — ${e.school || "School"}`) || "None provided." },
    { label: "Professional references", text: describe(references, referenceFields, (r) => r.name || "Reference") || "None provided." },
    { label: "Attached documents", text: uploads.map((u, i) => `${u.filename} (${kinds[i] || "Document"})`).join("\n") || "None." },
    { label: "Equal opportunity employer", text: legalStatements.eeo },
    { label: "Applicant certification and signature", text: [legalStatements.truthful, legalStatements.atWill, legalStatements.verify, legalStatements.eligibility, "", signatureConsent, "", `Signed: ${appSignature}`, `Date and time (UTC): ${at}`, refLine].join("\n") },
  ]
  let fullPdf: string, redactedPdf: string, ndaPdf: string
  try {
    ;[fullPdf, redactedPdf, ndaPdf] = await Promise.all([
      hiringPdf("Application for Employment", refLine, signedAt, applicationSections("full")),
      hiringPdf("Application for Employment", `${refLine} · SSN redacted`, signedAt, applicationSections("masked")),
      hiringPdf(ndaTitle, `Form ${ndaForm} · Version ${ndaVersion} · ${refLine}`, signedAt, [
        { label: ndaSubtitle, text: "Governed by the laws of the State of Florida" },
        ...ndaSections.map(([label, text]) => ({ label, text })),
        { label: "Signatures", text: "The parties have executed this Agreement as of the Effective Date." },
        { label: "Alpha Systems — Pritchard Company LLC, a Florida limited liability company", text: `Signature: ${signer.name}\nName: ${signer.name}\nTitle: ${signer.title}\nDate: ${at} (UTC)\nSigned in advance by an authorized representative and effective on Individual’s acceptance.` },
        { label: "Individual", text: `Signature: ${ndaSignature}\nFull legal name: ${candidate.legalName}\nEmail: ${candidate.email}\nStatus with Alpha Systems: Applicant\nPosition or role: ${candidate.role}\nPrior inventions to exclude: ${priorInventions}\nDate: ${at} (UTC)\n\n${ndaConsent}` },
      ]),
    ])
  } catch (error) {
    console.error("[careers] pdf failed", error)
    return reply({ error: "We couldn’t prepare your application documents. Your application hasn’t been sent." }, 500)
  }
  const slug = candidate.legalName.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "applicant"
  const appFile = { filename: `application-${slug}-${ref}.pdf`, mimeType: "application/pdf", content: fullPdf }
  const appRedacted = { filename: `application-${slug}-${ref}-redacted.pdf`, content: redactedPdf }
  const ndaFile = { filename: `signed-nda-${slug}-${ref}.pdf`, mimeType: "application/pdf", content: ndaPdf }

  // ---- save to Google (full record) ----
  const sheetRow: Record<string, unknown> = {
    ...Object.fromEntries(candidateKeys.map((k) => [candidateFields[k].label, candidate[k]])),
    "Work history": workOnResume ? "On résumé" : describe(work, workFields, (w) => `${w.title} — ${w.employer}`),
    "Education": educationOnResume ? "On résumé" : describe(education, educationFields, (e) => `${e.degree} — ${e.school}`),
    "References": describe(references, referenceFields, (r) => r.name),
    "Application signed": `${appSignature} · ${at}`,
    "NDA signed": `${ndaSignature} · ${at} · ${ndaForm} v${ndaVersion}`,
    "Prior inventions": priorInventions,
    "Status": "New",
  }
  const saved = await saveRecord({ type: "application", reference: ref, label: `${candidate.legalName} – ${candidate.role}`, record: sheetRow, files: [appFile, ndaFile, ...uploads] })

  // ---- notify careers@ (SSN masked) ----
  const summary: Row[] = [["Name", candidate.legalName], ["Position", candidate.role], ["Employment type", candidate.employmentType], ["Available", candidate.startDate],
    ["Email", candidate.email], ["Phone", candidate.phone], ["Location", `${candidate.city}, ${candidate.state} ${candidate.zip}`], ["SSN", maskSsn(candidate.ssn)],
    ["Authorized to work in US", candidate.authorized], ["Needs sponsorship", candidate.sponsorship], ["Desired pay", candidate.desiredPay]]
  const notice = renderEmail({
    preheader: `${candidate.legalName} applied for ${candidate.role}`,
    eyebrow: "New job application",
    title: `${candidate.legalName} — ${candidate.role}`,
    intro: "A new application was submitted. The full application (SSN redacted), the signed NDA and the applicant’s documents are attached. Reply to this email to contact the applicant.",
    sections: [
      { heading: "Applicant", rows: summary },
      { heading: "Profiles", rows: [["Website", candidate.website], ["LinkedIn", candidate.linkedin], ["X.com", candidate.x]] },
      { heading: "Technical strengths", paragraphs: [candidate.skills] },
      { heading: "Experience & education", rows: [["Work history", workOnResume ? "On résumé" : `${work.length} entr${work.length === 1 ? "y" : "ies"}`], ["Education", educationOnResume ? "On résumé" : `${education.length} entr${education.length === 1 ? "y" : "ies"}`], ["References", String(references.length)], ["Documents", uploads.length ? uploads.map((u) => u.filename).join("\n") : "None"]] },
      { heading: "Record", rows: [["Reference", ref], ["Full record (with SSN)", saved.ok ? `Google Drive: ${saved.folderUrl}` : "⚠️ Not saved to Google — keep this email"]] },
    ],
    button: saved.ok && saved.folderUrl ? { label: "Open applicant folder", href: saved.folderUrl } : undefined,
  })
  const attachments: Attachment[] = [appRedacted, { filename: ndaFile.filename, content: ndaFile.content }, ...uploads.map(({ filename, content }) => ({ filename, content }))]
  const subject = `🚨💼 NEW JOB APPLICATION — ${candidate.legalName} · ${candidate.role} (Ref ${ref})`
  let sent = await sendEmail({ to: inbox.careers(), replyTo: candidate.email, subject, attachments, ...notice }, `careers/${id}/notify`)
  const fallback = inbox.careersFallback()
  if (!sent.ok && fallback && [400, 403, 422].includes(sent.status)) sent = await sendEmail({ to: fallback, replyTo: candidate.email, subject, attachments, ...notice }, `careers/${id}/fallback`)
  if (!sent.ok && !saved.ok) return reply({ error: "We couldn’t deliver your application. Keep this page open and try again." }, 502)

  // ---- confirmation to applicant ----
  const confirmation = renderEmail({
    preheader: "We received your application.",
    eyebrow: "Application received",
    title: `Thank you, ${candidate.legalName.split(" ")[0]}`,
    intro: `Your application for ${candidate.role} was received and will be reviewed by our team. If your background is a fit, we’ll contact you using the email and phone number you provided.`,
    sections: [
      { heading: "Your submission", rows: [["Reference", ref], ["Position", candidate.role], ["Submitted (UTC)", at]] },
      { heading: "Your signed agreement", paragraphs: ["A copy of the confidentiality agreement you signed is attached for your records."] },
    ],
    note: "Please don’t reply with sensitive information such as your Social Security number.",
  })
  const copy = await sendEmail({ to: candidate.email, replyTo: inbox.careers(), subject: `Application received — Alpha Systems (Ref ${ref})`, attachments: [{ filename: ndaFile.filename, content: ndaFile.content }], ...confirmation }, `careers/${id}/applicant`)

  return reply({ accepted: true, reference: ref, emailed: copy.ok, signedNda: ndaPdf })
}
