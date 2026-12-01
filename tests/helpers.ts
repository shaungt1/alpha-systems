import { NextRequest } from "next/server"
import { vi } from "vitest"

export const origin = "http://localhost:3001"
let ip = 0

export function setEnv() {
  Object.assign(process.env, {
    RESEND_API_KEY: "re_test", TRANSACTIONAL_FROM: "Alpha Systems <notifications@alphasystems.io>",
    CONTACT_NOTIFY_TO: "mail@alphasystems.io", CAREERS_NOTIFY_TO: "careers@alphasystems.io", CAREERS_NOTIFY_FALLBACK_TO: "backup@example.com",
    NDA_NOTIFY_TO: "nda@alphasystems.io", BUILDER_NOTIFY_TO: "builder@alphasystems.io",
    GOOGLE_RECORDS_URL: "https://script.google.com/macros/s/test/exec", GOOGLE_RECORDS_TOKEN: "tok",
    CAREERS_ACCESS_CODE: "ALPHA1", CAREERS_SESSION_SECRET: "x".repeat(40), AUTH_SECRET: "y".repeat(48),
    COMPANY_SIGNER_NAME: "Test Signer", COMPANY_SIGNER_TITLE: "Founder",
  })
  delete process.env.EMAIL_TEST_REDIRECT_TO
}

export type Sent = { to: string[]; subject: string; html: string; text: string; reply_to?: string; attachments?: { filename: string; content: string }[] }
export type Saved = { type: string; reference: string; record: Record<string, unknown>; files: { filename: string }[] }

/** Mocks Resend + the Apps Script records endpoint and records what was sent. */
export function mockNetwork(options: { resendStatus?: number; recordsOk?: boolean } = {}) {
  const emails: Sent[] = []
  const records: Saved[] = []
  vi.stubGlobal("fetch", vi.fn(async (url: string | URL, init?: RequestInit) => {
    const href = String(url)
    const body = init?.body ? JSON.parse(String(init.body)) : {}
    if (href.includes("api.resend.com")) {
      emails.push(body)
      const status = options.resendStatus ?? 200
      return new Response(JSON.stringify(status === 200 ? { id: `email_${emails.length}` } : { message: "rejected" }), { status })
    }
    if (href.includes("script.google.com")) {
      records.push(body)
      return new Response(JSON.stringify(options.recordsOk === false ? { ok: false, error: "down" } : { ok: true, folderUrl: "https://drive.google.com/drive/folders/test" }))
    }
    throw new Error(`unexpected fetch ${href}`)
  }))
  return { emails, records }
}

export function jsonRequest(path: string, body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`${origin}${path}`, { method: "POST", headers: { "Content-Type": "application/json", Origin: origin, host: "localhost:3001", "x-forwarded-for": `10.0.0.${++ip}`, ...headers }, body: JSON.stringify(body) })
}

export function formRequest(path: string, form: FormData, headers: Record<string, string> = {}) {
  const request = new Request(`${origin}${path}`, { method: "POST", body: form })
  return new NextRequest(`${origin}${path}`, { method: "POST", headers: { "Content-Type": request.headers.get("content-type")!, Origin: origin, host: "localhost:3001", "x-forwarded-for": `10.0.0.${++ip}`, ...headers }, body: request.body, duplex: "half" } as ConstructorParameters<typeof NextRequest>[1])
}

let counter = 0
export const uuid = () => `${(++counter).toString(16).padStart(8, "0")}-1111-4111-8111-111111111111`
export const pdfBytes = () => new TextEncoder().encode("%PDF-1.4\n%test\n")
