import catalog from "@/docs/alpha-discovery-catalog.json"

export const discovery = catalog
export type Branch = (typeof catalog.branches)[number]
export type Choices = Record<string, string[]>
export type Parameters = {
  timeline: string; deadline: string; investment: string; resources: string[]; constraints: string[]
  startDate?: string; duration?: number; investmentPreferences?: string[]
}
export type Intake = { purpose: string; choices: Choices; notes: string; industry: string; customIndustry?: string; parameters: Parameters }

export function newIntake(purpose = ""): Intake {
  return { purpose, choices: {}, notes: "", industry: "", parameters: { timeline: "", deadline: "", investment: "", resources: [], constraints: [] } }
}

export function restoreIntake(saved: Intake): Intake {
  const params = saved.parameters
  const legacyPreference = ["budget-7", "budget-8"].includes(params.investment) ? params.investment : ""
  return {
    ...saved,
    parameters: {
      ...newIntake().parameters,
      ...params,
      investment: legacyPreference ? "" : params.investment,
      investmentPreferences: [...new Set([...(params.investmentPreferences ?? []), legacyPreference].filter(Boolean))],
    },
  }
}

export const draftKey = "alpha-project-builder:v1"
export function toggleChoice(current: string[], id: string): string[] {
  if (current.includes(id)) return current.filter((value) => value !== id)
  const preferences = ["unsure", "private", "na"]
  if (preferences.includes(id)) return [...current, id]
  return id === "none"
    ? [...current.filter((value) => preferences.includes(value)), id]
    : [...current.filter((value) => value !== "none"), id]
}

export type Item = { id: string; label: string; icon?: string }
export type BlueprintStep = { id: string; label: string; x: number; y: number }

export function compileBrief(branch: Branch, intake: Intake) {
  const groups = branch.groups.flatMap((group) => {
    const selected = intake.choices[group.id] ?? []
    const labels = [...group.options, ...catalog.fallbacks].filter((option) => selected.includes(option.id)).map(({ label }) => label)
    const custom = intake.choices[`${group.id}:custom`]?.[0]?.trim()
    if (selected.includes("other") && custom) labels.push(custom)
    return labels.length ? [{ question: group.question, options: labels }] : []
  })
  return {
    purpose: branch.label,
    groups,
    industry: intake.industry === "other" ? intake.customIndustry ?? "" : catalog.industries.find(({ id }) => id === intake.industry)?.label || "",
    notes: intake.notes.trim(),
    roadmap: branch.template.roadmap,
    openQuestions: branch.template.openQuestions,
    parameters: {
      start: intake.parameters.timeline,
      startDate: intake.parameters.startDate || "",
      duration: intake.parameters.duration || 0,
      investmentPreferences: intake.parameters.investmentPreferences ?? [],
      targetCompletion: intake.parameters.deadline,
      investment: catalog.parameters.investment.find(({ id }) => intake.parameters.investment === id) ?? null,
      resources: parameterLabels(branch.resources, intake.parameters.resources, "None Yet", intake.choices["resources:custom"]?.[0]),
      requirements: parameterLabels(branch.constraints, intake.parameters.constraints, "None Known", intake.choices["constraints:custom"]?.[0]),
    },
  }
}

function parameterLabels(items: Item[], ids: string[], noneLabel: string, custom?: string): string[] {
  return ids.map((id) => {
    if (id === "none") return noneLabel
    if (id === "other" && custom?.trim()) return custom.trim()
    return items.find((item) => item.id === id)?.label || catalog.fallbacks.find((item) => item.id === id)?.label || id
  })
}

export function initialSteps(branch: Branch): BlueprintStep[] {
  return branch.template.flow.split(" → ").map((label, index) => ({
    id: `step-${index + 1}`,
    label,
    x: 24 + (index % 3) * 245,
    y: 40 + Math.floor(index / 3) * 125 + (index % 2) * 25,
  }))
}

export function downloadFile(name: string, contents: string, type: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }))
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = name
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
