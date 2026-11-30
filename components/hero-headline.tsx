"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react"
import { Pause, Play } from "lucide-react"
import { AuroraText } from "@/components/ui/aurora-text"

const headlines = [
  { first: "Forward Thinking.", lead: "Forward", accent: "Engineering." },
  { first: "Building", lead: "What’s", accent: "Next." },
  { first: "Beyond What’s", lead: "", accent: "Possible." },
] as const

const glyphs = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789"

function ScrambleWord({ word, animate }: { word: string; animate: boolean }) {
  const [frame, setFrame] = useState(0)
  useEffect(() => {
    if (!animate) return
    let index = 0
    const timer = window.setInterval(() => {
      setFrame(++index)
      if (index === 8) window.clearInterval(timer)
    }, 52)
    return () => window.clearInterval(timer)
  }, [animate])

  const letters = Array.from(word)
  return <em className="headline-emphasis">
    <span className="headline-word-size">{word}</span>
    <span className="headline-word-display"><AuroraText>{!animate || frame === 0 || frame === 8 ? word : letters.map((letter, index) => {
      return index < (frame / 8) * letters.length || letter === "." ? letter : glyphs[(index * 17 + frame * 11) % glyphs.length]
    }).join("")}</AuroraText></span>
  </em>
}

export function HeroHeadline() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hasAdvanced, setHasAdvanced] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const onscreen = useInView(heading, { amount: "some" })
  const reduced = useReducedMotion()
  const line = headlines[index]

  useEffect(() => {
    if (paused || reduced || !onscreen) return
    let timeout = 0
    function schedule() {
      window.clearTimeout(timeout)
      if (document.hidden) return
      timeout = window.setTimeout(() => {
        setIndex((value) => (value + 1) % headlines.length)
        setHasAdvanced(true)
        schedule()
      }, 5000)
    }
    schedule()
    document.addEventListener("visibilitychange", schedule)
    return () => { window.clearTimeout(timeout); document.removeEventListener("visibilitychange", schedule) }
  }, [onscreen, paused, reduced])

  return <div className="headline-block" data-aurora-active={onscreen && !paused && !reduced}>
    <h1 ref={heading} className="hero-headline">
      <span className="sr-only">Alpha Systems, Applied AI and Advanced Software Engineering</span>
      <span className="headline-space" aria-hidden="true">Forward Thinking.<br />Forward Engineering.</span>
      <AnimatePresence initial={false}>
        <motion.span aria-hidden="true" className="headline-phrase" key={index}
          initial={reduced ? false : { opacity: 0, filter: "blur(4px)", transform: "translateY(7px)" }}
          animate={{ opacity: 1, filter: "blur(0px)", transform: "translateY(0px)" }}
          exit={reduced ? undefined : { opacity: 0, filter: "blur(3px)", transform: "translateY(-6px)" }}
          transition={{ duration: reduced ? 0 : .25, ease: "easeOut" }}>
          {line.first}<br />{line.lead && <>{line.lead} </>}<ScrambleWord word={line.accent} animate={hasAdvanced && !reduced && !paused} />
        </motion.span>
      </AnimatePresence>
    </h1>
    <button type="button" className="headline-toggle motion-toggle" aria-label={paused ? "Resume headline rotation" : "Pause headline rotation"} title={paused ? "Resume headline rotation" : "Pause headline rotation"} onClick={() => setPaused(!paused)}>
      {paused ? <Play size={15} /> : <Pause size={15} />}
    </button>
  </div>
}
