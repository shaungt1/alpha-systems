"use client"

import { useRef, type CSSProperties } from "react"
import { useInView } from "motion/react"

const trajectory = "M40 226C95 228 126 251 174 256S292 278 374 263 508 255 558 232 634 208 684 160"
const waypoints = [
  { x: 174, y: 256, delay: 1.06, leader: "M0 8l-16 19h-36", label: "SOL / A0", tx: -56, ty: 30, anchor: "end" },
  { x: 374, y: 263, delay: 2.30, leader: "M0 -8l20-20h42", label: "α / R1", tx: 68, ty: -25, anchor: "start" },
  { x: 558, y: 232, delay: 3.45, leader: "M0 8l17 19h40", label: "β / R2", tx: 62, ty: 30, anchor: "start" },
  { x: 684, y: 160, delay: 4.35, leader: "M0 -8l-18-18h-32", label: "γ / FIX", tx: -55, ty: -23, anchor: "end" },
] as const

export function SpaceNavigation() {
  const drawing = useRef<SVGSVGElement>(null)
  const visible = useInView(drawing, { amount: .2 })

  return <svg ref={drawing} className="page-banner-tracks" data-in-view={visible} viewBox="0 0 760 320" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
    <g className="banner-construction">
      <path d="M96 166H708M174 178v100m200-101v106m184-107v78m126-133v78M119 228h579M26 297h686" />
      <path d="M109 71V50h20m568 21V50h-20M109 272v21h20m568-21v21h-20" />
      <ellipse cx="624" cy="157" rx="87" ry="43" transform="rotate(-24 624 157)" />
      <ellipse cx="624" cy="157" rx="112" ry="59" transform="rotate(-24 624 157)" />
    </g>
    <g className="banner-orbit-run">
      <ellipse cx="624" cy="157" rx="87" ry="43" transform="rotate(-24 624 157)" pathLength="100" />
      <ellipse cx="624" cy="157" rx="112" ry="59" transform="rotate(-24 624 157)" pathLength="100" />
    </g>
    <path className="banner-trajectory" d={trajectory} />
    <path className="banner-signal" pathLength="100" d={trajectory} />
    <g className="banner-probe">
      <g className="banner-exhaust">
        <path d="M206 152h-22" /><path d="M204 158h-34" /><path d="M206 164h-22" />
      </g>
      <path className="banner-probe-axis" d="M181 158H652M229 102V195M342 102V195M449 100V194M550 96V193" />
      <g className="banner-probe-components">
        <path d="M229 138h31l27 8v24l-27 8h-31zm11 0v40m10-40v40m10-40v40m27-30 13 4v12l-13 4" />
        <path d="M229 145h-10v27h10m-10-20h-11v13h11M268 148l9 3v14l-9 3" />
        <path d="M322 132h58l24 12v28l-24 12h-58l-12-12v-28zm11 0v52m40-52v52m7-52v52m24-36 8 4v12l-8 4" />
        <path d="M340 141h25v34h-25zm6 9h13m-13 7h13m-13 7h13M318 146h-8m8 24h-8" />
        <path d="M435 134h16l17 7v34l-17 7h-16l-9-7v-34zm5 0v48m10-48v48m9-40v32m9-24 10 4v8l-10 4" />
        <path d="M497 133h39c22 1 42 6 56 14v22c-14 8-34 13-56 14h-39l-8-9v-32zm12 0v50m13-50v50m14-50v50" />
        <path d="M536 141c18 1 34 5 46 11v12c-12 6-28 10-46 11M556 135v46M574 139v38M592 150h7v16h-7m7-12h4v8h-4" />
      </g>
      <circle className="banner-nav-light" cx="603" cy="158" r="1.8" />
      <circle className="banner-nav-light banner-nav-light-b" cx="357" cy="158" r="1.6" />
      <g className="banner-beam">
        <path d="M606 158l38-14M606 158l38 14M606 158h44" />
      </g>
      <g className="banner-notation">
        <path d="M257 138l-15-22h-22m134 16 13-28h39m37 78 13 17h29m71-64 17-23h30" />
        <text x="216" y="118" textAnchor="end">POWER DECK</text>
        <text x="411" y="107">INSTRUMENT BUS</text>
        <text x="490" y="202">SENSOR COLLAR</text>
        <text x="607" y="115">OPTICAL SHIELD</text>
      </g>
    </g>
    {waypoints.map(({ x, y, delay, leader, label, tx, ty, anchor }) => <g key={label} className="banner-waypoint" transform={`translate(${x} ${y})`} style={{ "--waypoint-time": `${delay}s` } as CSSProperties}>
      <g className="banner-notation"><path d={leader} /><text x={tx} y={ty} textAnchor={anchor}>{label}</text></g>
      <circle r="8" className="banner-waypoint-ring" />
      <circle r="13" className="banner-waypoint-ring banner-waypoint-dots" />
      <circle r="8" className="banner-waypoint-ring banner-waypoint-pulse" />
      <circle r="13" className="banner-waypoint-ring banner-waypoint-dots banner-waypoint-pulse" />
      <circle r="2.7" className="banner-waypoint-core" />
    </g>)}
  </svg>
}
