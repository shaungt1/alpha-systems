"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react"

export function WordRotate({ words }: { words: readonly [string, string] }) {
  const anchor = useRef<HTMLSpanElement>(null)
  const visible = useInView(anchor, { once: true, amount: .8 })
  const reduced = useReducedMotion()
  const [alternate, setAlternate] = useState(false)
  useEffect(() => {
    if (!visible || reduced) return
    const show = window.setTimeout(() => setAlternate(true), 480)
    const reset = window.setTimeout(() => setAlternate(false), 1900)
    return () => { window.clearTimeout(show); window.clearTimeout(reset) }
  }, [visible, reduced])
  const word = words[alternate && !reduced ? 1 : 0]

  return <span className="word-rotate" ref={anchor}>
    <span className="sr-only">{words[0]}</span>
    <span className="word-rotate-size" aria-hidden="true">{words[0]}</span>
    <span className="word-rotate-size" aria-hidden="true">{words[1]}</span>
    <AnimatePresence initial={false}>
      <motion.span aria-hidden="true" className="word-rotate-display" key={word}
        initial={{ y: "-74%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "68%", opacity: 0 }}
        transition={{ duration: reduced ? 0 : .25, ease: "easeOut" }}>{word}</motion.span>
    </AnimatePresence>
  </span>
}
