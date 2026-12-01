import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { POST } from "@/app/api/contact/route"
import { jsonRequest, mockNetwork, setEnv, uuid } from "./helpers"

const valid = () => ({ id: uuid(), inquiryType: "project", name: "Jane Client", email: "jane@example.com", phone: "555-0100", company: "Acme", subject: "New app", message: "We want to build an AI app.", budget: "$25k–$50k", timeline: "1–3 months" })

describe("POST /api/contact", () => {
  beforeEach(setEnv)
  afterEach(() => vi.unstubAllGlobals())

  it("saves the record, notifies mail@ and confirms to the visitor", async () => {
    const net = mockNetwork()
    const res = await POST(jsonRequest("/api/contact", valid()))
    const body = await res.json()
    expect(res.status).toBe(200)
    expect(body.accepted).toBe(true)
    expect(net.records[0]).toMatchObject({ type: "contact", token: "tok" })
    expect(net.records[0].record).toMatchObject({ "Inquiry type": "Start a project", "Budget range": "$25k–$50k", Message: "We want to build an AI app." })
    expect(net.emails).toHaveLength(2)
    expect(net.emails[0].to).toEqual(["mail@alphasystems.io"])
    expect(net.emails[0].reply_to).toBe("jane@example.com")
    expect(net.emails[0].subject).toMatch(/^🚀 New Start a project — New app · Jane Client/)
    expect(net.emails[0].html).toContain("$25k–$50k")
    expect(net.emails[1].to).toEqual(["jane@example.com"])
  })

  it("still emails when Google is down", async () => {
    const net = mockNetwork({ recordsOk: false })
    const res = await POST(jsonRequest("/api/contact", valid()))
    expect(res.status).toBe(200)
    expect(net.emails[0].html).toContain("this email is the only copy")
  })

  it("keeps the organization and referral fields from existing contact forms", async () => {
    const net = mockNetwork()
    const res = await POST(jsonRequest("/api/contact", {
      ...valid(), inquiryType: undefined, role: "Technical lead", area: "Automation and integration", source: "Referral",
    }))
    expect(res.status).toBe(200)
    expect(net.records[0].record).toMatchObject({
      "Inquiry type": "General question", Role: "Technical lead", "Project area": "Automation and integration", "Referral source": "Referral",
    })
    expect(net.emails[0].html).toContain("Automation and integration")
  })

  it("rejects missing fields and cross-site posts", async () => {
    mockNetwork()
    expect((await POST(jsonRequest("/api/contact", { ...valid(), email: "nope" }))).status).toBe(422)
    expect((await POST(jsonRequest("/api/contact", valid(), { Origin: "https://evil.example" }))).status).toBe(403)
  })

  it("silently drops spam", async () => {
    const net = mockNetwork()
    const res = await POST(jsonRequest("/api/contact", { ...valid(), companyFax: "bot" }))
    expect(res.status).toBe(200)
    expect(net.emails).toHaveLength(0)
  })

  it("reports failure if Resend rejects", async () => {
    mockNetwork({ resendStatus: 403 })
    expect((await POST(jsonRequest("/api/contact", valid()))).status).toBe(502)
  })
})
