"use client"

import { useId, useRef, type CSSProperties, type ReactNode } from "react"
import { useInView } from "motion/react"

export type BannerVariant = "services" | "capabilities" | "solutions" | "contact" | "about"

const r1 = (n: number) => Math.round(n * 10) / 10
const vars = (values: Record<string, string>) => values as CSSProperties

function Drawing({ variant, children }: { variant: BannerVariant; children: ReactNode }) {
  const drawing = useRef<SVGSVGElement>(null)
  const visible = useInView(drawing, { amount: .2 })
  return <svg ref={drawing} className={`page-banner-tracks banner-${variant}`} data-in-view={visible} viewBox="0 0 760 320" preserveAspectRatio="xMaxYMid meet" fill="none" aria-hidden="true">
    {children}
  </svg>
}

function Construction({ extra = "" }: { extra?: string }) {
  return <g className="banner-construction">
    <path d={`M109 71V50h20m568 21V50h-20M109 272v21h20m568-21v21h-20M26 297h686${extra}`} />
  </g>
}

function Beacon({ x, y, label, leader, tx, ty, anchor, delay }: { x: number; y: number; label: string; leader: string; tx: number; ty: number; anchor: "start" | "end"; delay: number }) {
  return <g className="banner-waypoint" transform={`translate(${x} ${y})`} style={vars({ "--waypoint-time": `${delay}s` })}>
    <g className="banner-notation"><path d={leader} /><text x={tx} y={ty} textAnchor={anchor}>{label}</text></g>
    <circle r="8" className="banner-waypoint-ring" />
    <circle r="13" className="banner-waypoint-ring banner-waypoint-dots" />
    <circle r="8" className="banner-waypoint-ring banner-waypoint-pulse" />
    <circle r="2.7" className="banner-waypoint-core" />
  </g>
}

function Flow({ d, delay, duration = 4, kind = "bs-flow" }: { d: string; delay: number; duration?: number; kind?: string }) {
  return <path className={kind} pathLength="100" d={d} style={vars({ "--d": `${delay}s`, "--dur": `${duration}s` })} />
}

/* Services: three engagement stacks of growing size, connected by arrows. */
function slab(cx: number, cy: number, w: number, t = 5) {
  const h = r1(w * .42)
  const i = r1(w * .6), ih = r1(h * .6)
  return {
    h,
    side: `M${cx - w} ${cy}v${t}L${cx} ${r1(cy + h + t)}L${cx + w} ${cy + t}V${cy}M${cx} ${r1(cy + h)}v${t}`,
    top: `M${cx - w} ${cy}L${cx} ${r1(cy - h)}L${cx + w} ${cy}L${cx} ${r1(cy + h)}Z`,
    inset: `M${r1(cx - i)} ${cy}L${cx} ${r1(cy - ih)}L${r1(cx + i)} ${cy}L${cx} ${r1(cy + ih)}Z`,
  }
}

const stacks = [
  { cx: 300, cy: 214, w: 34, layers: 2, gap: 11, lift: 7, delay: 0, label: "01 · PROTOTYPE" },
  { cx: 466, cy: 202, w: 46, layers: 3, gap: 13, lift: 8, delay: .6, label: "02 · PRODUCT" },
  { cx: 640, cy: 192, w: 58, layers: 4, gap: 15, lift: 9, delay: 1.2, label: "03 · ENTERPRISE" },
] as const

const serviceArrows = [
  { d: "M196 238C226 238 238 214 258 214", head: "M251 210l7 4-7 4", delay: 0 },
  { d: "M340 200C362 178 390 189 412 189", head: "M405 185l7 4-7 4", delay: 1.1, label: "SCALE", lx: 376, ly: 174 },
  { d: "M518 176C540 154 556 162 574 162", head: "M567 158l7 4-7 4", delay: 2.2, label: "INTEGRATE", lx: 546, ly: 146 },
  { d: "M704 140C718 132 724 116 726 104", delay: 3.3 },
] as const

export function ServicesSchematic() {
  return <Drawing variant="services">
    <Construction extra="M180 248H730" />
    {serviceArrows.map((arrow) => <g key={arrow.d}>
      <path className="bs-dotted" d={arrow.d} />
      {"head" in arrow && <path className="bs-wire" d={arrow.head} />}
      <Flow d={arrow.d} delay={arrow.delay} duration={4.4} />
      {"label" in arrow && <text className="bs-glyph-label" x={arrow.lx} y={arrow.ly} textAnchor="middle">{arrow.label}</text>}
    </g>)}
    {stacks.map(({ cx, cy, w, layers, gap, lift, delay, label }) => {
      const base = slab(cx, cy, w)
      return <g key={label}>
        <path className="bs-fine" d={`M${cx} ${r1(cy + base.h + 11)}V250`} />
        <text className="bs-glyph-label" x={cx} y="263" textAnchor="middle">{label}</text>
        {Array.from({ length: layers }, (_, layer) => {
          const y = cy - layer * gap
          const part = slab(cx, y, w)
          const top = layer === layers - 1
          return <g key={layer} className="bs-layer" style={vars({ "--lift": `${-layer * lift}px`, "--d": `${r1(delay + layer * .08)}s` })}>
            <path className="bs-solid bs-line" d={part.side} />
            <path className="bs-solid-top bs-line" d={part.top} />
            <path className="bs-dash" d={part.inset} />
            {top && <g className="bs-node">
              <circle cx={cx - w * .3} cy={y} r="2" /><circle cx={cx} cy={y - part.h * .3} r="2" /><circle cx={cx + w * .3} cy={y} r="2" />
            </g>}
            {top && <path className="bs-fine" d={`M${r1(cx - w * .3)} ${y}L${cx} ${r1(y - part.h * .3)}L${r1(cx + w * .3)} ${y}`} />}
          </g>
        })}
      </g>
    })}
    <Beacon x={726} y={98} label="DEPLOY" leader="M-8 -5l-12-12h-26" tx={-50} ty={-14} anchor="end" delay={3.9} />
  </Drawing>
}

/* Capabilities: an optic sensor feeds a neural processor that drives edge devices. */
const chipPins = [125, 139, 153, 167, 181, 195]
const chipPinsX = [445, 459, 473, 487, 501, 515]
const neuralLayers = [
  { x: 462, ys: [144, 160, 176], delay: 0 },
  { x: 480, ys: [139, 153, 167, 181], delay: .35 },
  { x: 498, ys: [150, 170], delay: .7 },
] as const

export function CapabilitiesSchematic() {
  const clip = `eye-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const spokes = Array.from({ length: 12 }, (_, step) => {
    const a = step * Math.PI / 6
    return `M${r1(300 + Math.cos(a) * 11)} ${r1(165 + Math.sin(a) * 11)}L${r1(300 + Math.cos(a) * 18)} ${r1(165 + Math.sin(a) * 18)}`
  }).join("")
  const inputTraces = ["M400 152l13-13h9", "M404 167H422", "M400 182l13 13h9"]
  const outputTraces = ["M538 125H580l14-15h50", "M538 167H586l8 8h48", "M538 195H570l30 48h40"]

  return <Drawing variant="capabilities">
    <Construction extra="M180 165H230M140 228h120" />
    <defs><clipPath id={clip}><path d="M246 165C270 133 330 133 354 165C330 197 270 197 246 165Z" /></clipPath></defs>
    <g transform="translate(103.6 23.1) scale(.86)">
    <g transform="translate(40 0)">
    <g className="bs-line">
      <path className="bs-fine" d="M238 137v-12h12M362 137v-12h-12M238 193v12h12M362 193v12h-12" />
      <path className="bs-solid" d="M246 165C270 133 330 133 354 165C330 197 270 197 246 165Z" />
      <circle cx="300" cy="165" r="21" />
      <circle className="bs-spin bs-dash" cx="300" cy="165" r="26" />
      <path className="bs-fine" d={spokes} />
      <circle className="bs-pupil bs-node" cx="300" cy="165" r="7" />
      <g clipPath={`url(#${clip})`}><path className="bs-scan" d="M300 130V200" /></g>
    </g>
    <g className="banner-notation"><path d="M282 194l12 24h26" /><text x="324" y="221">OPTIC SENSOR</text></g>
    </g>

    {inputTraces.map((d, index) => <g key={d}><path className="bs-wire" d={d} /><Flow d={d} delay={index * .45} duration={2.4} /></g>)}
    {outputTraces.map((d, index) => <g key={d}><path className="bs-wire" d={d} /><Flow d={d} delay={1.2 + index * .45} duration={2.4} /></g>)}

    <g className="bs-line">
      <path className="bs-fine" d={chipPins.map((y) => `M422 ${y}h8M530 ${y}h8`).join("") + chipPinsX.map((x) => `M${x} 102v8M${x} 210v8`).join("")} />
      <rect className="bs-solid" x="430" y="110" width="100" height="100" rx="6" />
      <rect className="bs-dash" x="450" y="130" width="60" height="60" rx="3" />
      <circle className="bs-node" cx="439" cy="119" r="2" />
    </g>
    <g className="bs-synapses">
      {neuralLayers.slice(0, -1).map((layer, index) => layer.ys.flatMap((y) => neuralLayers[index + 1].ys.map((ny) =>
        <path key={`${layer.x}-${y}-${ny}`} className="bs-synapse" d={`M${layer.x} ${y}L${neuralLayers[index + 1].x} ${ny}`} style={vars({ "--d": `${layer.delay + .18}s` })} />)))}
    </g>
    {neuralLayers.flatMap(({ x, ys, delay }) => ys.map((y) => <circle key={`${x}-${y}`} className="bs-neuron" cx={x} cy={y} r="2.6" style={vars({ "--d": `${delay}s` })} />))}
    <g className="banner-notation">
      <path d="M480 96V76h24" /><text x="508" y="79">NEURAL CORE · NPU</text>
      <path d="M480 222V246h-24" /><text x="452" y="249" textAnchor="end">INFERENCE</text>
    </g>

    <g className="bs-line">
      <rect className="bs-solid" x="644" y="100" width="32" height="20" rx="3" />
      <path d="M660 100V78M652 110h16" />
      <circle className="bs-node" cx="660" cy="75" r="2.6" />
      {[0, .85, 1.7].map((delay) => <circle key={delay} className="bs-ripple" cx="660" cy="75" r="12" style={vars({ "--d": `${delay}s` })} />)}

      <rect className="bs-solid" x="644" y="161" width="32" height="28" rx="3" />
      <circle cx="660" cy="175" r="7" /><path className="bs-fine" d="M660 168v14M653 175h14" />
      <circle className="bs-blink bs-node" cx="671" cy="165" r="1.6" />

      <path className="bs-solid" d="M646 252h30v8h-30z" />
      <g className="bs-arm">
        <path d="M661 252L680 228" /><circle className="bs-solid" cx="680" cy="228" r="3.4" />
        <g className="bs-wrist"><path d="M680 228L702 236M702 236l7-4M702 236l6 6" /></g>
      </g>
      <circle className="bs-solid" cx="661" cy="252" r="4" />
    </g>
    <g className="banner-notation">
      <text x="684" y="114">EDGE LINK</text>
      <text x="684" y="179">SENSOR</text>
      <text x="661" y="279" textAnchor="middle">ACTUATOR</text>
    </g>
    </g>
  </Drawing>
}

/* Solutions: four modules converge and lock into one integrated system. */
const pieces = [
  { name: "DATA", px: -44, py: -30, d: "M500 100H580V124a6 6 0 0 1 0 12V160H546a6 6 0 0 1-12 0H500Z", lx: 540, ly: 152, glyph: "M531 121a9 3.5 0 0 0 18 0a9 3.5 0 0 0-18 0v11a9 3.5 0 0 0 18 0v-11M531 126.5a9 3.5 0 0 0 18 0" },
  { name: "MODELS", px: 44, py: -30, d: "M580 100H660V160H626a6 6 0 0 1-12 0H580V136a6 6 0 0 0 0-12Z", lx: 620, ly: 152, glyph: "M612 122L628 122L620 136ZM612 122l-6 -4M628 122l6 -4M620 136v5" },
  { name: "WORKFLOW", px: -44, py: 30, d: "M500 160H534a6 6 0 0 0 12 0H580V184a6 6 0 0 1 0 12V220H500Z", lx: 540, ly: 212, glyph: "M526 188h22m-5-5 5 5-5 5M554 188a6 6 0 1 1 0 .1" },
  { name: "INTERFACE", px: 44, py: 30, d: "M580 160H614a6 6 0 0 0 12 0H660V220H580V196a6 6 0 0 0 0-12Z", lx: 620, ly: 212, glyph: "M607 180h26v19h-26zM607 185h26M611 182.5h.1M615 182.5h.1" },
] as const

const feeds = [
  { d: "M412 64L494 96", x: 412, y: 64, label: "API", tx: 8, anchor: "start", source: <><circle r="5" /><circle className="bs-dash bs-spin" r="9" /></> },
  { d: "M748 64L666 96", x: 748, y: 64, label: "DOCS", tx: -12, anchor: "end", source: <path d="M0-7l7 7-7 7-7-7z" /> },
  { d: "M412 256L494 224", x: 412, y: 256, label: "SENSORS", tx: 10, anchor: "start", source: <path d="M0-7l7 11H-7z" /> },
  { d: "M748 256L666 224", x: 748, y: 256, label: "USERS", tx: -12, anchor: "end", source: <path d="M-6-3.5 0-7l6 3.5v7L0 7l-6-3.5z" /> },
] as const
const packets = [
  <circle key="c" r="2.3" />,
  <rect key="s" x="-2" y="-2" width="4" height="4" />,
  <path key="d" d="M0-2.8l2.8 2.8-2.8 2.8-2.8-2.8z" />,
  <circle key="r" className="bs-packet-ring" r="2.6" />,
]

export function SolutionsSchematic() {
  return <Drawing variant="solutions">
    <Construction extra="M580 80V90M580 230V262M470 160h18M672 160h18" />
    {feeds.map(({ d, x, y, label, tx, anchor, source }, index) => <g key={d}>
      <path className="bs-dotted" d={d} />
      <Flow d={d} delay={index * .12} duration={7} kind="bs-flow bs-feed" />
      {packets.map((_, step) => <g key={step} className="bs-packet" style={vars({ "--path": `path("${d}")`, "--d": `${r1(index * .12 + step * .32)}s` })}>{packets[(step + index) % packets.length]}</g>)}
      <g className="bs-source" transform={`translate(${x} ${y})`}>
        <circle className="bs-ripple" r="9" style={vars({ "--d": `${index * .4}s` })} />
        <g className="bs-line bs-source-shape">{source}</g>
        <text className="bs-glyph-label" x={tx} y={y < 160 ? -10 : 17} textAnchor={anchor}>{label}</text>
      </g>
    </g>)}
    {pieces.map(({ name, px, py, d, lx, ly, glyph }) => <g key={name} className="bs-piece" style={vars({ "--px": `${px}px`, "--py": `${py}px` })}>
      <path className="bs-solid bs-line" d={d} />
      <path className="bs-line" d={glyph} />
      <text className="bs-glyph-label" x={lx} y={ly} textAnchor="middle">{name}</text>
    </g>)}
    <path className="bs-seam" d="M580 100V124M580 136V184M580 196V220M500 160H534M546 160H614M626 160H660" />
    <g className="bs-lock">
      <path className="bs-wire" d="M488 104V88h16M672 104V88h-16M488 216v16h16M672 216v16h-16" />
      <g className="banner-notation"><path d="M672 88l14-14h24" /><text x="714" y="71" textAnchor="end">INTEGRATED</text></g>
    </g>
    <Flow d="M580 228V262" delay={2.4} duration={7} kind="bs-flow bs-out" />
    <Beacon x={580} y={270} label="OUTCOME" leader="M10 5l14 12h26" tx={54} ty={21} anchor="start" delay={2.9} />
  </Drawing>
}

/* About: an exploded assembly drawing with a bill of materials. */
const assembly = [
  { y: 70, rx: 34, t: 6, item: "TECHNICAL ADVISORY" },
  { y: 108, rx: 52, t: 4, item: "APPLIED AI" },
  { y: 146, rx: 58, t: 10, item: "PRODUCT ENGINEERING" },
  { y: 184, rx: 54, t: 6, item: "SYSTEMS INTEGRATION" },
  { y: 222, rx: 40, t: 16, item: "HARDWARE & EDGE" },
  { y: 258, rx: 62, t: 6, item: "APPLIED RESEARCH" },
] as const
const AX = 420
const BOM_CYCLE = 9.6

function partDetail(index: number, y: number) {
  switch (index) {
    case 0: return <>
      <path d={`M${AX - 22} ${y}a22 15 0 0 1 44 0M${AX} ${y - 15}V44`} />
      <circle className="bs-node" cx={AX} cy="41" r="2.4" />
      {[0, 1.1].map((delay) => <circle key={delay} className="bs-ripple" cx={AX} cy="41" r="10" style={vars({ "--d": `${delay}s` })} />)}
    </>
    case 1: return <path className="bs-fine" d={`M${AX - 22} ${y}l12-4 12 4-12 4zM${AX + 6} ${y - 1}l9-3 9 3-9 3zM${AX - 40} ${y}h18M${AX + 24} ${y - 1}h16M${AX - 10} ${y + 4}v6M${AX + 15} ${y + 2}l6 6`} />
    case 2: return <>
      <ellipse className="bs-fine" cx={AX} cy={y} rx="40" ry="10" />
      <ellipse className="bs-dash" cx={AX} cy={y} rx="50" ry="13" />
    </>
    case 3: return <path className="bs-fine" d={[-36, -20, -4, 12, 28].map((dx) => `M${AX + dx} ${y + 13}h8v5h-8z`).join("") + `M${AX - 30} ${y}h60`} />
    case 4: return <>
      <ellipse className="bs-fine" cx={AX} cy={y} rx="14" ry="4" />
      <path className="bs-fine" d={[-30, -18, -6, 6, 18, 30].map((dx) => `M${AX + dx} ${y + 10}v13`).join("")} />
    </>
    default: return <path className="bs-fine" d={[[-44, 0], [44, 0], [-18, -12], [18, 12]].map(([dx, dy]) => `M${AX + dx - 3} ${y + dy}a3 1.6 0 1 0 6 0a3 1.6 0 1 0-6 0`).join("")} />
  }
}

export function AboutSchematic() {
  return <Drawing variant="about">
    <Construction extra="M372 20v270" />
    <path className="bs-axis" d={`M${AX} 22V294`} />
    <g className="bs-fine">
      <path d="M338 62V272M334 62h8M334 272h8M338 62l-3 7h6zM338 272l-3-7h6z" />
    </g>
    <text className="bs-glyph-label" x="330" y="170" textAnchor="end">H 210</text>
    <g className="bs-line">
      <path className="bs-solid" d="M540 46h200v164H540zM540 218h200v44H540z" />
      <path className="bs-fine" d="M540 66h200M540 90h200M540 114h200M540 138h200M540 162h200M540 186h200M566 46v164M714 46v164M540 240h200M640 240v22" />
    </g>

    {assembly.map(({ y, rx, t, item }, index) => {
      const ex = r1((y - 165) * .07)
      const rowY = 66 + index * 24
      const style = vars({ "--d": `${r1(index * BOM_CYCLE / 6)}s`, "--ex": `${ex}px` })
      return <g key={item}>
        <g className="bs-explode" style={style}>
          <g className="bs-line bs-part" style={style}>
            <path className="bs-solid" d={`M${AX - rx} ${y}v${t}a${rx} ${r1(rx * .27)} 0 0 0 ${rx * 2} 0v-${t}`} />
            <ellipse className="bs-solid-top" cx={AX} cy={y} rx={rx} ry={r1(rx * .27)} />
            {partDetail(index, y)}
          </g>
        </g>
        <path className="bs-wire" d={`M${AX + rx + 6} ${y}H500L520 ${rowY + 12}H540`} />
        <g className="bs-balloon" style={style}>
          <circle cx="500" cy={y} r="7.5" />
          <text x="500" y={y + 2.7} textAnchor="middle">{index + 1}</text>
        </g>
        <rect className="bs-row" x="540" y={rowY} width="200" height="24" style={style} />
        <text className="bs-glyph-label" x="547" y={rowY + 15}>{String(index + 1).padStart(2, "0")}</text>
        <text className="bs-glyph-label" x="572" y={rowY + 15}>{item}</text>
        <text className="bs-glyph-label" x="727" y={rowY + 15} textAnchor="middle">1</text>
      </g>
    })}

    <text className="bs-glyph-label bs-head" x="547" y="59">ITEM</text>
    <text className="bs-glyph-label bs-head" x="572" y="59">DESCRIPTION</text>
    <text className="bs-glyph-label bs-head" x="727" y="59" textAnchor="middle">QTY</text>
    <text className="bs-glyph-label bs-head" x="547" y="233">BILL OF MATERIALS · ALPHA SYSTEMS</text>
    <text className="bs-glyph-label" x="547" y="254">DWG AS-001 · REV C</text>
    <text className="bs-glyph-label" x="647" y="254">SCALE 1:1</text>

    <g className="bs-section">
      <path d="M352 0H500" />
      <text className="bs-glyph-label" x="346" y="2.7" textAnchor="end">A</text>
      <text className="bs-glyph-label" x="506" y="2.7">A</text>
    </g>
  </Drawing>
}

/* Contact: signals travel out from the hub to each channel and back again. */
const channels = [
  { y: 76, label: "VOICE · CALL", icon: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" /> },
  { y: 138, label: "TEXT · SMS", icon: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM7 9h10M7 13h6" /> },
  { y: 200, label: "EMAIL", icon: <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM22 7l-9 5.7a2 2 0 0 1-2 0L2 7" /> },
  { y: 262, label: "NOTIFY · PUSH", icon: <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" /> },
] as const

export function ContactSchematic() {
  return <Drawing variant="contact">
    <Construction extra="M468 60V278M540 44H690" />
    <path className="bs-dotted" d="M226 238C276 238 318 172 368 167" />
    <Flow d="M226 238C276 238 318 172 368 167" delay={0} duration={4.4} />
    <Flow d="M226 238C276 238 318 172 368 167" delay={2.2} duration={4.4} kind="bs-flow bs-return" />
    <Beacon x={226} y={238} label="YOU" leader="M-8 6l-12 14h-20" tx={-44} ty={23} anchor="end" delay={0} />

    <path className="bs-wire" d="M430 165H468M468 76V262" />
    {channels.map(({ y, label, icon }, index) => {
      const out = `M430 165H468V${y}H540`
      const back = `M540 ${y}H468V165H430`
      return <g key={label}>
        <path className="bs-wire" d={`M468 ${y}H540`} />
        <circle className="bs-node" cx="468" cy={y} r="2" />
        <Flow d={out} delay={.5 + index * .55} duration={4.4} />
        <Flow d={back} delay={2.7 + index * .55} duration={4.4} kind="bs-flow bs-return" />
        <Flow d={out} delay={1.6 + index * .7} duration={3.6} />
        <Flow d={back} delay={3.4 + index * .45} duration={3.6} kind="bs-flow bs-return" />
        <rect className="bs-solid bs-module" x="540" y={y - 17} width="150" height="34" rx="4" style={vars({ "--d": `${.5 + index * .55}s` })} />
        <g className="bs-line bs-icon" transform={`translate(551 ${y - 9}) scale(.75)`}>{icon}</g>
        <path className="bs-fine" d={`M576 ${y - 10}v20`} />
        <text className="bs-glyph-label bs-channel" x="584" y={y + 3}>{label}</text>
        <circle className="bs-blink bs-node" cx="680" cy={y} r="1.8" style={vars({ "--d": `${index * .4}s` })} />
      </g>
    })}

    <g className="bs-line">
      <path d="M400 135V112" />
      <circle className="bs-node" cx="400" cy="108" r="2.6" />
      {[0, .9, 1.8].map((delay) => <circle key={delay} className="bs-ripple" cx="400" cy="108" r="12" style={vars({ "--d": `${delay}s` })} />)}
      <circle className="bs-spin bs-dash" cx="400" cy="165" r="30" />
      <circle className="bs-solid" cx="400" cy="165" r="20" />
      <circle className="bs-fine" cx="400" cy="165" r="13" />
      <circle className="bs-node bs-core" cx="400" cy="165" r="6" />
    </g>
    <g className="banner-notation">
      <path d="M392 192l-12 22h-24" /><text x="352" y="217" textAnchor="end">SIGNAL HUB</text>
      <text x="540" y="50">CHANNELS</text>
    </g>
  </Drawing>
}

export function BannerSchematic({ variant }: { variant: BannerVariant }) {
  switch (variant) {
    case "services": return <ServicesSchematic />
    case "capabilities": return <CapabilitiesSchematic />
    case "solutions": return <SolutionsSchematic />
    case "contact": return <ContactSchematic />
    case "about": return <AboutSchematic />
  }
}
