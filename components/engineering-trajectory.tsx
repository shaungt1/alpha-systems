"use client"

import { useId, useRef } from "react"
import { motion, type MotionValue, useReducedMotion, useScroll, useTransform } from "motion/react"

const trajectory = "M65 109 C171 109 228 53 355 53 S531 109 645 109 S808 52 935 52"
const revealStart = 36
const revealEnd = 969

const phases = [
  ["Discover", "Find the problem worth solving", 65, 109],
  ["Prototype", "Test the riskiest assumption", 355, 53],
  ["Deploy", "Integrate into the real workflow", 645, 109],
  ["Operate", "Measure and improve in use", 935, 52],
] as const

function Waypoint({ x, y, coordinate, progress }: { x: number; y: number; coordinate?: boolean; progress: MotionValue<number> }) {
  const arrival = (x - revealStart) / (revealEnd - revealStart)
  const revealComplete = Math.min(1, arrival + .09)
  const opacity = useTransform(progress, [arrival, revealComplete], [0, 1])
  const filter = useTransform(progress, [arrival, revealComplete], ["blur(6px)", "blur(0px)"])
  const ripple = useTransform(progress, [arrival, (arrival + revealComplete) / 2, revealComplete], [0, .85, 0])
  const radius = useTransform(progress, [arrival, revealComplete], [10, 36])

  return <g transform={`translate(${x} ${y})`}>
    <circle className="waypoint-idle" r="3.5" />
    <motion.circle className="waypoint-ripple" r={radius} style={{ opacity: ripple }} />
    <motion.g className="waypoint-reveal" style={{ opacity, filter }}>
      <g className="waypoint-orbits">
        <circle r="12" /><circle r="20" /><circle r="28" />
        <path d="M-34 0h7 M27 0h7 M0 -34v7 M0 27v7" />
      </g>
      <circle className="waypoint" r="4" />
      {coordinate && <g className="trajectory-coordinate"><path d="M21 -13l21-19h30" /><circle cx="72" cy="-32" r="2.5" /><text x="80" y="-28">α / X1</text></g>}
    </motion.g>
  </g>
}

export function EngineeringTrajectory() {
  const panel = useRef<HTMLDivElement>(null)
  const clipId = useId()
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: panel, offset: ["start 94%", "end 65%"] })
  const progress = useTransform(scrollYProgress, (value) => reduced ? 1 : value)
  const width = useTransform(progress, [0, 1], [revealStart, revealEnd])

  return <div ref={panel} className="engineering-trajectory">
    <svg viewBox="0 0 1000 164" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <clipPath id={clipId}><motion.rect className="trajectory-window" width={width} height={164} /></clipPath>
      </defs>
      <path className="trajectory-grid" d="M0 82H1000 M65 109V164 M355 53V164 M645 109V164 M935 52V164" />
      <path className="trajectory-base" d={trajectory} />
      <g clipPath={`url(#${clipId})`}>
        <path className="trajectory-draw" d={trajectory} />
      </g>
      {phases.map(([name, , x, y], index) => <Waypoint key={name} x={x} y={y} coordinate={index === 1} progress={progress} />)}
    </svg>
    <ol>{phases.map(([name, caption], index) => <li key={name}><span className="waypoint-index" aria-hidden="true">0{index + 1}</span><div><strong>{name}</strong><span>{caption}</span></div></li>)}</ol>
  </div>
}
