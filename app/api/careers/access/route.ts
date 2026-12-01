import type { NextRequest } from "next/server"
import { accessSeconds, accessSettings, authorized, boundedBody, careersCookie, limit, reply, sameOrigin, sameText, sessionValue } from "@/lib/intake-server"

export function GET(request: NextRequest) {
  return reply({ unlocked: authorized(request.cookies.get(careersCookie)?.value) })
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return reply({ error: "Open the application from this website." }, 403)
  if (!limit(request, "careers-access", 12)) return reply({ error: "Too many attempts. Wait a few minutes and try again." }, 429)
  const settings = accessSettings()
  if (!settings) return reply({ error: "Apply through your Alpha Systems hiring contact while online access is being configured." }, 503)
  const body = await boundedBody(request, 700)
  if (!body) return reply({ error: "Check the access code and try again." }, 400)
  const { code } = await new Response(new Uint8Array(body)).json().catch(() => ({}))
  if (typeof code !== "string" || !sameText(code.trim().toUpperCase(), settings.code.toUpperCase())) return reply({ error: "That access code didn’t match." }, 401)
  const response = reply({ unlocked: true })
  response.cookies.set(careersCookie, sessionValue(Date.now() + accessSeconds * 1000, settings), { httpOnly: true, sameSite: "strict", secure: request.nextUrl.protocol === "https:", path: "/api/careers", maxAge: accessSeconds })
  return response
}
