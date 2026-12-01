import { randomBytes } from "node:crypto"
import { NextResponse, type NextRequest } from "next/server"
import { publicOrigin, safeNext } from "@/lib/server/session"

const oauthCookie = "alpha_oauth"

/** Starts "Sign in with Google". ?next=/path returns the user there afterward. */
export function GET(request: NextRequest) {
  const clientId = process.env.AUTH_GOOGLE_ID?.trim()
  if (!clientId) return NextResponse.json({ error: "Google sign-in isn’t configured." }, { status: 503 })
  const state = randomBytes(24).toString("base64url")
  const next = safeNext(request.nextUrl.searchParams.get("next"))
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth")
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${publicOrigin(request)}/api/auth/callback/google`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  }).toString()
  const response = NextResponse.redirect(url)
  response.cookies.set(oauthCookie, JSON.stringify({ state, next }), { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", path: "/api/auth", maxAge: 600 })
  return response
}
