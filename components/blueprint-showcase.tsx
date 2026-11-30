"use client"

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react"
import Link from "next/link"
import { Activity, Box, Camera, ClipboardList, Cpu, Layers, Radio, RotateCcw, ScanLine } from "lucide-react"
import { useInView, useReducedMotion } from "motion/react"
import { CameraSchematic } from "@/components/camera-schematic"
import { Reveal } from "@/components/reveal"

const droidPhases = [
  { label: "Scope", icon: ClipboardList, text: "Define terrain, payload, and how the rover should behave when it loses its link.", checks: [1, 1, 1] },
  { label: "Sense", icon: ScanLine, text: "Add a stereo camera mast and define the frames the vision system will consume.", checks: [4, 2, 1] },
  { label: "Process", icon: Cpu, text: "Assemble the chassis and on-device compute layer. Test how it responds to an obstacle.", checks: [4, 5, 2] },
  { label: "Connect", icon: Radio, text: "Connect outbound telemetry and bring the interfaces together in one reviewable plan.", checks: [4, 5, 4] },
] as const

const cameraPhases = [
  { label: "Exploded", icon: Layers, text: "The optics, housing, circuit boards, and receiver pull apart along one axis.", checks: [1, 1, 1] },
  { label: "Docking", icon: Cpu, text: "The GPU board’s pins seat in the Wi-Fi mesh board as the housing draws in.", checks: [2, 4, 3] },
  { label: "Front", icon: ScanLine, text: "Straight-on view of the seated lens pair and the bolted sensor flange.", checks: [4, 4, 3] },
  { label: "Reverse", icon: Box, text: "Rear three-quarter view of the assembled camera and receiver ports.", checks: [4, 5, 4] },
] as const

const designs = {
  camera: { label: "Camera", title: "GPU IoT Vision Camera", phases: cameraPhases, metrics: ["Vision", "Compute", "Mesh"] },
  droid: { label: "Droid", title: "Edge IoT Field Device", phases: droidPhases, metrics: ["Vision", "Compute", "Telemetry"] },
} as const

type Design = keyof typeof designs

const droidSequence = [[1, 1050], [2, 2100], [3, 3150]] as const
const cameraSequence = [[0, 1400], [1, 3500], [2, 5350], [3, 7200]] as const

const signal = [
  "0,28 17,28 34,28 51,28 68,28 92,28 112,28 133,28",
  "0,30 17,30 34,20 51,25 68,18 92,19 112,20 133,17",
  "0,30 17,25 34,26 51,15 68,18 92,10 112,13 133,10",
  "0,28 17,23 34,26 51,12 68,16 92,7 112,10 133,5",
]

function Tread({ x, y, rx, ry }: { x: number; y: number; rx: number; ry: number }) {
  return <g transform={`translate(${x} ${y}) rotate(12)`}>
    <ellipse rx={rx} ry={ry} />
    <ellipse cx={8} cy={1} rx={rx-3} ry={ry-1}/>
    <ellipse cx={9} rx={rx*.53} ry={ry*.61}/>
    <ellipse cx={9} rx={rx*.23} ry={ry*.27}/>
    <path d={`M${-rx} -9l13 3 M${-rx} 3l13 3 M${-rx+2} 15l12 4 M${-rx+5} 26l11 4 M${-rx+2} -21l11 3 M${-rx+6} -31l12 3`}/>
    <path d={`M9 ${-ry*.58}V${ry*.58} M${9-rx*.49} 1H${9+rx*.49}`} className="sketch-fine" />
  </g>
}

function RoverSchematic({ stage }: { stage: number }) {
  return <svg className="rover-drawing" viewBox="0 0 550 300" role="img" aria-labelledby="schematic-title schematic-desc">
    <title id="schematic-title">Conceptual Edge IoT Field Device Schematic</title>
    <desc id="schematic-desc">The stereo camera mast, wheeled chassis, on-device compute unit, and telemetry antenna assemble as you step through the blueprint.</desc>
    <g className="sketch-guide"><path d="M21 20h24 m-24 0v24 M529 20h-24 m24 0v24 M21 280h24 m-24 0v-24 M529 280h-24 m24 0v-24 M60 246H486 M74 52V260 M476 52V260 M120 270H460 M120 261v17 M460 261v17 M270 240v12 M295 240v12" /><ellipse cx="300" cy="237" rx="208" ry="26" /></g>
    <g className="sketch-part sketch-drive" data-assembled={stage >= 2}>
      <Tread x={177} y={208} rx={33} ry={43} /><Tread x={369} y={181} rx={27} ry={33} /><Tread x={444} y={194} rx={31} ry={45} /><Tread x={316} y={220} rx={38} ry={51} />
      <path d="M173 208l22-22 31-4 22-19m67 55-28-28-34-13m186 15-24-19-43-12" strokeWidth="2.5" />
      <circle cx="199" cy="187" r="5"/><circle cx="289" cy="190" r="6"/><circle cx="418" cy="176" r="5"/>
    </g>
    <g className="sketch-part sketch-chassis" data-assembled={stage >= 2}>
      <path d="M134 148l139-36 160 24-124 46z M134 148v30l175 33v-29m0 29 124-43v-32 M168 182l11 15 92 18 25-7m20-19 106-37 M151 149l53 10 50-13-49-9z M222 164l59 11 53-17-57-10z" />
      <path className="sketch-fine" d="M149 174l146 29 M151 159l44 8v13l-44-8z M235 174l54 10v13l-54-10z M327 185l36-12v14l-36 14z M374 169l42-14v16l-42 14z M395 164v13m7-15v12m7-14v11" />
      <path d="M159 162l25 5v7l-25-5z M260 181l17 3v8l-17-4z" className="sketch-light"/>
      <path d="M195 132v-17l55-14 34 6v17l-55 15z M195 115l34 7 55-15 M229 122v17 M202 116v12m6-10v12m6-11v12m6-11v12" />
    </g>
    <g className="sketch-part sketch-mast" data-assembled={stage >= 1}>
      <path d="M258 120V61l16-5 9 5v55m-23-18 22-6m-22-3 22-5 M242 40l58-16 16 11v23l-59 16-15-11z M242 40l15 11 59-16 M257 51v23 M274 73c13 18 26 12 23 39" />
      <ellipse cx="272" cy="55" rx="8" ry="9" transform="rotate(18 272 55)"/><ellipse cx="301" cy="47" rx="8" ry="9" transform="rotate(18 301 47)"/>
      <circle className="sketch-light" cx="272" cy="55" r="3"/><circle className="sketch-light" cx="301" cy="47" r="3"/>
    </g>
    <g className="sketch-part sketch-radio" data-assembled={stage >= 3}>
      <path d="M364 119V71m-9 0v-8c0-9 55-9 55 0v8c0 9-55 9-55 0z M355 63c0 9 55 9 55 0m-16 12v48 M342 122V54m0 0v-8 M336 130v-11l12-3v11" />
      <path className="sketch-guide" d="M367 54q14-15 31-3 M358 43q23-23 49-5 M352 33q30-30 64-8" />
    </g>
    <g className="sketch-callout" data-hot={stage === 1}>
      <path d="M269 54H217l-25-25H84" /><circle cx="269" cy="54" r="3"/><text x="84" y="24">STEREO VISION</text>
    </g>
    <g className="sketch-callout" data-hot={stage === 2}>
      <path d="M210 122h-71l-24-24H36" /><circle cx="210" cy="122" r="3"/><text x="36" y="91">EDGE COMPUTE</text>
    </g>
    <g className="sketch-callout" data-hot={stage === 3}>
      <path d="M390 68h37l21 24h70" /><circle cx="390" cy="68" r="3"/><text x="518" y="106" textAnchor="end">TELEMETRY</text>
    </g>
  </svg>
}

const gridCell = 46
const gridStyle = { "--blueprint-cell": `${gridCell}px` } as CSSProperties

function trackGridCell(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch") return
  const section = event.currentTarget
  const bounds = section.getBoundingClientRect()
  const column = Math.floor((event.clientX - bounds.left) / gridCell)
  const row = Math.floor((event.clientY - bounds.top) / gridCell)
  const x = `${column * gridCell}px`
  const y = `${row * gridCell}px`
  if (section.dataset.gridActive === "true" && section.style.getPropertyValue("--grid-x") === x && section.style.getPropertyValue("--grid-y") === y) return
  section.style.setProperty("--grid-x", x)
  section.style.setProperty("--grid-y", y)
  section.dataset.gridActive = "true"
}

export function BlueprintShowcase({ mark }: { mark: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null)
  const visible = useInView(viewport, { once: true, amount: "some" })
  const reduced = useReducedMotion()
  const [design, setDesign] = useState<Design>("camera")
  const [stages, setStages] = useState({ camera: 0, droid: 0 })
  const [play, setPlay] = useState<{ design: Design } | null>(null)
  const [droidAutoplay, setDroidAutoplay] = useState(true)
  const { title, phases, metrics } = designs[design]
  const stage = stages[design]
  const phase = phases[stage]

  useEffect(() => {
    const autoplay = design === "droid" && droidAutoplay && visible && !reduced
    if (!autoplay && play?.design !== design) return
    const sequence = design === "camera" ? cameraSequence : droidSequence
    const timers = sequence.map(([view, delay], index) => window.setTimeout(() => {
      setStages((previous) => ({ ...previous, [design]: view }))
      if (index !== sequence.length - 1) return
      if (design === "droid") setDroidAutoplay(false)
      setPlay(null)
    }, delay))
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [design, droidAutoplay, play, reduced, visible])

  function selectStage(next: number) {
    setPlay(null)
    if (design === "droid") setDroidAutoplay(false)
    setStages((previous) => ({ ...previous, [design]: next }))
  }

  function replay() {
    if (design === "droid") setDroidAutoplay(false)
    setStages((previous) => ({ ...previous, [design]: design === "camera" ? 3 : 0 }))
    setPlay({ design })
  }

  return <section className="blueprint-stage" aria-labelledby="blueprint-title" style={gridStyle}
    onPointerMove={trackGridCell} onPointerLeave={(event) => { delete event.currentTarget.dataset.gridActive }}>
    <div className="blueprint-grid" aria-hidden="true" />
    <div className="shell home-shell blueprint-layout">
      <Reveal className="blueprint-copy">
        <div className="field-lockup">{mark}<span>α1 Project Builder</span></div>
        <h2 id="blueprint-title">Give Your Idea a Blueprint.</h2>
        <p>Define the problem, connect the pieces, and take a preliminary plan into your first engineering conversation.</p>
        <div className="actions"><Link className="action primary" href="/project-builder">Start Building</Link><Link className="action outline" href="/contact">Talk to Us</Link></div>
      </Reveal>
      <div className="blueprint-console" ref={viewport}>
        <div className="blueprint-console-head"><div><span className="example-label">Concept Study</span><h3>{title}</h3></div>
          <button type="button" className="quiet-button motion-toggle blueprint-replay" onClick={replay}><RotateCcw size={15} /> Replay Assembly</button>
        </div>
        <div className="blueprint-instrument">
          {design === "camera" ? <CameraSchematic stage={stage} reduced={Boolean(reduced)} /> : <RoverSchematic stage={stage} />}
          <div className="blueprint-metrics">
            <div><h4>Planned Checks</h4><div className="check-bars">{phase.checks.map((count, index) => <span className="check-bar" key={metrics[index]}><span style={{ width: `${count * 20}%` }} /><span>{metrics[index]}</span><b>{count}</b></span>)}</div></div>
            <div><h4><Activity size={15} /> Signal Model</h4><svg viewBox="0 0 135 38" preserveAspectRatio="none" className="signal-chart" role="img" aria-label="Illustrative signal trend"><path className="sketch-guide" d="M0 8H135 M0 20H135 M0 32H135"/><polyline key={`${design}-${stage}`} points={signal[stage]} pathLength="1" /></svg><span className="example-label">Illustrative Data</span></div>
          </div>
        </div>
        <div className="blueprint-steps" role="group" aria-label={design === "camera" ? "Camera assembly views" : "Droid assembly stages"}>{phases.map(({ icon: Icon, label }, index) => <button key={label} type="button" aria-pressed={stage === index} data-complete={index < stage} onClick={() => selectStage(index)}><Icon size={17} />{label}</button>)}</div>
        <div className="blueprint-console-footer">
          <p className="blueprint-caption" aria-live="polite">{phase.text}</p>
          <div className="blueprint-design-switch" role="group" aria-label="Concept study">
            {(["camera", "droid"] as const).map((option) => {
              const Icon = option === "camera" ? Camera : Radio
              return <button key={option} type="button" aria-pressed={design === option} onClick={() => {
                if (option === design) return
                setPlay(null)
                setDesign(option)
              }}><Icon size={13} />{designs[option].label}</button>
            })}
          </div>
        </div>
      </div>
    </div>
  </section>
}
