import { expect, it } from "vitest"
import { builderPdf } from "@/lib/builder-pdf"
import { composeArchitecture } from "@/lib/builder-architecture"
import { discovery, newIntake } from "@/lib/project-builder"
import { PDFDict, PDFDocument, PDFName } from "pdf-lib"

it("renders a complete blueprint export fixture", async () => {
  const branch = discovery.branches.find(({ id }) => id === "new-product")!
  const intake = newIntake(branch.id)
  intake.industry = "technology-and-software"
  intake.choices.target = ["new-product.target.web-application", "new-product.target.mobile-application"]
  intake.choices.capability = ["new-product.capability.artificial-intelligence", "new-product.capability.user-accounts-and-profiles", "private"]
  intake.notes = "Our operators need one workspace for reviewing records and tracking updates.\n\nWe want to start with a prototype for one team and measure time saved before adopting it more widely."
  intake.parameters = { ...intake.parameters, duration: 4, timeline: "1–3 Months", investment: "budget-2", resources: ["prototype"], constraints: ["accessibility"] }
  const result = await builderPdf({ architecture: composeArchitecture(branch, intake), date: new Date("2026-12-01"), reference: "QA-BUILDER", name: "Sample Project Owner", company: "Example Studio", steps: ["Design", "Build", "Validate"], roadmap: branch.template.roadmap, openQuestions: branch.template.openQuestions, duration: 4 })
  const pdf = Buffer.from(result, "base64")
  const document = await PDFDocument.load(pdf)
  expect(document.getTitle()).toBe("α1 Project Blueprint")
  expect(document.getPageCount()).toBeGreaterThanOrEqual(3)
  expect(document.getPage(0).node.Annots()?.size()).toBe(1)
  expect(document.getPage(0).node.Resources()?.lookup(PDFName.of("XObject"), PDFDict).keys()).toHaveLength(2)
  expect(document.getPages().at(-1)?.node.Annots()?.size()).toBe(1)
})

it("renders every catalog icon without PDF path errors", async () => {
  for (const branch of discovery.branches) {
    const intake = newIntake(branch.id)
    for (const group of branch.groups) intake.choices[group.id] = group.options.map(({ id }) => id)
    intake.parameters.resources = branch.resources.map(({ id }) => id)
    intake.parameters.constraints = branch.constraints.map(({ id }) => id)
    const result = await builderPdf({ architecture: composeArchitecture(branch, intake), date: new Date("2026-12-01"), reference: "QA", name: "Sample", company: "", steps: [], roadmap: [], openQuestions: "", duration: 0 })
    expect((await PDFDocument.load(Buffer.from(result, "base64"))).getPageCount()).toBeGreaterThanOrEqual(3)
  }
})
