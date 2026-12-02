"use client"

import { useId } from "react"
import { schematics } from "@/lib/builder-schematics"

const trajectory = "M15 170 C80 163 101 206 169 202 S271 156 329 162 S418 147 464 119"

function Activation({ purpose }: { purpose: string }) {
  switch (purpose) {
    case "new-product":
      return <g className="schematic-assembly"><path d="M85 77l68-25 68 25-68 25z" fill="#1e5265" fillOpacity=".48" /></g>
    case "modernize":
      return <rect className="schematic-dock" x="163" y="108" width="58" height="33" rx="3" fill="#2b7890" fillOpacity=".33" />
    case "automation":
      return <g transform="translate(153 114)"><g className="schematic-rotor"><path d="M0-17V17m-17-17h34M-12-12l24 24m0-24-24 24" stroke="#a1e7f5" /><circle r="6" fill="#2b7890" /></g></g>
    case "intelligence":
      return <path className="schematic-trace" d="M114 127l20-16 17 6 20-21 23-9" pathLength="100" stroke="#b5f5ff" />
    case "hardware":
      return <g transform="translate(155 115)"><circle r="15" className="schematic-checkpoint" stroke="#b5f5ff" /><circle r="5" fill="#82def1" fillOpacity=".6" /></g>
    case "research":
      return <path className="schematic-trace" d="M111 93h43v23h25l8 8 15-17" pathLength="100" stroke="#b5f5ff" />
    case "consulting":
      return <path className="schematic-trace" d="M99 109h100M153 109v42" pathLength="100" stroke="#b5f5ff" />
    case "opportunities":
      return <g transform="translate(153 114)"><g className="schematic-rotor"><path d="M0 0V-43a43 43 0 0 1 24 7z" fill="#51cfe2" fillOpacity=".19" /></g></g>
    default:
      return <rect className="schematic-dock" x="134" y="103" width="38" height="22" rx="2" fill="#397b91" fillOpacity=".55" />
  }
}

export function BuilderSchematic({ purpose, paused, replay }: { purpose: string; paused: boolean; replay: number }) {
  const id = useId()
  const drawing = schematics[purpose] ?? schematics["ai-integration"]
  return (
    <svg className="builder-schematic" data-paused={paused} key={`${purpose}/${replay}`} viewBox="0 0 480 222" role="img" aria-label={`${drawing.labels[1]} schematic`}>
      <defs>
        <pattern id={`${id}-grid`} width="19" height="19" patternUnits="userSpaceOnUse"><path d="M0 19V0h19" fill="none" stroke="#6fa9c5" strokeOpacity=".13" /></pattern>
        <radialGradient id={`${id}-field`}><stop stopColor="#176886" stopOpacity=".3" /><stop offset="1" stopColor="#12283d" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="480" height="222" fill={`url(#${id}-field)`} />
      <rect x="15" y="16" width="449" height="184" fill={`url(#${id}-grid)`} />
      <g fill="none" stroke="#73b4d1" strokeWidth=".9">
        <path d="M22 113h64m138 0h47V87h24m-24 26v27h24 M86 56v-9h135v9 M86 164v8h135v-8" strokeDasharray="3 4" opacity=".55" />
        <path d={drawing.path} className="schematic-core" fill="#123748" fillOpacity=".35" />
        <Activation purpose={purpose} />
        <rect x="295" y="74" rx="4" width="120" height="26" fill="#122936" />
        <rect x="295" y="127" rx="4" width="120" height="26" fill="#122936" />
        <path d="M91 77 72 54H32m121 10 17-31h76m169 54 19-21h26" opacity=".65" />
        <path d={trajectory} strokeDasharray="1 5" strokeLinecap="round" />
        <path d={trajectory} pathLength="100" className="schematic-signal" />
        {[{ x: 78, y: 180 }, { x: 169, y: 202 }, { x: 329, y: 162 }, { x: 464, y: 119 }].map(({ x, y }, index) => <g key={x}>
          <circle cx={x} cy={y} r="8" strokeDasharray="1 2" />
          <circle cx={x} cy={y} r="4" fill="#7ac4df" />
          <circle cx={x} cy={y} r="8" className="schematic-checkpoint" style={{ animationDelay: `${[.75, 1.9, 3.65, 5.3][index]}s` }} />
        </g>)}
      </g>
      <g fill="#b6dceb" fontFamily="monospace" fontSize="9">
        <text x="32" y="47">{drawing.labels[0].toUpperCase()}</text>
        <text x="174" y="27">{drawing.labels[1].toUpperCase()}</text>
        <text x="355" y="91" textAnchor="middle">{drawing.labels[2].toUpperCase()}</text>
        <text x="355" y="144" textAnchor="middle">VALIDATION</text>
      </g>
    </svg>
  )
}
