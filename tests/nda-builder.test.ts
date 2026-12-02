import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { POST as nda } from "@/app/api/nda/route"
import { POST as builder } from "@/app/api/builder/route"
import { NextResponse } from "next/server"
import { setSession } from "@/lib/server/session"
import { formRequest, jsonRequest, mockNetwork, pdfBytes, setEnv, uuid } from "./helpers"

const person = { name: "Sam Founder", title: "CEO", company: "Startup Co", email: "sam@startup.co", phone: "555-0101" }
const ndaForm = (fields: Record<string, unknown>, file?: File) => {
  const form = new FormData()
  form.append("request", JSON.stringify({ id: uuid(), source: "Project Builder", ...person, ...fields }))
  if (file) form.append("nda", file)
  return form
}

describe("POST /api/nda", () => {
  beforeEach(setEnv)
  afterEach(() => vi.unstubAllGlobals())

  it("ours: executes our NDA, emails the client and notifies nda@", async () => {
    const net = mockNetwork()
    const res = await nda(formRequest("/api/nda", ndaForm({ path: "ours", signature: "sam founder", consent: true, scrolled: true })))
    const body = await res.json()
    expect(res.status, JSON.stringify(body)).toBe(200)
    expect(Buffer.from(body.pdf, "base64").subarray(0, 5).toString()).toBe("%PDF-")
    expect(net.records[0]).toMatchObject({ type: "nda" })
    expect(net.records[0].record.Status).toBe("Executed — sent to client")
    expect(net.emails[0].to).toEqual(["sam@startup.co"])
    expect(net.emails[0].attachments).toHaveLength(1)
    expect(net.emails[1].to).toEqual(["nda@alphasystems.io"])
    expect(net.emails[1].subject).toMatch(/^🔐✅ NDA SENT!! — Startup Co/)
  })

  it("ours: refuses to sign without scrolling or without a signature", async () => {
    mockNetwork()
    expect((await nda(formRequest("/api/nda", ndaForm({ path: "ours", signature: "Sam Founder", consent: true, scrolled: false })))).status).toBe(422)
    expect((await nda(formRequest("/api/nda", ndaForm({ path: "ours", signature: "", consent: true, scrolled: true })))).status).toBe(422)
  })

  it("theirs: stores their file, alerts nda@ and confirms", async () => {
    const net = mockNetwork()
    const res = await nda(formRequest("/api/nda", ndaForm({ path: "theirs", note: "Please sign" }, new File([pdfBytes()], "our-nda.pdf"))))
    expect(res.status).toBe(200)
    expect(net.records[0].files[0].filename).toMatch(/^client-nda-startup-co-.*\.pdf$/)
    expect(net.emails[0].subject).toMatch(/^‼️🔐 NDA REQUEST — ACTION NEEDED!! — Startup Co/)
    expect(net.emails[0].attachments![0].filename).toMatch(/\.pdf$/)
    expect(net.emails[1].to).toEqual(["sam@startup.co"])
  })

  it("theirs: requires a file", async () => {
    mockNetwork()
    expect((await nda(formRequest("/api/nda", ndaForm({ path: "theirs" })))).status).toBe(422)
  })
})

describe("POST /api/builder", () => {
  beforeEach(setEnv)
  afterEach(() => vi.unstubAllGlobals())

  const brief = { purpose: "Build an AI assistant", industry: "Healthcare", notes: "MVP first", roadmap: ["Discovery", "Prototype"], openQuestions: "Data access?", groups: [{ question: "What should it do?", options: ["Answer questions"] }], parameters: { start: "Within 1 month", targetCompletion: "", investment: { label: "$25k–$50k" }, resources: ["Data"], requirements: ["HIPAA"] } }

  it("emails the PDF, alerts builder@, saves the lead, joins the list and creates an account", async () => {
    const net = mockNetwork()
    const res = await builder(jsonRequest("/api/builder", { id: uuid(), name: "Lee Lead", email: "Lee@Example.com", company: "LeadCo", optIn: true, createAccount: true, brief, steps: ["Intake", "Agent", "Review"], diagram: null }))
    const body = await res.json()
    expect(res.status, JSON.stringify(body)).toBe(200)
    expect(Buffer.from(body.pdf, "base64").subarray(0, 5).toString()).toBe("%PDF-")
    expect(net.records.map((r) => r.type)).toEqual(["builder", "mailing", "account"])
    expect(net.records[0].files.map((f) => f.filename)).toEqual([expect.stringMatching(/\.pdf$/), expect.stringMatching(/\.json$/)])
    expect(net.emails[0].to).toEqual(["lee@example.com"])
    expect(net.emails[1].to).toEqual(["builder@alphasystems.io"])
    expect(net.emails[1].subject).toMatch(/^🧭🔥 NEW PROJECT BLUEPRINT — Lee Lead · LeadCo — FOLLOW UP!/)
    expect(res.headers.get("set-cookie")).toContain("alpha_session=")
  })

  it("allows marketing opt-out while still creating the required account", async () => {
    const net = mockNetwork()
    const res = await builder(jsonRequest("/api/builder", { id: uuid(), name: "Lee", email: "lee@example.com", optIn: false, createAccount: false, brief, steps: [] }))
    expect(res.status).toBe(200)
    expect(net.records.map((r) => r.type)).toEqual(["builder", "account"])
    expect(res.headers.get("set-cookie")).toContain("alpha_session=")
  })

  it("requires name and email", async () => {
    mockNetwork()
    expect((await builder(jsonRequest("/api/builder", { id: uuid(), name: "", email: "x", brief }))).status).toBe(422)
  })

  it("uses the edited delivery email without changing the signed-in account", async () => {
    const net = mockNetwork()
    const signIn = NextResponse.json({})
    setSession(signIn, { email: "account@example.com", name: "Lee", provider: "google" }, false)
    const Cookie = signIn.headers.get("set-cookie")!.split(";")[0]
    const res = await builder(jsonRequest("/api/builder", {
      id: uuid(), deliveryEmail: "Delivery@Example.com", optIn: true, brief,
    }, { Cookie }))
    expect(res.status).toBe(200)
    expect(res.headers.get("set-cookie")).toBeNull()
    expect(net.emails[0].to).toEqual(["delivery@example.com"])
    expect(net.emails[1].reply_to).toBe("account@example.com")
    expect(net.records.map(({ type }) => type)).toEqual(["builder", "mailing"])
    expect(net.records[0].record).toMatchObject({ Email: "account@example.com", "Delivery email": "delivery@example.com" })
    expect(net.records[1].record.Email).toBe("account@example.com")
    expect((await builder(jsonRequest("/api/builder", { id: uuid(), deliveryEmail: "", brief }, { Cookie }))).status).toBe(422)
  })

  it("exports the current architecture payload and uses the project booking calendar", async () => {
    const net = mockNetwork()
    const res = await builder(jsonRequest("/api/builder", {
      id: uuid(), name: "Sample Lead", email: "lead@example.com",
      intake: {
        purpose: "new-product",
        industry: "technology-and-software",
        choices: { target: ["new-product.target.web-application", "unsure"] },
        notes: "A browser-accessible workspace.",
      },
      steps: ["Design", "Build"],
    }))
    const result = await res.json()
    expect(res.status, JSON.stringify(result)).toBe(200)
    expect(net.records[0].record.Purpose).toBe("Build a New Product or Application")
    expect(net.records[0].record["Session JSON"]).toEqual(expect.stringContaining("Application services"))
    expect(net.records[0].record.Workflow).toContain("Define the first release")
    expect(net.emails[0].html).toContain("https://calendar.app.google/GsJwYi4ek4fZET5x6")
    expect(Buffer.from(result.pdf, "base64").subarray(0, 5).toString()).toBe("%PDF-")
  })
})
