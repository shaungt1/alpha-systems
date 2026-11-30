"use client"

import { useEffect, useRef, useState } from "react"
import { solarFlareShaders, type SolarFlareStyle } from "./solar-corona-flares"

const vertexShader = `
varying vec2 screenUv;
void main() {
  screenUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

const fragmentShader = (flareStyle: SolarFlareStyle) => `
varying vec2 screenUv;
uniform float aspect;
uniform float time;
uniform float intensity;
uniform float radiation;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float turbulence(vec2 p) {
  return .56 * noise(p) + .28 * noise(p * 2.03 + 17.0)
    + .16 * noise(p * 4.07 - 13.0);
}

float glow(float distance, float falloff) {
  return exp(-abs(distance) * falloff);
}

${solarFlareShaders[flareStyle]}

void main() {
  // Only this patch of the stellar limb is in frame. The body extends
  // beyond the lower-right corner, and the visible arc never closes.
  float wide = smoothstep(.54, 1.42, aspect);
  float x = screenUv.x;
  float along = x - mix(.40, .48, wide);
  float limb = .035 + mix(1.52, 2.36, wide) * along - mix(.73, 1.35, wide) * along * along;
  float drift = time * .12;
  float smallWaves = turbulence(vec2(x * 55.0 - drift, 3.4));
  float altitude = screenUv.y - limb - (smallWaves - .5) * .011;
  float plume = max(altitude, 0.0);
  float brightness = smoothstep(.36, .96, x);
  float above = smoothstep(-.015, .04, altitude);

  // Perpendicular strands rise and curl while the material at the base
  // flows tangentially along the limb.
  float broadCurl = turbulence(vec2(x * 9.0 + plume * 9.0, plume * 6.0 - drift));
  float sheet = turbulence(vec2((x + .23 * plume + broadCurl * plume * .12) * 41.0,
    plume * 13.0 - drift * 2.2));
  float rising = pow(smoothstep(.20, .94, sheet), 2.9);
  float ray = pow(noise(vec2((x + .31 * plume) * 103.0, 4.1 + drift * .28)), 8.0);
  float gas = above * exp(-plume * 4.0) * (.25 + broadCurl * .75);
  float streakNoise = turbulence(vec2(x * 16.0 - drift * 1.5, altitude * 114.0 + smallWaves * 2.4));
  float streak = pow(streakNoise, 3.1) * glow(altitude + .018, 24.0);
  float knots = glow(x - .85, 42.0) * .68 + glow(x - .966, 22.0) * .80;
  float rimCore = glow(altitude, 111.0) * (.47 + .53 * smallWaves + knots);
  float rimGlow = glow(altitude, 29.0) * (.40 + .60 * streakNoise + knots * .5);

  vec2 flares = solarFlares(x, altitude, time) * intensity * (.57 + .43 * sheet);

  vec3 color = mix(vec3(.006, .011, .019), vec3(.012, .028, .062), brightness);
  color += vec3(.018, .22, .39) * gas * brightness * 1.15;
  color += vec3(.025, .20, .73) * (rising * 1.08 + ray * .46) * gas * brightness * intensity;
  color += vec3(.025, .38, .80) * (flares.y * .68 + rimGlow * brightness * 1.10);
  color += vec3(.18, .66, 1.0) * streak * brightness * 2.7;
  color += vec3(.60, .98, 1.08) * (rimCore * brightness * 1.32 + flares.x * .83);
  color += vec3(.014, .20, .22) * above * glow(altitude - .13, 8.0) * broadCurl * brightness;

  if (radiation > 0.0 && altitude > 0.0 && x > .38) {
    // Long rays shear away from the limb. Soft packets carry brightness
    // up each ray and fade before the next packet begins.
    float angle = x + plume * (.23 + .17 * plume);
    float shower = noise(vec2(angle * 76.0, 6.2));
    float threads = pow(shower, 5.0);
    float phase = fract(time * .19 + noise(vec2(angle * 24.0, 2.2)));
    float packet = glow(plume - phase * .66, 9.0) * pow(sin(phase * 3.14159), 2.0);
    float reach = above * exp(-plume * 2.8) * brightness;
    float corona = (.22 + .78 * broadCurl) * reach;
    float rayGlow = threads * reach * (.38 + 2.5 * packet);
    float burst = knots * packet * glow(plume - .12, 6.0) * above * brightness;
    color += radiation * (vec3(.025, .16, .47) * corona
      + vec3(.15, .53, 1.0) * rayGlow
      + vec3(.15, .39, .70) * burst * .68);
  }
  gl_FragColor = vec4(1.0 - exp(-color * 1.48), 1.0);
}`

const motionLevels = {
  Still: { speed: 0, intensity: 1, radiation: 0 },
  Subtle: { speed: .75, intensity: 1, radiation: 0 },
  Vivid: { speed: 1.5, intensity: 1.45, radiation: 0 },
  Radiant: { speed: 1.65, intensity: 1.7, radiation: 1 },
} as const

type MotionLevel = keyof typeof motionLevels

export function SolarCorona({ flareStyle = "streamers" }: { flareStyle?: SolarFlareStyle }) {
  return <SolarCoronaScene key={flareStyle} flareStyle={flareStyle} />
}

function SolarCoronaScene({ flareStyle }: { flareStyle: SolarFlareStyle }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const settings = useRef<(level: MotionLevel) => void>(null)
  const [level, setLevel] = useState<MotionLevel>("Subtle")
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    let disposed = false
    let cleanup: (() => void) | undefined

    async function initialize(target: HTMLCanvasElement) {
      const { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderer } = await import("three")
      if (disposed) return
      const context = target.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" })
      if (!context) return

      const renderer = new WebGLRenderer({ canvas: target, context, alpha: false, antialias: false, depth: false })
      const scene = new Scene()
      const camera = new OrthographicCamera()
      const geometry = new PlaneGeometry(2, 2)
      const uniforms = { aspect: { value: 1 }, time: { value: 0 }, intensity: { value: 1 }, radiation: { value: 0 } }
      const material = new ShaderMaterial({ vertexShader, fragmentShader: fragmentShader(flareStyle), uniforms, depthTest: false, depthWrite: false, toneMapped: false })
      const screen = new Mesh(geometry, material)
      screen.frustumCulled = false
      scene.add(screen)

      const reduced = matchMedia("(prefers-reduced-motion: reduce)")
      let preference: MotionLevel = "Subtle"
      let frame = 0
      let previous = 0
      let onscreen = false
      let lost = false
      let shaderFailed = false

      renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
        shaderFailed = true
        setReady(false)
        console.error("Stellar limb shader failed to compile", gl.getProgramInfoLog(program), gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment))
      }

      function render() {
        if (lost || disposed || shaderFailed) return
        const preset = motionLevels[reduced.matches ? "Still" : preference]
        uniforms.intensity.value = preset.intensity
        uniforms.radiation.value = preset.radiation
        renderer.render(scene, camera)
      }

      function tick(now: number) {
        if (!previous || now - previous >= 30) {
          if (previous) uniforms.time.value += Math.min(67, now - previous) * .001 * motionLevels[preference].speed
          previous = now
          render()
        }
        if (!shaderFailed) frame = requestAnimationFrame(tick)
      }

      function updateAnimation() {
        cancelAnimationFrame(frame)
        previous = 0
        if (lost || disposed || shaderFailed || document.hidden || !onscreen) return
        if (reduced.matches || preference === "Still") render()
        else frame = requestAnimationFrame(tick)
      }

      function resize() {
        const { clientWidth: width, clientHeight: height } = target
        if (lost || !width || !height) return
        const scale = Math.min(1, Math.sqrt(540_000 / (width * height)))
        renderer.setSize(Math.ceil(width * scale), Math.ceil(height * scale), false)
        uniforms.aspect.value = width / height
        render()
      }

      const size = new ResizeObserver(resize)
      const visibility = new IntersectionObserver(([entry]) => {
        onscreen = entry.isIntersecting
        updateAnimation()
      })

      function onContextLost(event: Event) {
        event.preventDefault()
        lost = true
        updateAnimation()
        setReady(false)
      }

      function onContextRestored() {
        lost = false
        shaderFailed = false
        resize()
        updateAnimation()
        setReady(!shaderFailed)
      }

      cleanup = () => {
        settings.current = null
        cancelAnimationFrame(frame)
        size.disconnect()
        visibility.disconnect()
        reduced.removeEventListener("change", updateAnimation)
        document.removeEventListener("visibilitychange", updateAnimation)
        target.removeEventListener("webglcontextlost", onContextLost)
        target.removeEventListener("webglcontextrestored", onContextRestored)
        geometry.dispose()
        material.dispose()
        renderer.dispose()
      }

      settings.current = (option) => {
        preference = option
        updateAnimation()
      }
      target.addEventListener("webglcontextlost", onContextLost)
      target.addEventListener("webglcontextrestored", onContextRestored)
      document.addEventListener("visibilitychange", updateAnimation)
      reduced.addEventListener("change", updateAnimation)
      size.observe(target)
      visibility.observe(target)
      resize()
      setReady(!shaderFailed)
    }

    void initialize(element).catch(() => cleanup?.())
    return () => {
      disposed = true
      cleanup?.()
    }
  }, [flareStyle])

  return <>
    <div className="hero-art" data-ready={ready} aria-hidden="true"><canvas ref={canvas} className="solar-canvas" /></div>
    {ready && <div className="solar-controls" role="group" aria-label="Solar motion">
      {(Object.keys(motionLevels) as MotionLevel[]).map((option) => <button type="button" key={option} aria-pressed={option === level} onClick={() => {
        setLevel(option)
        settings.current?.(option)
      }}>{option}</button>)}
    </div>}
  </>
}
