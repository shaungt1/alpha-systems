"use client"

import { useId, useRef, type CSSProperties } from "react"
import { useInView } from "motion/react"
import { alphaMarks } from "@/lib/brand-marks"

const inputs = [
  { name: "DATA", y: 51, labelY: 32, wire: "M66 51H120Q137 51 147 68L193 117", delay: .10, duration: .86 },
  { name: "TEAMS", y: 131, labelY: 112, wire: "M66 131H192", delay: .24, duration: .72 },
  { name: "TOOLS", y: 210, labelY: 235, wire: "M66 210H120Q137 210 147 193L193 145", delay: .16, duration: .80 },
] as const

const outputs = [
  { name: "PRODUCTS", y: 52, labelY: 31, wire: "M247 131H281Q303 131 317 112L368 52", delay: 1.14, duration: .74 },
  { name: "OPERATIONS", y: 208, labelY: 235, wire: "M247 131H281Q303 131 317 150L368 208", delay: 1.26, duration: .74 },
] as const

const branches = [
  { name: "REVENUE", y: 35, wire: "M379 52H388Q399 52 406 44L414 35H427", delay: 1.92, duration: .52 },
  { name: "MARKETING", y: 70, wire: "M379 52H388Q399 52 406 61L414 70H427", delay: 2.01, duration: .52 },
  { name: "INSIGHTS", y: 187, wire: "M379 208H397L414 187H427", delay: 2.05, duration: .52 },
  { name: "CONTROLS", y: 225, wire: "M379 208H397V225H427", delay: 2.19, duration: .52 },
] as const

function timing(delay: number, duration = .62) {
  return { "--signal-delay": `${delay}s`, "--signal-duration": `${duration}s` } as CSSProperties
}

export function MissionSchematic() {
  const figure = useRef<HTMLElement>(null)
  const inView = useInView(figure, { amount: .28 })
  const maskId = useId()

  return (
    <figure className="mission-schematic" ref={figure} data-flow={inView}>
      <svg viewBox="24 0 494 272" role="img" aria-label="Data, Teams, and Tools connect through Alpha Systems. Products branches into Revenue and Marketing. Operations branches into Insights and Controls.">
        <defs>
          {branches.map(({ name, wire, delay, duration }) => (
            <mask key={name} id={`${maskId}-${name}`} maskUnits="userSpaceOnUse" x="350" y="17" width="88" height="225">
              <path className="mission-packet mission-packet-mask" d={wire} pathLength={100} style={timing(delay, duration)} />
            </mask>
          ))}
        </defs>
        <g className="orbital-grid" fill="none">
          <circle cx="219" cy="131" r="71" />
          <circle cx="219" cy="131" r="100" />
          <path d="M219 0V272 M24 131H518 M219 25V41 M219 224V240 M114 131H130 M309 131H325" />
        </g>
        {[...inputs, ...outputs].map(({ name, wire, delay, duration }) => (
          <g key={name}>
            <path className="mission-wire" d={wire} />
            <path className="mission-packet" d={wire} pathLength={100} style={timing(delay, duration)} />
          </g>
        ))}
        {branches.map(({ name, wire }) => (
          <g key={name}>
            <path className="mission-wire mission-branch" d={wire} />
            <path className="mission-wire mission-branch mission-branch-lit" d={wire} mask={`url(#${maskId}-${name})`} />
          </g>
        ))}
        <circle cx="219" cy="131" r="29" className="mission-hub" />
        <circle cx="219" cy="131" r="33" className="mission-hub-flare" style={timing(.96, .76)} />
        <image href={alphaMarks.plain.dark} x="197" y="109" width="44" height="44" />
        {inputs.map(({ name, y, labelY, delay }) => (
          <g className="mission-node" key={name} style={timing(delay)}>
            <circle className="mission-node-ring" cx="66" cy={y} r="9" />
            <circle className="mission-node-core" cx="66" cy={y} r="5" />
            <text x="66" y={labelY} textAnchor="middle">{name}</text>
          </g>
        ))}
        {outputs.map(({ name, y, labelY, delay, duration }) => (
          <g className="mission-node mission-output" key={name} style={timing(delay + duration)}>
            <circle className="mission-node-ring" cx="368" cy={y} r="11" />
            <circle className="mission-node-core" cx="368" cy={y} r="5" />
            <text x="368" y={labelY} textAnchor="middle">{name}</text>
          </g>
        ))}
        {branches.map(({ name, y, delay, duration }) => (
          <g className="mission-node mission-outcome" key={name} style={timing(delay + duration, .48)}>
            <circle className="mission-node-core" cx="427" cy={y} r="2.8" />
            <text x="438" y={y} dy=".34em">{name}</text>
          </g>
        ))}
      </svg>
    </figure>
  )
}
