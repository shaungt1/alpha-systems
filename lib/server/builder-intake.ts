import { composeArchitecture, noConstraints, noResources, preferenceOptions } from "@/lib/builder-architecture"
import { compileBrief, discovery, newIntake } from "@/lib/project-builder"

const object = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {}
const rawText = (value: unknown, max: number) => typeof value === "string" ? value.slice(0, max) : ""
const pick = (value: unknown, options: readonly string[]) => typeof value === "string" && options.includes(value) ? value : ""
const picks = (value: unknown, options: readonly string[]) => Array.isArray(value) ? options.filter((id) => value.includes(id)) : []
const optionIds = (items: { id: string }[]) => items.map(({ id }) => id)
const day = (value: unknown) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value ? value : ""

export function readBuilderIntake(value: unknown) {
  const raw = object(value)
  const branch = discovery.branches.find(({ id }) => id === raw.purpose)
  if (!branch) return null
  const rawParams = object(raw.parameters)
  const choices = object(raw.choices)
  const fallbackIds = optionIds(preferenceOptions)
  const intake = newIntake(branch.id)
  for (const group of branch.groups) intake.choices[group.id] = picks(choices[group.id], [...optionIds(group.options), ...fallbackIds])
  for (const key of [...branch.groups.map(({ id }) => id), "resources", "constraints"]) {
    const entry = choices[`${key}:custom`]
    intake.choices[`${key}:custom`] = [rawText(Array.isArray(entry) ? entry[0] : null, 130)]
  }
  intake.industry = pick(raw.industry, optionIds(discovery.industries))
  intake.customIndustry = rawText(raw.customIndustry, 120)
  intake.notes = rawText(raw.notes, 2400)
  intake.parameters = {
    timeline: pick(rawParams.timeline, discovery.parameters.timeline),
    startDate: day(rawParams.startDate),
    deadline: day(rawParams.deadline),
    duration: typeof rawParams.duration === "number" && Number.isInteger(rawParams.duration) && rawParams.duration >= 1 && rawParams.duration <= 12 ? rawParams.duration : 0,
    investment: pick(rawParams.investment, optionIds(discovery.parameters.investment)),
    investmentPreferences: picks(rawParams.investmentPreferences, ["budget-7", "budget-8"]),
    resources: picks(rawParams.resources, [...optionIds([...branch.resources, noResources]), ...fallbackIds]),
    constraints: picks(rawParams.constraints, [...optionIds([...branch.constraints, noConstraints]), ...fallbackIds]),
  }
  return { intake, brief: compileBrief(branch, intake), architecture: composeArchitecture(branch, intake) }
}
