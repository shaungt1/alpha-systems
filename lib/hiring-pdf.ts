import { readFile } from "node:fs/promises"
import path from "node:path"
import fontkit from "@pdf-lib/fontkit"
import { PDFDocument, rgb, type PDFFont } from "pdf-lib"

type PdfSection = { label: string; text: string }

function linesFor(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = []
  for (const paragraph of text.split("\n")) {
    let line = ""
    for (const word of paragraph.trim().split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(candidate, size) <= width) { line = candidate; continue }
      if (line) lines.push(line)
      line = ""
      for (const char of word) {
        if (line && font.widthOfTextAtSize(line + char, size) > width) { lines.push(line); line = "" }
        line += char
      }
    }
    lines.push(line)
  }
  return lines
}

export async function hiringPdf(title: string, reference: string, signedAt: Date, sections: PdfSection[], figure?: { png: Uint8Array; caption: string }) {
  const document = await PDFDocument.create({ updateMetadata: false })
  document.setTitle(title)
  document.setAuthor("Alpha Systems | Pritchard Company LLC")
  document.setCreationDate(signedAt)
  document.setModificationDate(signedAt)
  document.registerFontkit(fontkit)
  const fontDir = path.join(process.cwd(), "node_modules", "@fontsource", "noto-sans", "files")
  const [regular, bold] = await Promise.all([
    readFile(path.join(fontDir, "noto-sans-latin-400-normal.woff")),
    readFile(path.join(fontDir, "noto-sans-latin-700-normal.woff")),
  ]).then((fonts) => Promise.all(fonts.map((bytes) => document.embedFont(bytes, { subset: true }))))
  const navy = rgb(.055, .11, .18)
  const blue = rgb(.07, .30, .47)
  const slate = rgb(.25, .32, .39)
  const pageSize: [number, number] = [612, 792]
  const left = 53
  const width = pageSize[0] - left * 2
  let page = document.addPage(pageSize)
  let y = 0

  function header() {
    page.drawRectangle({ x: 0, y: 696, width: 612, height: 96, color: navy })
    page.drawText("ALPHA SYSTEMS", { x: left, y: 758, size: 12, font: bold, color: rgb(.58,.84,1) })
    page.drawText("AI AND ADVANCED ENGINEERING", { x: left, y: 745, size: 7.5, font: regular, color: rgb(.72,.8,.88) })
    page.drawText(title, { x: left, y: 716, size: title.length > 48 ? 16 : 20, font: bold, color: rgb(1,1,1) })
    y = 670
  }

  function nextPage() { page = document.addPage(pageSize); header() }
  header()
  for (const section of sections) {
    if (!section.text.trim()) continue
    if (y < 105) nextPage()
    page.drawText(section.label, { x: left, y, size: 11, font: bold, color: blue })
    y -= 18
    for (const line of linesFor(section.text, regular, 10, width)) {
      if (y < 60) nextPage()
      if (line) page.drawText(line, { x: left, y, size: 10, font: regular, color: navy })
      y -= 15
    }
    y -= 11
  }
  if (figure) {
    nextPage()
    const image = await document.embedPng(figure.png)
    const scale = Math.min(width / image.width, (y - 90) / image.height, 1)
    page.drawText(figure.caption, { x: left, y, size: 11, font: bold, color: blue })
    page.drawImage(image, { x: left, y: y - 16 - image.height * scale, width: image.width * scale, height: image.height * scale })
  }
  const pages = document.getPages()
  pages.forEach((sheet, index) => {
    sheet.drawLine({ start: { x: left, y: 47 }, end: { x: left + width, y: 47 }, thickness: .7, color: rgb(.8, .86, .9) })
    sheet.drawText("Alpha Systems · AI and Advanced Engineering — Pritchard Company, LLC · (941) 529-6467", { x: left, y: 33, size: 7, font: regular, color: slate })
    sheet.drawText(reference, { x: left, y: 22, size: 7, font: regular, color: slate })
    sheet.drawText(`Page ${index + 1} of ${pages.length}`, { x: 510, y: 22, size: 7, font: regular, color: slate })
  })
  return Buffer.from(await document.save()).toString("base64")
}
