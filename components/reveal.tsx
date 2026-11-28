"use client"

import { motion, useReducedMotion } from "motion/react"
import type { ReactNode } from "react"

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion()
  return (
    <motion.div className={className} initial={false}
      whileInView={reduced ? undefined : { transform: ["translateY(16px)", "translateY(0px)"], opacity: [0.6, 1] }}
      viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.52, ease: "easeOut" }}>
      {children}
    </motion.div>
  )
}
