import { company } from "@/lib/site"

export type Row = readonly [label: string, value: string | number | boolean | null | undefined]
export type Section = { heading: string; rows?: Row[]; paragraphs?: string[]; list?: string[] }
export type EmailContent = {
  preheader: string
  eyebrow: string
  title: string
  intro?: string
  sections: Section[]
  button?: { label: string; href: string }
  note?: string
}

export function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
}

const show = (value: Row[1]) => (value === true ? "Yes" : value === false ? "No" : String(value ?? "").trim())
const multiline = (value: string) => escapeHtml(value).replace(/\r?\n/g, "<br>")

const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

/** Branded, email-client-safe HTML (tables + inline styles) plus a plain-text version. */
export function renderEmail(content: EmailContent) {
  const sections = content.sections
    .map((section) => {
      const rows = (section.rows ?? []).filter(([, value]) => show(value))
      if (!rows.length && !section.paragraphs?.length && !section.list?.length) return ""
      const table = rows.length
        ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 4px">${rows
            .map(
              ([label, value]) =>
                `<tr><td style="padding:7px 12px 7px 0;width:38%;vertical-align:top;font:600 13px/1.5 ${font};color:#4a5b6c;border-bottom:1px solid #eef2f6">${escapeHtml(label)}</td><td style="padding:7px 0;vertical-align:top;font:400 14px/1.6 ${font};color:#0e1c2e;border-bottom:1px solid #eef2f6">${multiline(show(value))}</td></tr>`,
            )
            .join("")}</table>`
        : ""
      const paragraphs = (section.paragraphs ?? []).map((p) => `<p style="margin:0 0 12px;font:400 15px/1.65 ${font};color:#0e1c2e">${multiline(p)}</p>`).join("")
      const list = section.list?.length
        ? `<ul style="margin:0 0 12px;padding-left:20px">${section.list.map((item) => `<li style="margin:0 0 6px;font:400 15px/1.6 ${font};color:#0e1c2e">${multiline(item)}</li>`).join("")}</ul>`
        : ""
      return `<h2 style="margin:28px 0 10px;font:700 17px/1.35 ${font};color:#124c78;border-left:3px solid #2f9be0;padding-left:10px">${escapeHtml(section.heading)}</h2>${paragraphs}${list}${table}`
    })
    .join("")

  const button = content.button
    ? `<p style="margin:28px 0 8px"><a href="${escapeHtml(content.button.href)}" style="display:inline-block;background:#124c78;color:#ffffff;text-decoration:none;font:600 15px/1 ${font};padding:14px 22px;border-radius:8px">${escapeHtml(content.button.label)}</a></p>`
    : ""

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(content.title)}</title></head>
<body style="margin:0;padding:0;background:#f1f5f9">
<span style="display:none!important;opacity:0;color:transparent;max-height:0;overflow:hidden">${escapeHtml(content.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0">
<tr><td style="background:#0e1c2e;padding:22px 32px">
<p style="margin:0;font:700 13px/1 ${font};letter-spacing:.14em;color:#94d6ff">α1 ALPHA SYSTEMS</p>
<p style="margin:8px 0 0;font:400 12px/1.4 ${font};color:#b8c7d6">${escapeHtml(company.tagline)}</p>
</td></tr>
<tr><td style="padding:30px 32px 32px">
<p style="margin:0 0 6px;font:700 12px/1.4 ${font};letter-spacing:.1em;text-transform:uppercase;color:#2f9be0">${escapeHtml(content.eyebrow)}</p>
<h1 style="margin:0 0 14px;font:700 24px/1.3 ${font};color:#0e1c2e">${escapeHtml(content.title)}</h1>
${content.intro ? `<p style="margin:0 0 8px;font:400 16px/1.65 ${font};color:#25364a">${multiline(content.intro)}</p>` : ""}
${sections}${button}
${content.note ? `<p style="margin:26px 0 0;font:400 13px/1.6 ${font};color:#5b6b7c">${multiline(content.note)}</p>` : ""}
</td></tr>
<tr><td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 32px">
<p style="margin:0;font:400 11px/1.6 ${font};color:#6b7b8c">${escapeHtml(company.name)} · ${escapeHtml(company.tagline)} — ${escapeHtml(company.legal)}<br>${escapeHtml(company.phone)} · <a href="${escapeHtml(company.url)}" style="color:#124c78">alphasystems.io</a></p>
</td></tr></table></td></tr></table></body></html>`

  const text = [
    `${content.eyebrow.toUpperCase()}`,
    content.title,
    "",
    content.intro ?? "",
    ...content.sections.flatMap((section) => {
      const rows = (section.rows ?? []).filter(([, value]) => show(value))
      if (!rows.length && !section.paragraphs?.length && !section.list?.length) return []
      return ["", `== ${section.heading} ==`, ...(section.paragraphs ?? []), ...(section.list ?? []).map((i) => `- ${i}`), ...rows.map(([l, v]) => `${l}: ${show(v)}`)]
    }),
    ...(content.button ? ["", `${content.button.label}: ${content.button.href}`] : []),
    ...(content.note ? ["", content.note] : []),
    "",
    `--`,
    `${company.name} · ${company.tagline} — ${company.legal}`,
    `${company.phone} · ${company.url}`,
  ].join("\n")

  return { html, text }
}

/** Short human reference from a UUID, e.g. "3F9A1C2B". */
export const shortRef = (id: string) => id.replace(/-/g, "").slice(0, 8).toUpperCase()

export const maskSsn = (ssn: string) => {
  const digits = ssn.replace(/\D/g, "")
  return digits.length >= 4 ? `***-**-${digits.slice(-4)}` : ""
}
