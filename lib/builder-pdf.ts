import { readFile } from "node:fs/promises"
import path from "node:path"
import fontkit from "@pdf-lib/fontkit"
import { PDFDocument, PDFName, PDFString, rgb, type PDFFont, type PDFPage } from "pdf-lib"
import QRCode from "qrcode"
import vectors from "./builder-icon-vectors.json"
import type { Architecture } from "./builder-architecture"
import { briefSections, deliveryWorkflow } from "./builder-review"
import { brand, company, contact } from "./site"

const navy = rgb(.05, .11, .17)
const blue = rgb(.08, .32, .45)
const cyan = rgb(.42, .83, .94)
const paper = rgb(.94, .97, .99)
const line = rgb(.74, .84, .89)
const muted = rgb(.25, .36, .44)
const white = rgb(1, 1, 1)
const left = 48
const right = 564
const width = right - left
const fonts = path.join(process.cwd(), "node_modules", "@fontsource", "noto-sans", "files")
const coverArtwork = path.join(process.cwd(), "public", "logo-deisgns", "alpha_systems_dark_star_orbit.png")

// Vector outlines from the installed Lucide library (ISC), shared by name with the UI.
const iconVectors = vectors as unknown as Record<string, [string, Record<string, string>][]>
const svgNumber = "[-+]?(?:\\d*\\.\\d+|\\d+)(?:[eE][-+]?\\d+)?"
const arc = new RegExp(`^\\s*(${svgNumber})[ ,]*(${svgNumber})[ ,]*(${svgNumber})[ ,]*([01])[ ,]*([01])[ ,]*(${svgNumber})[ ,]*(${svgNumber})`)

function expandArcFlags(path: string) {
  return path.replace(/([Aa])([^a-df-zA-DF-Z]*)/g, (match, command: string, values: string) => {
    const segments: string[] = []
    while (values.trim()) {
      const args = arc.exec(values)
      if (!args) return match
      segments.push(args.slice(1).join(" "))
      values = values.slice(args[0].length).replace(/^[ ,]+/, "")
    }
    return segments.map((segment) => `${command}${segment} `).join("")
  })
}

function drawIcon(page: PDFPage, icon: string, x: number, y: number, color = blue, size = 17) {
  const draw = (d: string) => page.drawSvgPath(d.trim(), { x, y, scale: size / 24, borderWidth: 1.6, borderColor: color })
  for (const [tag, a] of iconVectors[icon] ?? iconVectors.Layers) {
    if (tag === "path") draw(expandArcFlags(a.d))
    if (tag === "line") draw(`M${a.x1} ${a.y1}L${a.x2} ${a.y2}`)
    if (tag === "polyline" || tag === "polygon") draw(`M${a.points}${tag === "polygon" ? "Z" : ""}`)
    if (tag === "rect") {
      const { x = "0", y = "0", width, height } = a
      draw(`M${x} ${y}h${width}v${height}h-${width}z`)
    }
    if (tag === "circle" || tag === "ellipse") {
      const rx = Number(a.r ?? a.rx)
      const ry = Number(a.r ?? a.ry)
      draw(`M${+a.cx - rx} ${a.cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`)
    }
  }
}

function wrap(value: string, font: PDFFont, size: number, maxWidth: number) {
  return value.split(/\r?\n/).flatMap((paragraph) => {
    const lines: string[] = []
    let current = ""
    for (const word of paragraph.match(/\S+\s*|\s+/g) ?? []) {
      const next = current + word
      if (font.widthOfTextAtSize(next.trimEnd(), size) <= maxWidth) { current = next; continue }
      if (current) lines.push(current.trimEnd())
      current = ""
      for (const char of word.replace(/^\s+/, "")) {
        if (font.widthOfTextAtSize(current + char, size) > maxWidth) { lines.push(current); current = "" }
        current += char
      }
    }
    lines.push(current.trimEnd())
    return lines
  })
}

function drawQr(page: PDFPage, x: number, y: number, size: number, url: string) {
  const qr = QRCode.create(url, { errorCorrectionLevel: "M" }).modules
  const margin = 4
  const moduleSize = size / (qr.size + 2 * margin)
  page.drawRectangle({ x, y, width: size, height: size, color: white })
  for (let row = 0; row < qr.size; row++) {
    for (let col = 0; col < qr.size; col++) {
      if (qr.get(row, col)) page.drawRectangle({
        x: x + (col + margin) * moduleSize, y: y + (qr.size + margin - 1 - row) * moduleSize,
        width: moduleSize, height: moduleSize, color: navy,
      })
    }
  }
}

type PdfInput = { architecture: Architecture; name: string; company: string; reference: string; date: Date; steps: string[]; roadmap: string[]; openQuestions: string; duration: number }

export async function builderPdf(input: PdfInput) {
  const { architecture, reference, date } = input
  const doc = await PDFDocument.create({ updateMetadata: false })
  doc.setTitle("α1 Project Blueprint")
  doc.setAuthor("Alpha Systems | Pritchard Company, LLC")
  doc.setCreationDate(date)
  doc.setModificationDate(date)
  doc.registerFontkit(fontkit)
  const workflow = deliveryWorkflow(architecture.purpose.id)
  const schematic = workflow.length
    ? readFile(path.join(process.cwd(), "public", "builder-schematics", "print", `${architecture.purpose.id}.png`)).then((bytes) => doc.embedPng(bytes))
    : undefined
  const embedFont = async (file: string) => doc.embedFont(await readFile(path.join(fonts, file)), { subset: true })
  const [regular, bold, greek, cover, watermark] = await Promise.all([
    embedFont("noto-sans-latin-400-normal.woff"),
    embedFont("noto-sans-latin-700-normal.woff"),
    embedFont("noto-sans-greek-700-normal.woff"),
    readFile(coverArtwork).then((bytes) => doc.embedPng(bytes)),
    schematic,
  ])
  let page = doc.addPage([612, 792])
  let y = 0
  const write = (value: string, x: number, y: number, size = 10, font = regular, color = navy) => {
    if (value) page.drawText(value, { x, y, size, font, color })
  }
  const rect = (x: number, y: number, width: number, height: number, fill = paper, border = line) => {
    page.drawRectangle({ x, y, width, height, color: fill, borderColor: border, borderWidth: .75 })
  }
  const wire = (x: number, y: number, toX: number, toY: number) => {
    page.drawLine({ start: { x, y }, end: { x: toX, y: toY }, color: blue, opacity: .6, thickness: .8 })
  }
  const content = briefSections(architecture)

  page.drawRectangle({ x: 0, y: 0, width: 612, height: 792, color: navy })
  if (watermark) page.drawImage(watermark, { x: 224, y: 548, ...watermark.scaleToFit(354, 122), opacity: .36 })
  page.drawCircle({ x: 72, y: 720, size: 24, color: rgb(.08, .19, .27), borderColor: cyan, borderWidth: .8 })
  page.drawSvgPath("M61 41c-5 9-8 26-19 29-8 2-15-2-15-12 0-12 7-21 16-21 9 0 11 10 13 18l5 16h8 M65 23l6-4v15", { x: 48, y: 744, scale: .5, borderWidth: 4, borderColor: white })
  write("ALPHA SYSTEMS", 108, 721, 14, bold, white)
  write("AI AND ADVANCED ENGINEERING", 108, 705, 8, regular, cyan)
  write("α", left, 648, 35, greek, cyan)
  write("1 Project Blueprint", 72, 648, 35, bold, white)
  let coverY = 600
  for (const entry of wrap(architecture.purpose.label, bold, 19, width)) {
    write(entry, left, coverY, 19, bold, white)
    coverY -= 27
  }
  for (const entry of wrap([input.name, input.company].filter(Boolean).join(" · "), regular, 10, width).slice(0, 2)) {
    write(entry, left, coverY, 10, regular, cyan)
    coverY -= 16
  }
  const industry = architecture.context.find(({ id }) => id === "industry")
  for (const entry of wrap(industry?.label ?? "", regular, 10, width).slice(0, 2)) {
    if (entry) { write(entry, left, coverY, 10, regular, cyan); coverY -= 16 }
  }
  write(`${reference}  ·  ${date.toISOString().slice(0, 10)}`, left, coverY, 10, regular, cyan)
  const art = cover.scaleToFit(width, 230)
  const artX = (612 - art.width) / 2
  const artY = Math.min(464, coverY - 18) - art.height
  rect(artX - 2, artY - 2, art.width + 4, art.height + 4, rgb(.07, .17, .24), rgb(.24, .45, .57))
  page.drawImage(cover, { x: artX, y: artY, ...art })
  drawQr(page, 455, 94, 109, contact.booking)
  const bookingLink = doc.context.register(doc.context.obj({
    Type: "Annot", Subtype: "Link", Rect: [455, 94, 564, 203], Border: [0, 0, 0],
    A: { S: "URI", URI: PDFString.of(contact.booking) },
  }))
  page.node.set(PDFName.of("Annots"), doc.context.obj([bookingLink]))
  write("Schedule a project consultation", left, 178, 14, bold, white)
  write(new URL(brand.url).host, left, 154, 11, regular, cyan)
  write(`Text or call ${company.phone}`, left, 136, 11, regular, cyan)
  write(contact.briefings, left, 118, 11, regular, cyan)
  write("Preliminary engineering concept for discovery and validation", left, 55, 9, regular, cyan)

  function next(part: string, title: string, schematicOpacity = .24) {
    page = doc.addPage([612, 792])
    page.drawRectangle({ x: 0, y: 684, width: 612, height: 108, color: navy })
    if (watermark) page.drawImage(watermark, { x: 308, y: 692, ...watermark.scaleToFit(280, 92), opacity: schematicOpacity })
    write(`ALPHA SYSTEMS  /  ${part}`, left, 753, 10, bold, cyan)
    write(title, left, 711, 26, bold, white)
    y = 651
  }
  const visualTitle = "Visual engineering blueprint"
  const writtenTitle = "Project brief"
  const writtenPart = workflow.length ? "PART IV" : "PART III"
  const heading = (label: string, icon: string) => {
    const rows = wrap(label, bold, 12, width - 31)
    drawIcon(page, icon, left + 4, y + 5)
    rows.forEach((entry, i) => write(entry, left + 29, y - i * 17, 12, bold, blue))
    y -= rows.length * 17 + 12
  }
  const graphicNode = (entity: { label: string; icon: string }, x: number, centerY: number, w: number, pending = false) => {
    const rows = wrap(entity.label, bold, 9, w - 36)
    const height = Math.max(34, rows.length * 12 + 12)
    rect(x, centerY - height / 2, w, height, pending ? white : paper)
    drawIcon(page, entity.icon, x + 9, centerY + 7, blue, 14)
    rows.forEach((row, i) => write(row, x + 30, centerY + (rows.length - 1) * 6 - 3 - i * 12, 9, bold))
  }
  next("PART II", visualTitle, .5)
  write("Branches on the right show potential components to assess during discovery.", left, y, 9, regular, muted)
  y -= 29
  for (const [index, section] of content.entries()) {
    if (!section.entities.length) continue
    const title = `${index + 1}. ${section.title}`
    if (y < 200) next("PART II", visualTitle)
    heading(title, section.icon)
    if (section.id === "planning" && input.duration) {
      for (let i = 0; i < 12; i++) {
        rect(left + i * 43, y - 20, 38, 17, i < input.duration ? cyan : paper)
        write(String(i + 1), left + 14 + i * 43, y - 15, 8, bold)
      }
      y -= 39
    }
    let previousPort = y + 7
    for (const entity of section.entities) {
      const count = entity.components.length
      const height = Math.max(count * 39, wrap(entity.label, bold, 9, 198).length * 12 + 16, 38)
      if (y - height < 67) {
        next("PART II", visualTitle)
        heading(`${title} (continued)`, section.icon)
        previousPort = y + 7
      }
      const center = y - height / 2
      const x = left + 18
      const childX = left + 291
      wire(left + 6, previousPort, left + 6, center)
      wire(left + 6, center, x, center)
      page.drawCircle({ x: left + 6, y: center, size: 2, color: blue })
      previousPort = center
      graphicNode(entity, x, center, 234)
      if (count) {
        const branchX = left + 270
        wire(x + 234, center, branchX, center)
        entity.components.forEach((component, child) => {
          const target = center + (count - 1) * 19.5 - child * 39
          wire(branchX, center, branchX, target)
          wire(branchX, target, childX, target)
          graphicNode(component, childX, target, right - childX, true)
        })
      }
      y -= height + 11
    }
    y -= 13
  }

  if (workflow.length) {
    next("PART III", "Delivery workflow")
    write("Proposed delivery phases and the work we would confirm with you.", left, y, 10, regular, muted)
    y -= 22
    if (industry) {
      for (const row of wrap(`Industry · ${industry.label}`, bold, 10, width)) {
        write(row, left, y, 10, bold, blue)
        y -= 15
      }
    }
    y -= 12
    const x = left + 18
    const phaseWidth = 298
    const branchX = x + phaseWidth + 13
    const activityX = branchX + 15
    let previousBottom: number | undefined
    for (const [index, phase] of workflow.entries()) {
      const titleRows = wrap(phase.title, bold, 11, phaseWidth - 52)
      const descriptionRows = wrap(phase.description, regular, 9.5, phaseWidth - 28)
      const height = Math.max(91, 42 + titleRows.length * 14 + descriptionRows.length * 13)
      const bottom = y - height
      const center = (y + bottom) / 2
      const axis = x + 25
      const phaseEdge = x + phaseWidth
      if (previousBottom !== undefined) {
        wire(axis, previousBottom, axis, y + 2)
        wire(axis - 4, y + 7, axis, y + 2)
        wire(axis + 4, y + 7, axis, y + 2)
      }
      rect(x, bottom, phaseWidth, height)
      drawIcon(page, phase.icon, x + 14, y - 13, blue, 20)
      titleRows.forEach((row, i) => write(row, x + 44, y - 26 - i * 14, 11, bold, blue))
      descriptionRows.forEach((row, i) => write(row, x + 14, y - 34 - titleRows.length * 14 - i * 13, 9.5))
      write(String(index + 1).padStart(2, "0"), x + 15, bottom + 9, 8, bold, muted)
      wire(phaseEdge, center, branchX, center)
      phase.activities.forEach((label, activity) => {
        const target = center + (phase.activities.length - 1) * 21 - activity * 42
        wire(branchX, center, branchX, target)
        wire(branchX, target, activityX, target)
        graphicNode({ label, icon: "GitBranch" }, activityX, target, right - activityX, true)
      })
      previousBottom = bottom
      y = bottom - 23
    }
  }

  next(writtenPart, writtenTitle)
  function paragraph(value: string, x = left, size = 10, color = navy) {
    for (const row of wrap(value, regular, size, right - x)) {
      if (y < 63) next(writtenPart, writtenTitle)
      write(row, x, y, size, regular, color)
      y -= 14
    }
  }
  for (const [index, section] of content.entries()) {
    if (y < 155) next(writtenPart, writtenTitle)
    const title = `${index + 1}. ${section.title}`
    heading(title, section.icon)
    paragraph(section.lead, left + 29, 10, muted)
    y -= 9
    if (!section.entities.length) paragraph("Open for discussion.", left + 29)
    for (const entity of section.entities) {
      const labels = wrap(entity.label, bold, 10.5, width - 31)
      if (y - labels.length * 15 < 95) {
        next(writtenPart, writtenTitle)
        heading(`${title} (continued)`, section.icon)
      }
      drawIcon(page, entity.icon, left + 4, y + 5, blue, 15)
      for (const label of labels) { write(label, left + 29, y, 10.5, bold); y -= 17 }
      paragraph(entity.definition, left + 29)
      if (entity.components.length) paragraph(`Potential components · ${entity.components.map(({ label }) => label).join(", ")}`, left + 29, 9, muted)
      y -= 8
    }
    y -= 8
  }
  const contactMinimumY = 153
  if (input.openQuestions || (!workflow.length && (input.steps.length || input.roadmap.length))) {
    const questionsHeight = input.openQuestions ? 9 + 14 * wrap(input.openQuestions, regular, 10, width).length : 0
    if (y < questionsHeight + contactMinimumY + 34) next(writtenPart, writtenTitle)
    heading("Proposed next steps", "Workflow")
    if (!workflow.length) {
      if (input.steps.length) { paragraph(`Conceptual workflow: ${input.steps.join(" / ")}`); y -= 9 }
      input.roadmap.forEach((item, index) => paragraph(`${index + 1}. ${item}`))
    }
    if (input.openQuestions) { y -= 9; paragraph(input.openQuestions) }
  }
  if (y < contactMinimumY) next(writtenPart, writtenTitle)
  y -= 14
  heading("Connect with Alpha Systems", "CalendarDays")
  paragraph("Book a consultation to review your blueprint, confirm the scope, and decide what to tackle first.", left + 29)
  paragraph(`Text or call ${company.phone} · ${contact.briefings}`, left + 29)
  const linkText = "Choose a consultation time"
  write(linkText, left + 29, y - 7, 10, bold, blue)
  const contactLink = doc.context.register(doc.context.obj({
    Type: "Annot", Subtype: "Link", Rect: [left + 29, y - 10, left + 29 + bold.widthOfTextAtSize(linkText, 10), y + 5], Border: [0, 0, 0],
    A: { S: "URI", URI: PDFString.of(contact.booking) },
  }))
  page.node.set(PDFName.of("Annots"), doc.context.obj([contactLink]))

  const pages = doc.getPages()
  pages.slice(1).forEach((sheet, index) => {
    sheet.drawLine({ start: { x: left, y: 42 }, end: { x: right, y: 42 }, color: line, thickness: .65 })
    sheet.drawText(`Alpha Systems  ·  ${reference}`, { x: left, y: 26, size: 8, font: regular, color: muted })
    sheet.drawText(`${index + 2} / ${pages.length}`, { x: right - 36, y: 26, size: 8, font: regular, color: muted })
  })
  return Buffer.from(await doc.save()).toString("base64")
}
