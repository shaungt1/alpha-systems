"use client"

import { useState } from "react"

const checkpoints = [
  { id: "J1", label: "Input", detail: "The input connector brings the sensor signal onto the board." },
  { id: "U1", label: "Controller", detail: "The controller reads the input and runs the on-device logic." },
  { id: "TP1", label: "Test Point", detail: "A probe here lets you inspect the signal before it leaves the board." },
  { id: "J2", label: "Output", detail: "The output connector passes the verified signal downstream." },
] as const

type Checkpoint = (typeof checkpoints)[number]["id"]

const traces = [
  ["J1", "M0 110H136H260V71H392 M136 110V49H208"],
  ["U1", "M428 71H532V125H700 M410 89V146H477H516"],
  ["TP1", "M700 125H804V82H1000 M700 125V45H773"],
  ["J2", "M1000 82H1200 M1000 82V149H1080H1138"],
] as const

export function FooterSchematic() {
  const [active, setActive] = useState<Checkpoint>("TP1")
  const selected = checkpoints.find(({ id }) => id === active) ?? checkpoints[2]

  return <section className="footer-schematic" aria-label="Blueprint signal schematic">
    <div className="shell home-shell footer-hud">
      <svg className="footer-hud-map" viewBox="0 0 1200 180" aria-hidden="true">
        <path className="hud-construction" d="M0 27H1200 M0 160H1200 M136 24V160 M410 24V160 M700 24V160 M1000 24V160" />
        <path className="hud-brackets" d="M16 41V26H36 M1164 26H1184V41 M16 145V160H36 M1164 160H1184V145" />
        {traces.map(([id, path]) => <path key={id} className="hud-trace" d={path} data-active={active === id} />)}
        <g className="hud-secondary">
          <rect x="208" y="45" width="8" height="8" />
          <path d="M477 146l5-7 7 14 7-14 7 14 7-7h6 M516 146h21v12 m-8 0h16 m-13 4h10 m-8 4h6" />
          <path d="M773 36v18 m6-18v18 m0-9h25" />
          <rect x="1138" y="145" width="8" height="8" />
          <circle cx="260" cy="71" r="3" /><circle cx="532" cy="125" r="3" /><circle cx="804" cy="82" r="3" />
        </g>
        <g className="hud-node" data-active={active === "J1"} transform="translate(136 110)">
          <circle className="hud-node-ring" r="18" /><circle className="hud-node-shell" r="10" /><circle className="hud-node-core" r="3.8" />
          <path d="M-26 0h7 M19 0h7 M0 19v7" />
          <text x="-27" y="33">J1</text>
        </g>
        <g className="hud-node" data-active={active === "U1"} transform="translate(410 71)">
          <rect className="hud-node-shell" x="-18" y="-18" width="36" height="36" rx="2" />
          <rect x="-9" y="-9" width="18" height="18" />
          <path d="M-9-18v-8 M0-18v-8 M9-18v-8 M-18-9h-8 M-18 9h-8 M18-9h8 M18 9h8 M-9 18v8 M9 18v8" />
          <circle className="hud-node-core" cx="-9" cy="-9" r="2" />
          <text x="32" y="-26">U1</text>
        </g>
        <g className="hud-node" data-active={active === "TP1"} transform="translate(700 125)">
          <circle className="hud-node-ring" r="26" /><circle r="17" /><circle className="hud-node-shell" r="9" /><circle className="hud-node-core" r="4" />
          <path d="M-34 0h10 M24 0h10 M0 24v10 M20-20l15-15h43" />
          <circle className="hud-node-core" cx="78" cy="-35" r="2.4" />
          <text x="85" y="-31">TP1</text>
        </g>
        <g className="hud-node" data-active={active === "J2"} transform="translate(1000 82)">
          <path className="hud-node-shell" d="M0-16L16 0 0 16-16 0Z" />
          <path d="M-6-6v12 M6-6v12 M-24 0h8 M16 0h8" />
          <circle className="hud-node-core" r="2.7" />
          <text x="27" y="-16">J2</text>
        </g>
      </svg>
      <div className="footer-hud-console">
        <div className="footer-hud-controls" role="group" aria-label="Inspect a schematic checkpoint">
          {checkpoints.map(({ id, label }) => <button key={id} type="button" aria-pressed={id === active} onClick={() => setActive(id)}>
            <span>{id}</span>{label}
          </button>)}
        </div>
        <p className="footer-hud-readout" aria-live="polite">{selected.detail}</p>
      </div>
    </div>
  </section>
}
