import { createHash, createHmac, createSecretKey, timingSafeEqual } from "node:crypto"
import { NextResponse, type NextRequest } from "next/server"

export const careersCookie = "alpha_careers_access"
export const accessSeconds = 60 * 60 * 2
const buckets = new Map<string, { hits: number; until: number }>()
const emailPattern = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/
export const isEmail = (value: string) => value.length <= 254 && emailPattern.test(value)
export const isRequestId = (value: string) => /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(value)

export function reply(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
}

export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin")
  const fetchSite = request.headers.get("sec-fetch-site")
  if (!origin || (fetchSite && fetchSite !== "same-origin")) return false
  try {
    const url = new URL(origin)
    if (!["https:", "http:"].includes(url.protocol)) return false
    // Next can normalize its internal loopback URL to localhost. The Host
    // header retains the origin the browser actually requested.
    return url.origin === request.nextUrl.origin || url.host === request.headers.get("host")
  } catch { return false }
}

export function limit(request: NextRequest, route: string, max: number) {
  const now = Date.now()
  for (const [key, entry] of buckets) if (entry.until <= now) buckets.delete(key)
  const address = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local"
  const key = `${route}:${address.slice(0, 100)}`
  const entry = buckets.get(key)
  if (entry) return ++entry.hits <= max
  if (buckets.size >= 2500) return false
  buckets.set(key, { hits: 1, until: now + 10 * 60 * 1000 })
  return true
}

export async function boundedBody(request: NextRequest, max: number) {
  if (Number(request.headers.get("content-length")) > max || !request.body) return
  const reader = request.body.getReader()
  const chunks = []
  let size = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > max) { await reader.cancel(); return }
      chunks.push(value)
    }
    return Buffer.concat(chunks, size)
  } finally { reader.releaseLock() }
}

export function accessSettings() {
  const code = process.env.CAREERS_ACCESS_CODE?.trim()
  const secret = process.env.CAREERS_SESSION_SECRET?.trim()
  return code && secret && secret.length >= 32 ? { code, key: createSecretKey(Buffer.from(secret, "utf8")) } : null
}

export function sameText(a: string, b: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest()
  return timingSafeEqual(digest(a), digest(b))
}

export function sessionValue(expiry: number, settings: NonNullable<ReturnType<typeof accessSettings>>) {
  const payload = String(expiry)
  const signature = createHmac("sha256", settings.key).update(`alpha-careers-v1:${payload}:${settings.code}`).digest("base64url")
  return `${payload}.${signature}`
}

export function authorized(token?: string) {
  const settings = accessSettings()
  if (!settings || !token || !/^\d{13}\.[\w-]{43}$/.test(token)) return false
  const expiry = Number(token.split(".")[0])
  return expiry > Date.now() && sameText(token, sessionValue(expiry, settings))
}

export type Attachment = { filename: string; content: string }
type EmailMessage = { to: string; subject: string; text: string; reply_to?: string; attachments?: Attachment[] }

export function mailSettings() {
  const key = process.env.RESEND_API_KEY?.trim()
  const from = process.env.TRANSACTIONAL_FROM?.trim()
  return key && from ? { key, from } : null
}

export async function deliver(message: EmailMessage, id: string) {
  const settings = mailSettings()
  if (!settings) return { ok: false, status: 503 }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${settings.key}`, "Content-Type": "application/json", "Idempotency-Key": id },
      body: JSON.stringify({ ...message, from: settings.from, to: [message.to] }),
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    })
    const result: { id?: string } | null = response.ok ? await response.json().catch(() => null) : null
    return { ok: Boolean(response.ok && result?.id), status: response.status }
  } catch { return { ok: false, status: 502 } }
}
