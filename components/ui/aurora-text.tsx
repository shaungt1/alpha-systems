import type { CSSProperties, ReactNode } from "react"

export function AuroraText({ children, colors = ["#ddfaff", "#41cefe", "#5499ff", "#91eaff"], speed = 1 }: {
  children: ReactNode
  colors?: readonly string[]
  speed?: number
}) {
  return <span className="aurora-text" style={{
    "--aurora-gradient": `linear-gradient(135deg, ${colors.join(", ")}, ${colors[0]})`,
    "--aurora-duration": `${10 / speed}s`,
  } as CSSProperties}>{children}</span>
}
