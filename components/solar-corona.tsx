"use client"

import { useEffect, useRef, useState } from "react"

const vertexShader = `
varying vec2 screenUv;
void main() {
  screenUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

const fragmentShader = `
varying vec2 screenUv;
uniform float aspect;
uniform float time;
uniform float intensity;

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

float glow(float distanceToLight, float falloff) {
  return exp(-abs(distanceToLight) * falloff);
}

float stars(vec2 uv, float density) {
  vec2 cell = floor(uv * density);
  float seed = hash(cell);
  vec2 center = vec2(hash(cell + 4.0), hash(cell + 9.0)) * .72 + .14;
  return smoothstep(.995, 1.0, seed)
    * (1.0 - smoothstep(.024, .11, length(fract(uv * density) - center)));
}

void main() {
  float wide = smoothstep(.65, 1.45, aspect);
  vec2 center = mix(vec2(.70, .36), vec2(.79, .48), wide);
  vec2 p = (screenUv - center) * vec2(aspect, 1.0);
  p /= mix(.17, .285, wide);
  float r = length(p);
  float angle = atan(p.y, p.x);
  vec2 radial = p / max(r, .001);
  float spin = time * .16;
  vec2 swirl = vec2(cos(angle + spin), sin(angle + spin));
  float flow = turbulence(swirl * 8.0 + vec2(r * 4.4 - time * .39, r * 1.3));
  float brokenRim = r - (1.0 + (flow - .5) * .071);
  float crest = .5 + .5 * cos(angle - 2.1);
  float brightSide = .30 + .70 * pow(crest, 1.5);

  float wisps = turbulence(radial * (18.0 + r * 8.0) + vec2(-r * 15.0 + time * .8, flow * 3.0));
  float streamer = pow(clamp(wisps * 1.2, 0.0, 1.0), 4.0);
  float flame = streamer * glow(brokenRim, 2.6) * smoothstep(.96, 1.04, r);
  float rim = glow(brokenRim, 40.0) * (.37 + .63 * flow) + glow(brokenRim, 10.0) * .37;

  // Tilt the accretion disk and let the central shadow occlude its far side.
  vec2 disk = mat2(.945, .327, -.327, .945) * p;
  float diskRadius = length(vec2(disk.x, disk.y * 4.65));
  float diskAngle = atan(disk.y * 4.65, disk.x);
  float diskNoise = turbulence(vec2(diskRadius * 15.0 - time * .27,
    diskAngle * 5.4 + diskRadius * 3.2 + spin));
  float diskBands = .38 + .62 * pow(.5 + .5 * sin(diskRadius * 41.0 + diskNoise * 6.5), 4.0);
  float diskShape = smoothstep(.99, 1.16, diskRadius) * glow(diskRadius - 1.22, 1.03);
  float diskFace = max(smoothstep(.95, 1.04, r), 1.0 - smoothstep(-.12, .06, disk.y));
  float diskLight = diskShape * diskBands * diskFace * (.36 + .64 * diskNoise);

  float beamAxis = abs(disk.y + .022 * disk.x * disk.x);
  float beamReach = smoothstep(.73, 1.09, r) * glow(r - 1.15, .84);
  float beam = (glow(beamAxis, 25.0) * .30 + glow(beamAxis, 5.5) * .13) * beamReach;
  float ray = pow(.5 + .5 * sin(angle * 43.0 + flow * 2.4), 17.0)
    * glow(r - 1.03, 1.65) * smoothstep(.95, 1.04, r) * brightSide;
  float haze = glow(r - .76, .93) * (.12 + .13 * turbulence(p * 2.4));

  vec3 color = vec3(.004, .010, .025);
  color += vec3(.026, .12, .34) * haze;
  color += vec3(.53, .73, 1.0) * (stars(screenUv * vec2(aspect, 1.0), 97.0) * .37
    + stars(screenUv * vec2(aspect, 1.0) + 1.24, 175.0) * .17);
  color *= mix(.18, 1.0, smoothstep(.86, 1.03, r));
  color += vec3(.055, .26, .93) * (flame * 2.0 + ray * .31) * brightSide * intensity;
  color += vec3(.28, .65, 1.0) * diskLight * 1.48;
  color += vec3(.21, .63, 1.0) * beam;
  color += vec3(.47, .82, 1.0) * rim * brightSide * .99;
  color += vec3(.60, .87, 1.0) * pow(max(rim * brightSide, 0.0), 3.0) * .58;
  gl_FragColor = vec4(1.0 - exp(-color * 1.48), 1.0);
}`

const motionLevels = {
  Still: { speed: 0, intensity: 1 },
  Subtle: { speed: .75, intensity: 1 },
  Vivid: { speed: 1.5, intensity: 1.45 },
} as const

type MotionLevel = keyof typeof motionLevels

export function SolarCorona() {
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
      const uniforms = { aspect: { value: 1 }, time: { value: 0 }, intensity: { value: 1 } }
      const material = new ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false })
      const screen = new Mesh(geometry, material)
      screen.frustumCulled = false
      scene.add(screen)

      const reduced = matchMedia("(prefers-reduced-motion: reduce)")
      let preference: MotionLevel = "Subtle"
      let frame = 0
      let previous = 0
      let onscreen = false
      let lost = false

      function render() {
        if (lost || disposed) return
        uniforms.intensity.value = reduced.matches ? 1 : motionLevels[preference].intensity
        renderer.render(scene, camera)
      }

      function tick(now: number) {
        if (!previous || now - previous >= 30) {
          if (previous) uniforms.time.value += Math.min(67, now - previous) * .001 * motionLevels[preference].speed
          previous = now
          render()
        }
        frame = requestAnimationFrame(tick)
      }

      function updateAnimation() {
        cancelAnimationFrame(frame)
        previous = 0
        if (lost || disposed || document.hidden || !onscreen) return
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
        resize()
        updateAnimation()
        setReady(true)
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
      setReady(true)
    }

    void initialize(element).catch(() => cleanup?.())
    return () => {
      disposed = true
      cleanup?.()
    }
  }, [])

  return <>
    <div className="hero-art" aria-hidden="true"><canvas ref={canvas} className="solar-canvas" data-ready={ready} /></div>
    {ready && <div className="solar-controls" role="group" aria-label="Solar motion">
      {(Object.keys(motionLevels) as MotionLevel[]).map((option) => <button type="button" key={option} aria-pressed={option === level} onClick={() => {
        setLevel(option)
        settings.current?.(option)
      }}>{option}</button>)}
    </div>}
  </>
}
