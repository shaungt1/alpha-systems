"use client"

import { useEffect, useRef, useState } from "react"

const vertex = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * vec2(0.5, -0.5) + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const fragment = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uImage;
uniform vec2 uCrop;
uniform vec2 uOffset;
uniform float uTime;
uniform float uStrength;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 4375.85); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 s = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), s.x),
             mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), s.x), s.y);
}
float blue(vec2 p) {
  vec3 c = texture2D(uImage, p).rgb;
  return (c.b * 0.60 + c.g * 0.40) * smoothstep(-0.07, 0.26, c.b-c.r);
}
void main() {
  vec2 p = uOffset + vUv * uCrop;
  float t = uTime * .7;
  vec2 direction = vec2(-.47, -.91);
  float band = 1.0 - smoothstep(.13, .36, abs(p.y - (1.49 - 1.29*p.x)));
  float region = smoothstep(.32, .59, p.x) * band;
  float turbulence = noise(p*vec2(17., 23.) - direction*t)
    + .48*noise(p*vec2(38., 47.) + vec2(-t*.26,t*.68));
  float displacement = (.009 + .026*turbulence) * uStrength;
  float base = blue(p);
  float shifted = blue(p - direction*displacement + vec2((turbulence-.67)*.013, 0.));
  float filaments = max(0., shifted - base*.72);
  float creep = blue(p - direction * (displacement*2.05 + .013))
    * smoothstep(.62, 1.29, turbulence) * (1.0 - smoothstep(.29,.76,base));
  float sweep = pow(.5 + .5*sin(13.0*p.x + 5.0*p.y - t*1.6 + turbulence*2.3), 5.0);
  float edge = smoothstep(.39,.83,base);
  float heat = (filaments * (.29 + .42*turbulence) + creep*.43 + edge*sweep*.17)
    * region * uStrength;
  vec3 plasma = mix(vec3(.025,.35,.95), vec3(.64,.93,1.), smoothstep(.16,.74,shifted));
  gl_FragColor = vec4(plasma, min(.64, heat));
}`

const strengths = { Still: 0, Subtle: 0.78, Vivid: 1.45 } as const
type MotionLevel = keyof typeof strengths

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const compiled = gl.createShader(type)
  if (!compiled) return null
  gl.shaderSource(compiled, source)
  gl.compileShader(compiled)
  const success = gl.getShaderParameter(compiled, gl.COMPILE_STATUS) as boolean
  if (!success) gl.deleteShader(compiled)
  return success ? compiled : null
}

function initialize(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false, depth: false, powerPreference: "low-power" })
  if (!gl) return
  const vs = shader(gl, gl.VERTEX_SHADER, vertex)
  const fs = shader(gl, gl.FRAGMENT_SHADER, fragment)
  const program = gl.createProgram()
  const buffer = gl.createBuffer()
  const texture = gl.createTexture()

  function dispose() {
    gl!.clear(gl!.COLOR_BUFFER_BIT)
    gl!.deleteShader(vs)
    gl!.deleteShader(fs)
    gl!.deleteProgram(program)
    gl!.deleteBuffer(buffer)
    gl!.deleteTexture(texture)
  }

  if (!vs || !fs || !program || !buffer || !texture) { dispose(); return }
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, "aPosition")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const crop = gl.getUniformLocation(program, "uCrop")
  const offset = gl.getUniformLocation(program, "uOffset")
  const time = gl.getUniformLocation(program, "uTime")
  const strength = gl.getUniformLocation(program, "uStrength")
  gl.clearColor(0,0,0,0)
  return { gl, dispose, crop, offset, time, strength }
}

export function SolarCorona() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [level, setLevel] = useState<MotionLevel>("Subtle")
  const [ready, setReady] = useState(false)
  const intensity = useRef<number>(strengths.Subtle)

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    const image = new Image()
    let engine: ReturnType<typeof initialize>
    let frame = 0
    let previous = 0
    let clock = 0
    let onscreen = false
    let stopped = false

    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      if (!engine || now - previous < 30) return
      if (previous) clock += Math.min(67, now - previous) / 1000
      previous = now
      const { gl } = engine
      gl.uniform1f(engine.time, clock)
      gl.uniform1f(engine.strength, intensity.current)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    function startOrStop() {
      cancelAnimationFrame(frame)
      frame = 0
      previous = 0
      if (!engine || stopped) return
      if (reduced.matches || intensity.current === 0) engine.gl.clear(engine.gl.COLOR_BUFFER_BIT)
      else if (onscreen && !document.hidden) frame = requestAnimationFrame(tick)
    }

    function resize() {
      if (!engine || !element || !image.naturalWidth) return
      const w = element.clientWidth
      const h = element.clientHeight
      if (!w || !h) return
      const sourceScale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
      const cropX = w / (image.naturalWidth * sourceScale)
      const cropY = h / (image.naturalHeight * sourceScale)
      const mobile = window.innerWidth <= 575
      const resolution = Math.min(.9, Math.sqrt(730000 / (w * h)))
      element.width = Math.ceil(w * resolution)
      element.height = Math.ceil(h * resolution)
      engine.gl.viewport(0, 0, element.width, element.height)
      engine.gl.uniform2f(engine.crop, cropX, cropY)
      engine.gl.uniform2f(engine.offset, (1 - cropX) * (mobile ? .65 : .5), (1 - cropY) * (mobile ? .5 : .48))
    }

    function load() {
      if (!element || stopped || reduced.matches || engine || !image.naturalWidth) return
      engine = initialize(element)
      if (!engine) return
      const { gl } = engine
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      resize()
      setReady(true)
      startOrStop()
    }

    function onPreference() { load(); startOrStop() }
    function chooseMotion(event: Event) {
      intensity.current = (event as CustomEvent<number>).detail
      startOrStop()
    }
    function contextLost(event: Event) {
      event.preventDefault()
      cancelAnimationFrame(frame)
      engine = undefined
      setReady(false)
    }
    const observer = new IntersectionObserver(([entry]) => { onscreen = entry.isIntersecting; startOrStop() })
    const size = new ResizeObserver(resize)
    observer.observe(element)
    size.observe(element)
    image.onload = load
    image.src = "/corona.webp"
    element.addEventListener("solar-motion", chooseMotion)
    element.addEventListener("webglcontextlost", contextLost)
    element.addEventListener("webglcontextrestored", load)
    document.addEventListener("visibilitychange", startOrStop)
    reduced.addEventListener("change", onPreference)
    return () => {
      stopped = true
      image.onload = null
      cancelAnimationFrame(frame)
      observer.disconnect()
      size.disconnect()
      element.removeEventListener("solar-motion", chooseMotion)
      element.removeEventListener("webglcontextlost", contextLost)
      element.removeEventListener("webglcontextrestored", load)
      document.removeEventListener("visibilitychange", startOrStop)
      reduced.removeEventListener("change", onPreference)
      engine?.dispose()
    }
  }, [])

  return <>
    <div className="hero-art" aria-hidden="true"><canvas ref={canvas} className="solar-canvas" /></div>
    {ready && <div className="solar-controls" role="group" aria-label="Solar motion">
      {(Object.keys(strengths) as MotionLevel[]).map((option) => <button type="button" key={option} aria-pressed={option === level} onClick={() => {
        setLevel(option)
        canvas.current?.dispatchEvent(new CustomEvent("solar-motion", { detail: strengths[option] }))
      }}>{option}</button>)}
    </div>}
  </>
}
