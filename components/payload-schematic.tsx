import { useId, type ReactNode } from "react"

function AssemblyPart({ stage, step, name, children }: {
  stage: number
  step: number
  name: string
  children: ReactNode
}) {
  return <g className="payload-part" data-unit={name} data-assembled={stage >= step} data-active={stage === step}>
    {children}
  </g>
}

export function PayloadSchematic({ stage }: { stage: number }) {
  const id = useId()

  return <svg className="payload-drawing" viewBox="0 0 550 320" role="img" aria-labelledby={`${id}-title ${id}-description`}>
    <title id={`${id}-title`}>Launch Payload Computer</title>
    <desc id={`${id}-description`}>A cutaway of a cylindrical science payload with an image sensor, CPU and neural processor, and a telemetry interface.</desc>

    <g className="sketch-guide">
      <path d="M24 42V22h20 M506 22h20v20 M526 278v20h-20 M44 298H24v-20 M275 24v258 M66 268h418" />
      <path d="M170 67v171 M380 67v171" />
    </g>
    <g className="payload-hud" transform="translate(275 248) rotate(-9)">
      <ellipse className="payload-ring-faint" rx="148" ry="47" />
      <ellipse className="payload-ring-segments" rx="133" ry="40" pathLength="100" />
      <ellipse rx="115" ry="32" />
      <ellipse className="payload-ring-faint" rx="96" ry="25" />
      <path className="payload-ring-faint" d="M-158 0h17 M141 0h17 M0-50v8 M0 42v8" />
      <circle cx="-133" r="2.5" /><circle cx="115" r="2.5" />
    </g>

    <AssemblyPart stage={stage} step={0} name="housing">
      <path className="payload-surface" d="M188 211a87 26 0 0 1 174 0v17a87 26 0 0 1-174 0Z" />
      <ellipse cx="275" cy="211" rx="87" ry="26" />
      <ellipse className="sketch-fine" cx="275" cy="210" rx="67" ry="18" />
      <path d="M188 210v-87a87 26 0 0 1 174 0v87 M188 123a87 26 0 0 0 23 18 M362 123a87 26 0 0 1-23 18" />
      <path className="sketch-fine" d="M197 131v76 M353 131v76 M188 221a87 26 0 0 0 174 0 M216 238v8 M334 238v8" />
      <path d="M188 229h-91l-15 15H48" /><circle className="payload-dot" cx="188" cy="229" r="2.6" />
      <text x="48" y="239">HOUSING</text>
    </AssemblyPart>

    <AssemblyPart stage={stage} step={1} name="sensor">
      <path className="payload-surface" d="M226 86a49 16 0 0 1 98 0v14a49 16 0 0 1-98 0Z" />
      <ellipse cx="275" cy="86" rx="49" ry="16" />
      <ellipse className="payload-lens" cx="275" cy="85" rx="29" ry="9.5" />
      <ellipse className="sketch-fine" cx="275" cy="85" rx="15" ry="5" />
      <path className="sketch-fine" d="M275 73v7 M275 90v7 M244 85h14 M292 85h14" />
      <path d="M228 85h-70l-16-17h-49" /><circle className="payload-dot" cx="228" cy="85" r="2.6" />
      <text x="93" y="62">IMAGE SENSOR</text>
    </AssemblyPart>

    <AssemblyPart stage={stage} step={2} name="compute">
      <path className="payload-board" d="M196 157l79-26 79 26-79 29Z" />
      <path d="M196 157v7l79 29 79-29v-7 M275 186v7" />
      <path className="sketch-fine" d="M207 157l18-6 M246 170l18 6 M329 164l11-4 M291 173l13-4" />
      <path className="payload-chip" d="M220 155l25-9 26 9-26 10Z M275 155l26-9 26 9-26 10Z" />
      <path className="sketch-fine" d="M228 163l-4 3 M235 166l-4 3 M281 163l-4 3 M288 166l-4 3 M263 162l5 2 M319 162l5 2" />
      <text className="payload-chip-label" x="245" y="158" textAnchor="middle">CPU</text>
      <text className="payload-chip-label" x="301" y="158" textAnchor="middle">NPU</text>
      <path d="M352 157h31l16-18h91" /><circle className="payload-dot" cx="352" cy="157" r="2.6" />
      <text x="402" y="132">COMPUTE BOARD</text>
    </AssemblyPart>

    <AssemblyPart stage={stage} step={3} name="link">
      <path className="payload-surface" d="M309 214l34-10 15 5v19l-34 10-15-5Z" />
      <path className="sketch-fine" d="M309 214l15 5 34-10 M324 219v19 M333 223l16-5v6l-16 5Z" />
      <path d="M353 225h51l15 15h69" /><circle className="payload-dot" cx="353" cy="225" r="2.6" />
      <text x="423" y="234">TELEMETRY</text>
    </AssemblyPart>

    <path className="payload-signal" data-visible={stage >= 2} pathLength="100" d="M275 112v14l26 9v10 M297 161l-22 8-25-8" />
    <path className="payload-signal" data-visible={stage >= 3} pathLength="100" d="M245 166v27l87 25" />
  </svg>
}
