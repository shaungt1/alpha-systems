import "server-only"

export type Attachment = { filename: string; content: string } // content = base64
export type Email = {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
  attachments?: Attachment[]
}
export type SendResult = { ok: boolean; status: number; id?: string }

export function mailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.TRANSACTIONAL_FROM?.trim())
}

/**
 * Sends one email through Resend.
 * EMAIL_TEST_REDIRECT_TO (local testing only) sends every message to that inbox instead,
 * with the real recipient shown in the subject.
 */
export async function sendEmail(email: Email, idempotencyKey: string): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY?.trim()
  const from = process.env.TRANSACTIONAL_FROM?.trim()
  if (!key || !from) return { ok: false, status: 503 }
  const redirect = process.env.EMAIL_TEST_REDIRECT_TO?.trim()
  const to = redirect || email.to
  const subject = redirect ? `[TEST → ${email.to}] ${email.subject}` : email.subject
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey.slice(0, 256) },
      body: JSON.stringify({
        from,
        to: [to],
        subject: subject.replace(/[\r\n]+/g, " ").slice(0, 900),
        html: email.html,
        text: email.text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
        ...(email.attachments?.length ? { attachments: email.attachments } : {}),
      }),
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    })
    const result: { id?: string; message?: string } | null = await response.json().catch(() => null)
    if (!response.ok) console.error("[mail] Resend rejected", response.status, result?.message)
    return { ok: Boolean(response.ok && result?.id), status: response.status, id: result?.id }
  } catch (error) {
    console.error("[mail] Resend unreachable", error)
    return { ok: false, status: 502 }
  }
}

export const inbox = {
  contact: () => process.env.CONTACT_NOTIFY_TO?.trim() || "mail@alphasystems.io",
  careers: () => process.env.CAREERS_NOTIFY_TO?.trim() || "careers@alphasystems.io",
  careersFallback: () => process.env.CAREERS_NOTIFY_FALLBACK_TO?.trim() || "",
  nda: () => process.env.NDA_NOTIFY_TO?.trim() || "nda@alphasystems.io",
  builder: () => process.env.BUILDER_NOTIFY_TO?.trim() || "builder@alphasystems.io",
}
