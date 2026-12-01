"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import { Pause, Play } from "lucide-react"
import styles from "./about-mission.module.css"

const globeSize = 224
const frameInterval = 1000 / 20
const tau = Math.PI * 2

function globeProjection() {
  const points: number[] = []
  const tiltSin = Math.sin(.23)
  const tiltCos = Math.cos(.23)
  for (let y = 0; y < globeSize; y++) {
    for (let x = 0; x < globeSize; x++) {
      const nx = (2 * x + 1) / globeSize - 1
      const ny = 1 - (2 * y + 1) / globeSize
      const distance = nx * nx + ny * ny
      if (distance >= 1) continue
      const nz = Math.sqrt(1 - distance)
      const ty = ny * tiltCos - nz * tiltSin
      const tz = ny * tiltSin + nz * tiltCos
      const longitude = .5 + Math.atan2(nx, tz) / tau
      const latitude = .5 - Math.asin(ty) / Math.PI
      const sun = Math.max(.12, .66 * ny - .25 * nx + .68 * nz)
      const atmosphere = Math.pow(1 - nz, 4) * (.22 + sun * .78)
      points.push((y * globeSize + x) * 4, longitude, latitude, sun, atmosphere, Math.min(255, (1 - Math.sqrt(distance)) * 22000))
    }
  }
  return Float32Array.from(points)
}

export function MissionDisplay() {
  const screen = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const rotation = useRef(.25)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const frame = screen.current
    const globe = canvas.current
    if (!frame || !globe) return
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (paused) {
      frame.dataset.motion = "paused"
      return
    }

    const context = globe.getContext("2d")
    if (!context) return
    const buffer = context.createImageData(globeSize, globeSize)
    const surface = new window.Image()
    let texture: ImageData | undefined
    let projection: Float32Array | undefined
    let requested = false
    let visible = false
    let timer = 0
    let previous = 0

    function paint() {
      if (!context || !texture || !projection) return
      const { width, height, data } = texture
      const output = buffer.data
      for (let i = 0; i < projection.length; i += 6) {
        const target = projection[i]
        const longitude = (projection[i + 1] + rotation.current) % 1
        const u = Math.min(width - 1, Math.floor(longitude * width))
        const v = Math.min(height - 1, Math.floor(projection[i + 2] * height))
        const source = (Math.max(v, 0) * width + u) * 4
        const shade = projection[i + 3]
        const rim = projection[i + 4]
        output[target] = data[source] * .63 * shade + rim * 54
        output[target + 1] = data[source + 1] * shade + rim * 172
        output[target + 2] = data[source + 2] * 1.22 * shade + rim * 255 + 22
        output[target + 3] = projection[i + 5]
      }
      context.putImageData(buffer, 0, 0)
    }

    function draw(time: number) {
      if (!previous || time - previous >= frameInterval) {
        if (previous) rotation.current = (rotation.current + Math.min(time - previous, 100) / 70000) % 1
        paint()
        previous = time
      }
      timer = requestAnimationFrame(draw)
    }

    function sync() {
      cancelAnimationFrame(timer)
      previous = 0
      if (!visible || document.hidden || motion.matches) {
        if (frame) {
          frame.dataset.motion = "paused"
          if (motion.matches) frame.dataset.globeReady = "false"
        }
        return
      }
      if (frame) frame.dataset.motion = "running"
      if (!requested) {
        requested = true
        // Blue Marble by NASA GSFC, Reto Stöckli and Robert Simmon. Resized and color graded for this display.
        surface.src = "/brand/mission-earth.webp"
      }
      if (!texture || !frame) return
      paint()
      frame.dataset.globeReady = "true"
      timer = requestAnimationFrame(draw)
    }

    surface.onload = () => {
      const image = document.createElement("canvas")
      image.width = surface.naturalWidth
      image.height = surface.naturalHeight
      const pixels = image.getContext("2d", { willReadFrequently: true })
      if (!pixels) return
      pixels.drawImage(surface, 0, 0)
      texture = pixels.getImageData(0, 0, image.width, image.height)
      projection = globeProjection()
      sync()
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(frame)
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(timer)
      surface.onload = null
      motion.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [paused])

  function steer(event: PointerEvent<HTMLDivElement>) {
    const element = event.currentTarget
    if (event.pointerType !== "mouse" || element.dataset.motion !== "running") return
    const bounds = element.getBoundingClientRect()
    element.style.setProperty("--mission-x", `${((event.clientX - bounds.left) / bounds.width - .5) * 13}px`)
    element.style.setProperty("--mission-y", `${((event.clientY - bounds.top) / bounds.height - .5) * 10}px`)
  }

  function reset(element: HTMLDivElement) {
    element.style.removeProperty("--mission-x")
    element.style.removeProperty("--mission-y")
  }

  return (
    <figure className={styles.display}>
      <div className={styles.bezel}>
        <div className={styles.screen} ref={screen} data-motion="paused" data-globe-ready="false"
          onPointerMove={steer} onPointerLeave={(event) => reset(event.currentTarget)}
          role="img" aria-label="Alpha Systems orbital emblem on a mission display with Earth on the horizon">
          <div className={styles.scene}>
            <div className={styles.poster} />
            <canvas className={styles.globe} ref={canvas} width={globeSize} height={globeSize} aria-hidden="true" />
            <span className={styles.corner} />
            <span className={styles.star} />
            <span className={styles.shine} />
          </div>
        </div>
      </div>
      <figcaption className={styles.displayControls}>
        <span><a href="https://commons.wikimedia.org/wiki/File:Land_ocean_ice_2048.jpg" title="Blue Marble by Reto Stöckli and Robert Simmon, NASA Goddard Space Flight Center">Earth imagery by NASA</a>{" · "}<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a></span>
        <button type="button" onClick={() => {
          setPaused(!paused)
          if (screen.current) reset(screen.current)
        }} className={styles.motionControl}>
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          {paused ? "Resume display motion" : "Pause display motion"}
        </button>
      </figcaption>
    </figure>
  )
}
