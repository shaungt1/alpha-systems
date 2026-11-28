"use client"

import { motion, useReducedMotion } from "motion/react"
import type { ReactNode } from "react"

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduced = useReducedMotion()
  return (
    <motion.div className={className} initial={false}
      whileInView={reduced ? undefined : { transform: ["translateY(17px)", "translateY(0px)"], opacity: [0.37, 1], filter: ["blur(4px)", "blur(0px)"] }}
      viewport={{ once: true, amount: 0.16 }} transition={{ duration: 0.58, delay, ease: "easeOut" }}>
      {children}
    </motion.div>
  )
}
