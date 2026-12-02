import { NextResponse, type NextRequest } from "next/server"
import { builderPdf } from "@/lib/builder-pdf"
import { readBuilderIntake } from "@/lib/server/builder-intake"
import { planningError, type Entity } from "@/lib/builder-architecture"
import { briefSections, deliveryWorkflow } from "@/lib/builder-review"
import { boundedBody, isEmail, isRequestId, limit, sameOrigin } from "@/lib/intake-server"
import { renderEmail, shortRef, type Row } from "@/lib/server/email-layout"
import { inbox, mailConfigured, sendEmail } from "@/lib/server/mail"
import { saveRecord } from "@/lib/server/records"
import { readSession, setSession } from "@/lib/server/session"
import { company as companyInfo, contact } from "@/lib/site"

export const maxDuration = 60

const json = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "")
const list = (value: unknown, max = 40, each = 300) => (Array.isArray(value) ? value.slice(0, max).map((v) => text(v, each)).filter(Boolean) : [])
const legacyEntity = (id: string, label: string, icon: string, definition = "Project information supplied by the customer."): Entity =>
  ({ id, label, icon, definition, kind: "context", relationship: "Provides context", components: [] })

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: "Open the Project Builder on this website." }, 403)
  if (!limit(request, "builder", 6)) return json({ error: "Too many requests. Try again in a few minutes." }, 429)
  if (!mailConfigured()) return json({ error: "Email delivery is temporarily unavailable. Save your selections and try again later." }, 503)
  const buffer = await boundedBody(request, 3_500_000)
  if (!buffer) return json({ error: "Your blueprint is too large to send." }, 413)
  const body = (await new Response(new Uint8Array(buffer)).json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return json({ error: "Check the form and try again." }, 400)

  const session = readSession(request)
  const id = text(body.id, 40)
  const name = text(body.name, 120) || session?.name || ""
  const deliveryEmail = (body.deliveryEmail === undefined ? session?.email || text(body.email, 254) : text(body.deliveryEmail, 254)).toLowerCase()
  const accountEmail = session?.email || deliveryEmail
  const company = text(body.company, 150)
  const phone = text(body.phone, 36)
  const optIn = body.optIn === true
  if (!isRequestId(id) || !name || !isEmail(deliveryEmail)) return json({ error: "Enter your name and a valid delivery email address." }, 422)

  const validated = readBuilderIntake(body.intake)
  if (body.intake !== undefined && !validated) return json({ error: "Choose a valid project purpose." }, 422)
  const ref = shortRef(id)
  const now = new Date()
  if (validated) {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(now)
    const error = planningError(validated.intake.parameters, today)
    if (error) return json({ error }, 422)
  }
  const legacyBrief = body.brief && typeof body.brief === "object" ? body.brief as Record<string, unknown> : {}
  const brief = validated?.brief ?? legacyBrief
  const params = (brief.parameters && typeof brief.parameters === "object" ? brief.parameters : {}) as Record<string, unknown>
  const groups = Array.isArray(brief.groups) ? brief.groups.slice(0, 30).map((g) => ({ question: text((g as Record<string, unknown>)?.question, 200), options: list((g as Record<string, unknown>)?.options, 40, 150) })).filter((g) => g.question) : []
  const purpose = text(brief.purpose, 150) || "Project"
  const workflow = validated ? deliveryWorkflow(validated.intake.purpose) : []
  const steps = validated ? workflow.map(({ title }) => title) : list(body.steps, 40, 120)
  const roadmap = validated ? [] : list(legacyBrief.roadmap, 30, 300)
  const investment = text((params.investment as Record<string, unknown> | null)?.label, 80)
  const resources = list(params.resources, 30, 150)
  const requirements = list(params.requirements, 30, 150)
  const industry = text(brief.industry, 120)
  const notes = validated?.intake.notes ?? text(brief.notes, 1500)
  const openQuestions = text(brief.openQuestions, 1000)
  const start = validated?.intake.parameters.startDate || text(params.start, 80)
  const target = text(params.targetCompletion, 20)

  // Older sessions submit a compiled brief. Preserve their selections without
  // treating client-provided labels as trusted catalog definitions.
  const architecture = validated?.architecture ?? {
    purpose: legacyEntity("legacy", purpose, "Lightbulb"),
    context: [
      ...(industry ? [legacyEntity("industry", industry, "Building2")] : []),
      ...(notes ? [legacyEntity("idea", "Your design idea", "Lightbulb", notes)] : []),
    ],
    sections: [
      ...groups.map(({ question, options }, index) => ({ id: `discovery-${index}`, title: question, icon: "Workflow", entities: options.map((label, i) => legacyEntity(String(i), label, "Layers")) })),
      { id: "planning", title: "Timeline and Investment", icon: "CalendarDays", entities: [start && `Preferred start: ${start}`, target && `Target completion: ${target}`, investment].filter(Boolean).map((label, i) => legacyEntity(String(i), label, "CalendarDays")) },
      { id: "resources", title: "Available resources", icon: "Boxes", entities: resources.map((label, i) => legacyEntity(String(i), label, "Boxes")) },
      { id: "constraints", title: "Special requirements", icon: "ShieldCheck", entities: requirements.map((label, i) => legacyEntity(String(i), label, "ShieldCheck")) },
    ],
  }
  let pdf: string
  try {
    pdf = await builderPdf({ architecture, name, company, reference: ref, date: now, steps, roadmap, openQuestions, duration: validated?.intake.parameters.duration ?? 0 })
  } catch (error) {
    console.error("[builder] pdf failed", error)
    return json({ error: "We couldn’t create your blueprint PDF. Please try again." }, 500)
  }

  const slug = (company || name).replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "blueprint"
  const filename = `alpha-systems-blueprint-${slug}-${ref}.pdf`
  const session_json = JSON.stringify({ version: 3, reference: ref, created: now.toISOString(), purpose, groups, industry, steps, roadmap, workflow, parameters: { start, target, investment, resources, requirements }, notes, openQuestions, intake: validated?.intake, architecture, sections: briefSections(architecture) }, null, 2)
  const leadRows: Row[] = [["Name", name], ["Email", accountEmail], ["Delivery email", deliveryEmail === accountEmail ? "" : deliveryEmail], ["Company", company], ["Phone", phone], ["Signed in with", session?.provider === "google" ? "Google" : "Name & email"], ["Joined mailing list", optIn], ["Created client account", !session]]

  const saved = await saveRecord({
    type: "builder", reference: ref, label: `${company || name} – ${purpose}`,
    record: { ...Object.fromEntries(leadRows), Purpose: purpose, Industry: industry, Investment: investment, Start: start, "Target completion": target, Workflow: steps.join(" → "), "Session JSON": session_json.slice(0, 45_000), Status: "New lead" },
    files: [{ filename, mimeType: "application/pdf", content: pdf }, { filename: `blueprint-session-${ref}.json`, mimeType: "application/json", content: Buffer.from(session_json).toString("base64") }],
  })
  if (optIn) await saveRecord({ type: "mailing", reference: ref, label: accountEmail, record: { Email: accountEmail, Name: name, Company: company, Source: "Project Builder", Consent: "Opted in on Project Builder download", "Consented at": now.toISOString() } })

  const clientCopy = renderEmail({
    preheader: "Your α1 Project Builder blueprint is attached.",
    eyebrow: "Your project blueprint", title: `${purpose} — your blueprint`,
    intro: `Hi ${name.split(" ")[0]}, thanks for planning your project with Alpha Systems. Your blueprint is attached as a PDF. We’d love to help you take the next step on your journey.`,
    sections: [
      { heading: "Your plan at a glance", rows: [["Direction", purpose], ["Industry", industry], ["Investment", investment], ["Reference", ref]] },
      { heading: "Proposed delivery workflow", list: workflow.length ? workflow.map(({ title, description }) => `${title}. ${description}`) : roadmap.length ? roadmap : steps },
      { heading: "What happens next", paragraphs: [`Choose a time on our calendar to walk through your blueprint. You can also reply to this email, text, or call ${companyInfo.phone}.`] },
    ],
    button: { label: "Choose a time", href: contact.booking },
    note: optIn ? "You joined the Alpha Systems mailing list. You can unsubscribe at any time by replying “unsubscribe”." : undefined,
  })
  const delivered = await sendEmail({ to: deliveryEmail, replyTo: inbox.builder(), subject: `Your Alpha Systems project blueprint (Ref ${ref})`, attachments: [{ filename, content: pdf }], ...clientCopy }, `builder/${id}/client`)

  const lead = renderEmail({
    preheader: `${name} just finished a blueprint: ${purpose}`, eyebrow: "🔥 New Project Builder lead", title: `${name}${company ? ` · ${company}` : ""}`,
    intro: `${name} just completed a project blueprint. Follow up to help them build it. Reply to this email to reach them directly.`,
    sections: [
      { heading: "Lead", rows: leadRows },
      { heading: "Project", rows: [["Direction", purpose], ["Industry", industry], ["Start", start], ["Target completion", target], ["Investment", investment], ["Workflow", steps.join(" → ")]] },
      ...groups.map((g) => ({ heading: g.question, list: g.options })),
      { heading: "Notes", paragraphs: notes ? [notes] : [] },
      { heading: "Record", rows: [["Reference", ref], ["Client emailed", delivered.ok], ["Stored session", saved.ok ? saved.folderUrl : "⚠️ Not saved to Google — keep this email"]] },
    ],
    button: saved.ok && saved.folderUrl ? { label: "Open blueprint folder", href: saved.folderUrl } : undefined,
  })
  await sendEmail({ to: inbox.builder(), replyTo: accountEmail, subject: `🧭🔥 NEW PROJECT BLUEPRINT — ${name}${company ? ` · ${company}` : ""} — FOLLOW UP! (Ref ${ref})`, attachments: [{ filename, content: pdf }], ...lead }, `builder/${id}/lead`)

  const response = json({ accepted: true, reference: ref, emailed: delivered.ok, pdf })
  if (!session) {
    const user = setSession(response, { email: accountEmail, name, provider: "email" }, request.nextUrl.protocol === "https:")
    await saveRecord({ type: "account", reference: ref, label: accountEmail, record: { Email: accountEmail, Name: name, Company: company, Provider: "Name & email", Role: user.role, "Signed up from": "Project Builder" } })
  }
  return response
}
