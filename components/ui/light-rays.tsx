import type { CSSProperties } from "react"

const rays = [
  { angle: -42, width: "15%", delay: -4, duration: 16 },
  { angle: -28, width: "26%", delay: -9, duration: 22 },
  { angle: -13, width: "13%", delay: -5, duration: 19 },
] as const

export function LightRays({ className = "" }: { className?: string }) {
  return <div className={`light-rays ${className}`} aria-hidden="true">
    {rays.map(({ angle, width, delay, duration }) => <span key={angle} style={{
      "--ray-angle": `${angle}deg`, "--ray-width": width,
      "--ray-delay": `${delay}s`, "--ray-duration": `${duration}s`,
    } as CSSProperties} />)}
  </div>
}
