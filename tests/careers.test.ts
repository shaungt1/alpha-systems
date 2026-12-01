import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { POST as access } from "@/app/api/careers/access/route"
import { POST as submit } from "@/app/api/careers/submit/route"
import { formRequest, jsonRequest, mockNetwork, pdfBytes, setEnv, uuid } from "./helpers"
import { ndaVersion } from "@/lib/hiring"

const candidate = {
  legalName: "Jane Q Applicant", otherNames: "", email: "jane@example.com", phone: "555-0100", address: "1 Main St", city: "Tampa", state: "FL", zip: "33601", country: "United States",
  ssn: "123-45-6789", dob: "1990-01-02", over18: "Yes", authorized: "Yes", sponsorship: "No", previouslyEmployed: "No",
  role: "AI Engineer", employmentType: "Full-time (W-2)", startDate: "2027-01-04", desiredPay: "", relocate: "", travel: "", howHeard: "",
  skills: "TypeScript, Python, LLM agents", project: "", website: "https://jane.dev", linkedin: "https://linkedin.com/in/jane", x: "",
}

async function cookie() {
  const res = await access(jsonRequest("/api/careers/access", { code: "alpha1" }))
  expect(res.status).toBe(200)
  return res.headers.get("set-cookie")!.split(";")[0]
}

function application(overrides: Record<string, unknown> = {}, files = 1) {
  const form = new FormData()
  form.append("application", JSON.stringify({
    id: uuid(), candidate, work: [], education: [{ school: "USF", location: "Tampa, FL", degree: "BS", field: "CS", completed: "Yes", year: "2012" }], references: [],
    workOnResume: true, educationOnResume: false, fileKinds: ["Résumé", "Cover letter"].slice(0, files),
    appSignature: "Jane Q Applicant", appConsent: true, ndaSignature: "jane q applicant", ndaConsent: true, ndaScrolled: true,
    signedAt: new Date(Date.now() + 10 * 60_000).toISOString(), // device clock 10 min fast: must be ignored
    ndaVersion, ...overrides,
  }))
  for (let i = 0; i < files; i++) form.append(`file${i}`, new File([pdfBytes()], i ? "cover.pdf" : "resume.pdf", { type: "application/pdf" }))
  return form
}

describe("careers", () => {
  beforeEach(setEnv)
  afterEach(() => vi.unstubAllGlobals())

  it("accepts the ALPHA1 code in any case and rejects others", async () => {
    expect((await access(jsonRequest("/api/careers/access", { code: "ALPHA1" }))).status).toBe(200)
    expect((await access(jsonRequest("/api/careers/access", { code: "alphajob" }))).status).toBe(401)
  })

  it("builds the packet, saves the full record and masks the SSN in email", async () => {
    const net = mockNetwork()
    const res = await submit(formRequest("/api/careers/submit", application({}, 2), { cookie: await cookie() }))
    const body = await res.json()
    expect(res.status, JSON.stringify(body)).toBe(200)
    expect(body.signedNda.length).toBeGreaterThan(1000)

    const saved = net.records[0]
    expect(saved.type).toBe("application")
    expect(saved.record["Social Security number"]).toBe("123-45-6789")
    expect(saved.record["Work history"]).toBe("On résumé")
    expect(saved.files.map((f) => f.filename)).toEqual(expect.arrayContaining([expect.stringMatching(/^application-jane-q-applicant-.*\.pdf$/), expect.stringMatching(/^signed-nda-/), "01-resume.pdf", "02-cover-letter.pdf"]))

    const [notify, applicant] = net.emails
    expect(notify.to).toEqual(["careers@alphasystems.io"])
    expect(notify.subject).toMatch(/^🚨💼 NEW JOB APPLICATION — Jane Q Applicant · AI Engineer/)
    expect(notify.html).toContain("***-**-6789")
    expect(notify.html).not.toContain("123-45-6789")
    expect(notify.attachments!.map((a) => a.filename)).toEqual(expect.arrayContaining([expect.stringMatching(/redacted\.pdf$/), expect.stringMatching(/^signed-nda-/), "01-resume.pdf"]))
    expect(applicant.to).toEqual(["jane@example.com"])
    expect(applicant.html).not.toContain("6789")
    expect(applicant.attachments).toHaveLength(1)
  })

  it("requires both signatures, the NDA read-through, a valid SSN and a résumé for the on-résumé option", async () => {
    mockNetwork()
    const c = await cookie()
    expect((await submit(formRequest("/api/careers/submit", application({ appSignature: "" }), { cookie: c }))).status).toBe(422)
    expect((await submit(formRequest("/api/careers/submit", application({ ndaSignature: " " }), { cookie: c }))).status).toBe(422)
    expect((await submit(formRequest("/api/careers/submit", application({ ndaScrolled: false }), { cookie: c }))).status).toBe(422)
    expect((await submit(formRequest("/api/careers/submit", application({ candidate: { ...candidate, ssn: "000-12-3456" } }), { cookie: c }))).status).toBe(422)
    expect((await submit(formRequest("/api/careers/submit", application({ fileKinds: ["Other"] }), { cookie: c }))).status).toBe(422)
  })

  it("locks the form without the access cookie", async () => {
    mockNetwork()
    expect((await submit(formRequest("/api/careers/submit", application()))).status).toBe(403)
  })
})

describe("careers signature", () => {
  beforeEach(setEnv)
  afterEach(() => vi.unstubAllGlobals())

  it("accepts a signature the applicant edited (no exact-match rule) and records no prior inventions", async () => {
    const net = mockNetwork()
    const c = await cookie()
    const res = await submit(formRequest("/api/careers/submit", application({ appSignature: "Jane Applicant", ndaSignature: "J. Q. Applicant" }), { cookie: c }))
    expect(res.status, await res.clone().text()).toBe(200)
    expect(net.records[0].record["Prior inventions"]).toBeUndefined()
  })
})
