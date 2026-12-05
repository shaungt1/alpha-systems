import { existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { teamMembers, visibleTeamMembers } from "@/lib/team"

describe("team profiles", () => {
  it("uses unique profile identifiers and complete production content", () => {
    expect(new Set(teamMembers.map(({ id }) => id)).size).toBe(
      teamMembers.length
    )

    for (const member of teamMembers) {
      expect(member.name).toBeTruthy()
      expect(member.role).toBeTruthy()
      expect(member.focus).toBeTruthy()
      expect(member.summary.length).toBeGreaterThan(60)
      expect(member.experience.length).toBeGreaterThanOrEqual(3)
    }
  })

  it("references bundled team images", () => {
    for (const { image } of teamMembers) {
      expect(image.startsWith("/")).toBe(true)
      const path = fileURLToPath(new URL(`../public${image}`, import.meta.url))
      expect(existsSync(path), `Missing team image: ${image}`).toBe(true)
    }
  })

  it("publishes the approved three-person roster while retaining hidden profiles", () => {
    expect(visibleTeamMembers.map(({ id }) => id)).toEqual([
      "shaun-pritchard",
      "rylee-pritchard",
      "ashton-pritchard",
    ])
    expect(teamMembers.find(({ id }) => id === "leah-goplin")?.image).toBe(
      "/team/leah-goplin.png"
    )
  })

  it("keeps external profiles on secure LinkedIn URLs", () => {
    for (const { linkedIn } of teamMembers) {
      if (!linkedIn) continue
      const profile = new URL(linkedIn)
      expect(profile.protocol).toBe("https:")
      expect(profile.hostname).toBe("www.linkedin.com")
    }
  })
})
