import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { composeArchitecture, describeChoice, planningError } from "@/lib/builder-architecture"
import { definitions } from "@/lib/builder-definitions"
import vectors from "@/lib/builder-icon-vectors.json"
import { discovery, newIntake, toggleChoice } from "@/lib/project-builder"
import { readBuilderIntake } from "@/lib/server/builder-intake"
import { briefSections, deliveryWorkflow } from "@/lib/builder-review"

describe("Builder architecture", () => {
  it("provides purpose-specific delivery phases and explains every brief section", () => {
    const titles = new Set<string>()
    for (const branch of discovery.branches) {
      const workflow = deliveryWorkflow(branch.id)
      expect(workflow).toHaveLength(4)
      titles.add(workflow.map(({ title }) => title).join("|"))
      for (const phase of workflow) {
        expect(phase.activities).toHaveLength(2)
        expect(phase.description.length).toBeGreaterThan(40)
        expect(vectors).toHaveProperty(phase.icon)
      }
      for (const { lead } of briefSections(composeArchitecture(branch, newIntake(branch.id)))) {
        expect(lead).not.toContain("These selections help us define")
      }
      for (const { options, id } of branch.groups) {
        for (const item of options) expect(describeChoice(item, id).components.length, item.id).toBeGreaterThanOrEqual(2)
      }
    }
    expect(titles.size).toBe(9)
  })

  it("defines every technical choice across all nine purposes and provides vector icons", () => {
    for (const branch of discovery.branches) {
      const svg = readFileSync(new URL(`../public/builder-schematics/${branch.id}.svg`, import.meta.url), "utf8")
      expect(svg).toMatch(/<animate(?:Motion|Transform)?\b/)
      expect(vectors).toHaveProperty(branch.icon)
      const items = [...branch.groups.flatMap(({ options }) => options), ...branch.resources, ...branch.constraints]
      for (const item of items) {
        expect(definitions, item.id).toHaveProperty(item.id.split(".").at(-1)!)
        const entity = describeChoice(item, "target")
        expect(vectors, item.id).toHaveProperty(entity.icon)
        expect(entity.components, item.id).not.toHaveLength(0)
        for (const component of entity.components) expect(vectors, item.id).toHaveProperty(component.icon)
      }
    }
  })

  it("preserves independent guidance, privacy, and other selections", () => {
    const selected = ["web", "mobile"]
    const withPreferences = ["unsure", "private", "na", "other"].reduce(toggleChoice, selected)
    expect(withPreferences).toEqual([...selected, "unsure", "private", "na", "other"])
    expect(toggleChoice(withPreferences, "web")).toEqual(["mobile", "unsure", "private", "na", "other"])
    expect(toggleChoice(withPreferences, "none")).toEqual(["unsure", "private", "na", "none"])
  })

  it("builds the same graph from validated selections and preserves customer wording", () => {
    const branch = discovery.branches.find(({ id }) => id === "new-product")!
    const intake = newIntake(branch.id)
    intake.industry = "other"
    intake.customIndustry = "My industry"
    intake.notes = "First paragraph.\n\nSecond paragraph."
    intake.choices = { target: ["new-product.target.web-application", "other"], "target:custom": ["  My experiment"], capability: ["new-product.capability.artificial-intelligence"] }
    const architecture = composeArchitecture(branch, intake)
    expect(readBuilderIntake(intake)?.architecture).toEqual(architecture)
    expect(architecture.sections[0].entities[0].components.map(({ label }) => label)).toEqual(["User interface", "Application services", "Data storage", "Hosting"])
    expect(architecture.sections[0].entities[1].label).toBe("  My experiment")
    expect(architecture.context[1].definition).toBe(intake.notes)
  })

  it("detects conflicting dates and clamps month arithmetic at month end", () => {
    const params = newIntake().parameters
    expect(planningError({ ...params, startDate: "2027-01-31", duration: 1, deadline: "2027-02-27" }, "2027-01-01")).toMatch(/less time/)
    expect(planningError({ ...params, startDate: "2027-01-31", duration: 1, deadline: "2027-02-28" }, "2027-01-01")).toBe("")
    expect(planningError({ ...params, timeline: "1–3 Months", deadline: "2027-01-30" }, "2027-01-01")).toMatch(/earlier/)
  })
})
