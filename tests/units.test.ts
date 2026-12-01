import { describe, expect, it } from "vitest"
import { escapeHtml, maskSsn, renderEmail, shortRef } from "@/lib/server/email-layout"
import { formatSsn, validSsn } from "@/lib/hiring"
import { inquiryTypes } from "@/lib/contact"

describe("email layout", () => {
  it("escapes HTML in every value", () => {
    const { html, text } = renderEmail({ preheader: "p", eyebrow: "E", title: "<b>T</b>", sections: [{ heading: "H", rows: [["Name", "<script>x</script>"]] }] })
    expect(html).not.toContain("<script>x")
    expect(html).toContain("&lt;script&gt;")
    expect(text).toContain("Name: <script>x</script>")
    expect(escapeHtml(`"'&`)).toBe("&quot;&#39;&amp;")
  })
  it("skips empty rows and sections", () => {
    const { text } = renderEmail({ preheader: "", eyebrow: "E", title: "T", sections: [{ heading: "Empty", rows: [["A", ""]] }, { heading: "Full", rows: [["B", "yes"]] }] })
    expect(text).not.toContain("Empty")
    expect(text).toContain("B: yes")
  })
  it("shows the company footer with the Google Voice number", () => {
    const { html } = renderEmail({ preheader: "", eyebrow: "E", title: "T", sections: [] })
    expect(html).toContain("Pritchard Company, LLC")
    expect(html).toContain("(941) 529-6467")
    expect(html).not.toContain("822-1354")
  })
  it("masks SSNs and shortens references", () => {
    expect(maskSsn("123-45-6789")).toBe("***-**-6789")
    expect(shortRef("3f9a1c2b-1111-4111-8111-111111111111")).toBe("3F9A1C2B")
  })
})

describe("SSN helpers", () => {
  it("formats as the user types", () => {
    expect(formatSsn("123")).toBe("123")
    expect(formatSsn("12345")).toBe("123-45")
    expect(formatSsn("123456789")).toBe("123-45-6789")
    expect(formatSsn("123-45-67890")).toBe("123-45-6789")
  })
  it("rejects impossible numbers", () => {
    expect(validSsn("123-45-6789")).toBe(true)
    expect(validSsn("000-45-6789")).toBe(false)
    expect(validSsn("666-45-6789")).toBe(false)
    expect(validSsn("912-45-6789")).toBe(false)
    expect(validSsn("123-00-6789")).toBe(false)
    expect(validSsn("123-45-0000")).toBe(false)
  })
})

describe("contact inquiry types", () => {
  it("have unique ids and emojis", () => {
    expect(new Set(inquiryTypes.map((t) => t.id)).size).toBe(inquiryTypes.length)
    inquiryTypes.forEach((t) => expect(t.emoji).toBeTruthy())
  })
})
