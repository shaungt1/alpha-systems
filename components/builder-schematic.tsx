"use client"

import { useCallback, useEffect, useRef } from "react"

const titles: Record<string, string> = {
  workspace: "Robotic assembly schematic",
  "ai-integration": "AI integration schematic",
  "new-product": "Layered application stack schematic",
  modernize: "Software expansion schematic",
  automation: "Interlocking workflow gears schematic",
  intelligence: "Business intelligence schematic",
  hardware: "Microcontroller prototype assembly schematic",
  research: "Research and evaluation schematic",
  consulting: "Engineering collaboration schematic",
  opportunities: "AI opportunity radar schematic",
}

export function BuilderSchematic({ purpose, paused, replay }: { purpose: string; paused: boolean; replay: number }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const name = Object.hasOwn(titles, purpose) ? purpose : "workspace"
  const syncPlayback = useCallback(() => {
    const iframe = frame.current
    const svg = iframe?.contentDocument?.querySelector("svg")
    if (!iframe || !svg) return
    svg.style.colorScheme = "dark"
    svg.style.background = "linear-gradient(115deg, #0c1925, #142a3b)"
    iframe.style.visibility = "visible"
    if (paused) svg.pauseAnimations()
    else svg.unpauseAnimations()
  }, [paused])
  useEffect(syncPlayback, [syncPlayback])

  return <div className="builder-schematic" role="img" aria-label={titles[name]}>
    <iframe key={`${name}/${replay}`} ref={frame} src={`/builder-schematics/${name}.svg`}
      sandbox="allow-same-origin" tabIndex={-1} aria-hidden="true" title={titles[name]} onLoad={syncPlayback} />
  </div>
}
