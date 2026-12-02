import "server-only"
import { createHmac, timingSafeEqual } from "node:crypto"
import type { NextRequest, NextResponse } from "next/server"

export type Role = "admin" | "client" | "lead"
export type SessionUser = { email: string; name: string; picture?: string; provider: "google" | "email"; role: Role; exp: number }

export const sessionCookie = "alpha_session"
const maxAge = 60 * 60 * 24 * 30 // 30 days

const secret = () => {
  const value = process.env.AUTH_SECRET?.trim()
  if (!value || value.length < 32) throw new Error("AUTH_SECRET must be set (32+ characters)")
  return value
}
const sign = (payload: string) => createHmac("sha256", secret()).update(`alpha-session-v1.${payload}`).digest("base64url")

function roleFor(email: string, provider: SessionUser["provider"]): Role {
  if (provider !== "google") return "lead"
  const admins = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
  const clients = (process.env.CLIENT_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
  const lower = email.toLowerCase()
  return admins.includes(lower) ? "admin" : clients.includes(lower) ? "client" : "lead"
}

export function setSession(response: NextResponse, user: Omit<SessionUser, "exp" | "role">, secure: boolean) {
  const full: SessionUser = { ...user, role: roleFor(user.email, user.provider), exp: Date.now() + maxAge * 1000 }
  const payload = Buffer.from(JSON.stringify(full)).toString("base64url")
  response.cookies.set(sessionCookie, `${payload}.${sign(payload)}`, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge })
  return full
}

export function readSession(request: NextRequest): SessionUser | null {
  const raw = request.cookies.get(sessionCookie)?.value
  if (!raw) return null
  const [payload, signature] = raw.split(".")
  if (!payload || !signature) return null
  try {
    const expected = Buffer.from(sign(payload))
    const given = Buffer.from(signature)
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
    const user: SessionUser = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"))
    return user.exp > Date.now() ? { ...user, role: roleFor(user.email, user.provider) } : null
  } catch { return null }
}

export function clearSession(response: NextResponse) {
  response.cookies.set(sessionCookie, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 })
}

/** Public origin used for OAuth redirects (must match Google's registered redirect URIs). */
export function publicOrigin(request: NextRequest) {
  const configured = process.env.AUTH_URL?.trim()
  if (configured) return configured.replace(/\/$/, "")
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || request.nextUrl.host
  const proto = request.headers.get("x-forwarded-proto") || request.nextUrl.protocol.replace(":", "")
  return `${proto}://${host}`
}

export const safeNext = (value: string | null) => (value && value.startsWith("/") && !value.startsWith("//") ? value.slice(0, 300) : "/project-builder")
