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
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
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
  float t = uTime;
  float crest = 1.49 - 1.29*p.x;
  float band = 1.0 - smoothstep(.15, .49, abs(p.y - crest));
  float region = smoothstep(.37, .62, p.x) * band;
  vec2 outward = normalize(vec2(-.52 + .22*(p.x-.65), -.83));
  vec2 tangent = vec2(-outward.y, outward.x);
  float across = dot(p, tangent);
  float height = dot(p, outward);
  float flow = noise(vec2(across*27., height*8.5-t*.47));
  float shear = noise(vec2(across*57.+flow*2.4, height*14.-t*.83));
  float displacement = (.004 + .022*flow) * uStrength;
  float base = blue(p);
  float shifted = blue(p - outward*displacement + tangent*(shear-.5)*.016);
  float filaments = max(0., shifted - base*.75);

  // Borrow the photograph's bright filaments and delay each moving
  // packet by distance from the rim so that the bursts lift outward.
  float jets = 0.;
  float colorCore = 0.;
  for (int i = 1; i <= 4; i++) {
    float step = float(i);
    float reach = step * (.018 + .015*uStrength);
    vec2 root = p - outward*reach + tangent*(flow-.5)*reach*.30;
    float light = blue(root);
    float fineRidge = max(0., light - .70*blue(root + tangent*.010));
    float packet = pow(.5 + .5*sin(across*52.0 + t*2.4 - reach*35.0 + flow*3.0), 5.0);
    float strand = smoothstep(.48, .87, shear + .12*flow);
    float exhaust = (fineRidge*.76 + smoothstep(.48,.98,light)*.28)
      * packet * strand * (1.16-step*.17);
    jets += exhaust;
    colorCore = max(colorCore, fineRidge * packet);
  }
  float glint = smoothstep(.39,.90,base) * pow(.5+.5*sin(across*26.-t*1.7+flow), 7.) * .125;
  float heat = (filaments * (.23 + shear*.20) + jets*.87 + glint) * region * uStrength;
  vec3 plasma = mix(vec3(.025,.41,1.), vec3(.71,.97,1.), clamp(colorCore*.95+shifted*.55,0.,1.));
  gl_FragColor = vec4(plasma, min(.62, heat));
}`

const strengths = { Still: 0, Subtle: 1.0, Vivid: 1.52 } as const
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
