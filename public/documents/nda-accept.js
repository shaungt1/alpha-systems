// Vercel serverless function: POST /api/nda-accept
// Records an NDA signature in Supabase and emails a copy to the signer and to Alpha Systems.
//
// Required environment variables (Vercel project settings):
//   SUPABASE_URL                 e.g. https://xxxx.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY    server-side key; never exposed to the browser
//   RESEND_API_KEY               API key from resend.com
//   NDA_FROM_EMAIL               a sender on a domain verified in Resend, e.g. "Alpha Systems <legal@yourdomain.com>"
//   NDA_NOTIFY_EMAIL             the inbox that receives Alpha Systems' own copy

const crypto = require("crypto");

const DOC_TYPES = {
  "client-mutual-nda": { label: "Mutual Non-Disclosure Agreement", required: ["name", "email"] },
  "employee-nda": { label: "Confidentiality and Invention Assignment Agreement", required: ["name", "email", "relationship", "role", "prior_inventions"] },
};
const MAX_BODY_CHARS = 1_500_000;
const hits = new Map(); // best-effort, per-instance rate limit

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 10;
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clip = (v, n) => String(v == null ? "" : v).slice(0, n);

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "method" });
  const ip = clip((req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim(), 64);
  if (limited(ip)) return res.status(429).json({ ok: false, error: "rate" });

  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot: pretend success
  const spec = DOC_TYPES[b.docType];
  if (!spec) return res.status(400).json({ ok: false, error: "docType" });
  const s = b.signer || {};
  for (const f of spec.required) if (!clip(s[f], 2000).trim()) return res.status(400).json({ ok: false, error: "missing " + f });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clip(s.email, 160))) return res.status(400).json({ ok: false, error: "email" });
  const copy = String(b.signedCopyHtml || "");
  if (!copy || copy.length > MAX_BODY_CHARS) return res.status(400).json({ ok: false, error: "copy" });

  const row = {
    doc_type: b.docType,
    doc_id: clip(b.docId, 60),
    doc_version: clip(b.version, 20),
    signer_name: clip(s.name, 120),
    signer_email: clip(s.email, 160).toLowerCase(),
    signer_title: clip(s.title, 120) || null,
    signer_organization: clip(s.organization, 160) || null,
    signer_relationship: clip(s.relationship, 60) || null,
    signer_role: clip(s.role, 160) || null,
    prior_inventions: clip(s.prior_inventions, 1500) || null,
    signed_at: new Date().toISOString(), // authoritative server time
    signed_at_client: clip(b.signedAtIso, 40),
    signed_at_display: clip(b.signedAtDisplay, 80),
    ip_address: ip,
    user_agent: clip(b.userAgent, 400),
    page_url: clip(b.pageUrl, 300),
    copy_sha256: crypto.createHash("sha256").update(copy).digest("hex"),
    signed_copy_html: copy,
  };

  // 1) Keep the record first. If this fails, nothing is emailed and the page offers "Try again".
  const dbRes = await fetch(process.env.SUPABASE_URL + "/rest/v1/nda_signatures", {
    method: "POST",
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: "Bearer " + process.env.SUPABASE_SERVICE_ROLE_KEY,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify(row),
  });
  if (!dbRes.ok) return res.status(500).json({ ok: false, error: "store" });
  const saved = (await dbRes.json())[0] || {};

  // 2) Email the signer and Alpha Systems, with the signed copy attached.
  let emailed = true;
  try {
    const fileName = `Alpha-Systems-${spec.label.replace(/[^A-Za-z]+/g, "-")}-${row.signer_name.replace(/[^A-Za-z0-9]+/g, "-")}.html`;
    const html =
      `<p>Hello ${esc(row.signer_name)},</p>` +
      `<p>This confirms that you electronically signed the <strong>${esc(spec.label)}</strong> with Alpha Systems on <strong>${esc(row.signed_at_display)}</strong>. ` +
      `Your signed copy is attached. Please keep it for your records.</p>` +
      `<p style="color:#667">Alpha Systems is a trade name of Pritchard Company LLC, a Florida limited liability company.<br>Record ID: ${esc(saved.id || "")}</p>`;
    const er = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.NDA_FROM_EMAIL,
        to: [row.signer_email],
        bcc: [process.env.NDA_NOTIFY_EMAIL],
        subject: `Signed: ${spec.label} (Alpha Systems)`,
        html,
        attachments: [{ filename: fileName, content: Buffer.from(copy, "utf8").toString("base64") }],
      }),
    });
    emailed = er.ok;
  } catch (e) {
    emailed = false;
  }
  if (saved.id) {
    await fetch(process.env.SUPABASE_URL + "/rest/v1/nda_signatures?id=eq." + saved.id, {
      method: "PATCH",
      headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: "Bearer " + process.env.SUPABASE_SERVICE_ROLE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ emailed }),
    }).catch(() => {});
  }
  return res.status(200).json({ ok: true, emailed, id: saved.id });
};
