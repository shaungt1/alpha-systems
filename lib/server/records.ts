import "server-only"
import type { Attachment } from "./mail"

export type RecordType = "contact" | "application" | "nda" | "builder" | "account" | "mailing"
export type RecordFile = Attachment & { mimeType: string }
export type SaveResult = { ok: boolean; folderUrl?: string | null; error?: string }

/**
 * Saves a submission to Google (Apps Script web app → Sheet row + Drive folder).
 * Never throws: a failed save must not stop the notification email.
 */
export async function saveRecord(input: {
  type: RecordType
  reference: string
  label: string
  record: Record<string, unknown>
  files?: RecordFile[]
}): Promise<SaveResult> {
  const url = process.env.GOOGLE_RECORDS_URL?.trim()
  const token = process.env.GOOGLE_RECORDS_TOKEN?.trim()
  if (!url || !token) return { ok: false, error: "records not configured" }
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, ...input, files: input.files ?? [] }),
      redirect: "follow",
      signal: AbortSignal.timeout(45_000),
      cache: "no-store",
    })
    const result: SaveResult | null = await response.json().catch(() => null)
    if (!result?.ok) console.error("[records] save failed", input.type, result?.error ?? response.status)
    return result ?? { ok: false, error: `HTTP ${response.status}` }
  } catch (error) {
    console.error("[records] unreachable", error)
    return { ok: false, error: "unreachable" }
  }
}
