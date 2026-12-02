import { afterEach, beforeEach, expect, it, vi } from "vitest"

beforeEach(() => vi.resetModules())
afterEach(() => vi.unstubAllEnvs())

it.each([undefined, "mail@alphasystems.io", "mailto:mail@alphasystems.io"])(
  "uses the default calendar when the booking setting is %s",
  async (value) => {
    vi.stubEnv("NEXT_PUBLIC_BOOKING_URL", value)
    const { contact } = await import("@/lib/site")
    expect(contact.booking).toBe("https://calendar.app.google/GsJwYi4ek4fZET5x6")
  },
)

it("uses a configured booking website", async () => {
  vi.stubEnv("NEXT_PUBLIC_BOOKING_URL", "https://example.com/schedule")
  const { contact } = await import("@/lib/site")
  expect(contact.booking).toBe("https://example.com/schedule")
})
