"use client"

import { useEffect, useRef, useState } from "react"
import { BrainCircuit, FlaskConical, Network, RadioTower } from "lucide-react"
import { useInView, useReducedMotion } from "motion/react"

const markers = [
  ["Architecture", Network], ["Applied Intelligence", BrainCircuit],
  ["Research & Development", FlaskConical], ["Edge IoT", RadioTower],
] as const
const glyphs = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789"

export function HeroSignalBand() {
  const band = useRef<HTMLDivElement>(null)
  const visible = useInView(band)
  const reduced = useReducedMotion()
  const [signal, setSignal] = useState({ index: -1, frame: 8 })

  useEffect(() => {
    if (!visible || reduced) return
    let frameTimer = 0
    let previous = -1
    const interval = window.setInterval(() => {
      if (document.hidden) return
      const roll = Math.floor(Math.random() * (markers.length - Number(previous >= 0)))
      const index = previous >= 0 && roll >= previous ? roll + 1 : roll
      previous = index
      let frame = 0
      setSignal({ index, frame })
      frameTimer = window.setInterval(() => {
        frame += 1
        setSignal({ index, frame })
        if (frame === 8) window.clearInterval(frameTimer)
      }, 48)
    }, 8000)
    return () => { window.clearInterval(interval); window.clearInterval(frameTimer) }
  }, [visible, reduced])

  return <div className="hero-band" ref={band}><div className="shell">
    {markers.map(([label, Icon], index) => {
      const active = visible && !reduced && signal.index === index && signal.frame < 8
      return <div className="hero-band-marker" key={label} data-scrambling={active}>
        <Icon size={15} aria-hidden="true" />
        <span className="sr-only">{label}</span>
        <span className="hero-band-label" aria-hidden="true">{active ? Array.from(label, (letter, offset) =>
          /^[a-z]$/i.test(letter) && offset / label.length > signal.frame / 8
            ? glyphs[(offset * 11 + signal.frame * 17 + index) % glyphs.length]
            : letter).join("") : label}</span>
      </div>
    })}
  </div></div>
}
