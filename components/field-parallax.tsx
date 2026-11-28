"use client"

import { useRef, type ReactNode } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { Reveal } from "@/components/reveal"

export function FieldParallax({ mark }: { mark: ReactNode }) {
  const section = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] })
  const terrainY = useTransform(scrollYProgress, [0, 1], ["-11%", "13%"])
  const deviceY = useTransform(scrollYProgress, [0, 1], ["16%", "-15%"])
  const deviceX = useTransform(scrollYProgress, [0, 1], ["9%", "-9%"])
  const deviceScale = useTransform(scrollYProgress, [0, 1], [1.12, .99])
  const copyY = useTransform(scrollYProgress, [.06, .93], ["23%", "-39%"])
  const copyX = useTransform(scrollYProgress, [0, 1], ["0%", "3%"])

  return <section ref={section} className="field-parallax" aria-labelledby="field-title">
    <motion.div className="field-image" aria-hidden="true" style={reduced ? undefined : { y: terrainY }}><Image src="/edge-terrain.webp" alt="" fill sizes="100vw" unoptimized /></motion.div>
    <motion.div className="field-rover" aria-hidden="true" style={reduced ? undefined : { x: deviceX, y: deviceY, scale: deviceScale }}><Image src="/edge-rover.webp" alt="" fill sizes="(max-width: 689px) 100vw, 65vw" unoptimized /></motion.div>
    <div className="field-shadow" aria-hidden="true" />
    <motion.div className="shell home-shell field-content" style={reduced ? undefined : { x: copyX, y: copyY }}>
      <Reveal>
        <div className="field-lockup">{mark}<span>Alpha Systems · Edge R&amp;D</span></div>
        <h2 id="field-title">Intelligence in the Field.</h2>
        <p>We prototype systems that can see, reason, and respond closer to where the work happens. Explore on-device vision and connected hardware.</p>
        <Link href="/services#edge" className="action outline">Explore Edge Engineering</Link>
      </Reveal>
    </motion.div>
  </section>
}
