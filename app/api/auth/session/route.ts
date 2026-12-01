import type { NextRequest } from "next/server"
import { reply } from "@/lib/intake-server"
import { readSession } from "@/lib/server/session"

export function GET(request: NextRequest) {
  const user = readSession(request)
  return reply({ user: user ? { email: user.email, name: user.name, picture: user.picture, role: user.role, provider: user.provider } : null })
}
