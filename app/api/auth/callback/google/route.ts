import { NextResponse, type NextRequest } from "next/server"
import { renderEmail } from "@/lib/server/email-layout"
import { inbox, sendEmail } from "@/lib/server/mail"
import { saveRecord } from "@/lib/server/records"
import { publicOrigin, safeNext, setSession } from "@/lib/server/session"

type IdToken = { iss?: string; aud?: string; email?: string; email_verified?: boolean; name?: string; picture?: string; exp?: number }

export async function GET(request: NextRequest) {
  const origin = publicOrigin(request)
  const fail = (reason: string) => NextResponse.redirect(`${origin}/project-builder?signin=failed&reason=${encodeURIComponent(reason)}`)
  const params = request.nextUrl.searchParams
  let saved: { state?: string; next?: string } = {}
  try { saved = JSON.parse(request.cookies.get("alpha_oauth")?.value || "{}") } catch {}
  if (!params.get("code") || !saved.state || params.get("state") !== saved.state) return fail("state")

  const clientId = process.env.AUTH_GOOGLE_ID?.trim() || ""
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: params.get("code")!, client_id: clientId, client_secret: process.env.AUTH_GOOGLE_SECRET?.trim() || "",
      redirect_uri: `${origin}/api/auth/callback/google`, grant_type: "authorization_code",
    }),
    cache: "no-store",
  }).catch(() => null)
  const tokens: { id_token?: string } | null = tokenResponse?.ok ? await tokenResponse.json().catch(() => null) : null
  if (!tokens?.id_token) return fail("token")
  // The ID token came straight from Google's token endpoint over TLS, so its claims can be read directly.
  let claims: IdToken
  try { claims = JSON.parse(Buffer.from(tokens.id_token.split(".")[1], "base64url").toString("utf8")) } catch { return fail("token") }
  if (claims.aud !== clientId || !["https://accounts.google.com", "accounts.google.com"].includes(claims.iss || "") || !claims.email || claims.email_verified === false) return fail("claims")

  const next = safeNext(saved.next || null)
  const target = new URL(next, origin)
  target.searchParams.set("signedIn", "1")
  const response = NextResponse.redirect(target)
  response.cookies.set("alpha_oauth", "", { path: "/api/auth", maxAge: 0 })
  const user = setSession(response, { email: claims.email, name: claims.name || claims.email, picture: claims.picture, provider: "google" }, origin.startsWith("https://"))

  const ref = Date.now().toString(36).toUpperCase()
  await saveRecord({ type: "account", reference: ref, label: user.email, record: { Email: user.email, Name: user.name, Provider: "Google", Role: user.role, "Signed in from": next } })
  if (user.role === "lead") {
    const notice = renderEmail({ preheader: `${user.name} created an account`, eyebrow: "New account", title: `${user.name} signed up with Google`, sections: [{ heading: "Account", rows: [["Name", user.name], ["Email", user.email], ["Role", "Lead / pre-client"], ["From", next]] }] })
    await sendEmail({ to: inbox.builder(), replyTo: user.email, subject: `👤 New account — ${user.name} (Google)`, ...notice }, `account/${user.email}/${new Date().toISOString().slice(0, 10)}`)
  }
  return response
}
