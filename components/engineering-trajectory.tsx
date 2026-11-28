"use client"

import { useRef } from "react"
import { motion, type MotionValue, useReducedMotion, useScroll, useTransform } from "motion/react"

const legs = [
  "M65 104 C167 104 185 53 355 53",
  "M355 53 C525 53 477 110 645 110",
  "M645 110 C813 110 795 51 935 51",
] as const

const phases = [
  ["Discover", "Find the problem worth solving", 65, 104],
  ["Prototype", "Test the riskiest assumption", 355, 53],
  ["Deploy", "Integrate into the real workflow", 645, 110],
  ["Operate", "Measure and improve in use", 935, 51],
] as const

const arrivals = [.06, .32, .55, .78]

function FlightLeg({ path, index, progress }: { path: string; index: number; progress: MotionValue<number> }) {
  const offset = useTransform(progress, [arrivals[index], arrivals[index + 1]], [1, 0])
  return <motion.path className="trajectory-draw" d={path} pathLength={1} style={{ strokeDashoffset: offset }} />
}

function Waypoint({ x, y, index, progress }: { x: number; y: number; index: number; progress: MotionValue<number> }) {
  const arrival = arrivals[index]
  const opacity = useTransform(progress, [arrival - .035, arrival + .045], [.18, .85])
  const ripple = useTransform(progress, [arrival - .03, arrival + .055, arrival + .18], [0, .8, 0])
  const radius = useTransform(progress, [arrival, arrival + .18], [12, 33])

  return <g transform={`translate(${x} ${y})`}>
    <motion.g className="waypoint-orbits" style={{ opacity }}>
      <circle r="12" /><circle r="19" /><circle r="26" />
      <path d="M-31 0h9 M22 0h9 M0 -31v6 M0 25v6" />
    </motion.g>
    <motion.circle className="waypoint-ripple" r={radius} style={{ opacity: ripple }} />
    <circle className="waypoint" r="3.5" />
  </g>
}

export function EngineeringTrajectory() {
  const panel = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: panel, offset: ["start 98%", "end 52%"] })
  const progress = useTransform(scrollYProgress, (value) => reduced ? 1 : value)

  return <div ref={panel} className="engineering-trajectory">
    <svg viewBox="0 0 1000 164" preserveAspectRatio="none" aria-hidden="true">
      <g className="orbital-grid" fill="none"><ellipse cx="660" cy="88" rx="295" ry="53" /><ellipse cx="660" cy="88" rx="235" ry="42" /><ellipse cx="310" cy="79" rx="270" ry="49" /><path d="M0 82H1000 M355 0V164 M645 0V164" /></g>
      {legs.map((path, index) => <g key={path}><path className="trajectory-base" d={path} /><FlightLeg path={path} index={index} progress={progress} /></g>)}
      {phases.map(([name, , x, y], index) => <Waypoint key={name} x={x} y={y} index={index} progress={progress} />)}
      <g className="trajectory-coordinate"><path d="M373 43l19-21h34" /><circle cx="426" cy="22" r="2.5" /><text x="434" y="26">α / X1</text></g>
    </svg>
    <ol>{phases.map(([name, caption], index) => <li key={name}><span className="waypoint-index" aria-hidden="true">0{index + 1}</span><div><strong>{name}</strong><span>{caption}</span></div></li>)}</ol>
  </div>
}
