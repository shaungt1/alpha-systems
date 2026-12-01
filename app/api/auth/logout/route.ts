import { NextResponse, type NextRequest } from "next/server"
import { clearSession, publicOrigin } from "@/lib/server/session"

export function GET(request: NextRequest) {
  const response = NextResponse.redirect(`${publicOrigin(request)}/`)
  clearSession(response)
  return response
}
