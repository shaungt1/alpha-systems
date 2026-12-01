import { alphaMarks } from "@/lib/brand-marks"

const trajectory = "M65 96 C167 96 185 39 355 39 S477 99 645 99 S795 40 935 40"
const phases = [
  ["Discover", "Find the problem worth solving", 65, 96],
  ["Prototype", "Test the riskiest assumption", 355, 39],
  ["Deploy", "Integrate into the real workflow", 645, 99],
  ["Operate", "Measure and improve in use", 935, 40],
] as const

export function EngineeringTrajectory() {
  return <div className="engineering-trajectory">
    <svg viewBox="0 0 1000 140" preserveAspectRatio="none" aria-hidden="true">
      <g className="orbital-grid" fill="none"><ellipse cx="660" cy="76" rx="295" ry="53" /><ellipse cx="660" cy="76" rx="235" ry="42" /><ellipse cx="310" cy="66" rx="270" ry="49" /><path d="M0 71H1000 M355 0V140 M645 0V140" /></g>
      <path className="trajectory-base" d={trajectory} />
      <path className="trajectory-draw" d={trajectory} pathLength="1" />
      {phases.map(([label, , x, y]) => <g key={label}><circle className="waypoint-ring" cx={x} cy={y} r="10"/><circle className="waypoint" cx={x} cy={y} r="3" /></g>)}
    </svg>
    <ol>{phases.map(([name, caption], index) => <li key={name}><span className="waypoint-index">0{index + 1}</span><div><strong>{name}</strong><span>{caption}</span></div></li>)}</ol>
  </div>
}

export function MissionSchematic() {
  const inbound = "M66 51H120Q137 51 147 68L192 116 M66 131H192 M66 210H120Q137 210 147 193L192 145"
  const outbound = "M247 131H281Q303 131 317 112L368 52 M247 131H281Q303 131 317 150L368 208"
  return <figure className="mission-schematic">
    <svg viewBox="0 0 435 272" role="img" aria-label="Data, teams and tools connect through Alpha Systems to products and operations">
      <g className="orbital-grid" fill="none"><circle cx="219" cy="131" r="71"/><circle cx="219" cy="131" r="100"/><path d="M219 0V272 M0 131H435 M219 25V41 M219 224V240 M114 131H130 M309 131H325"/></g>
      <path className="mission-wire" d={inbound} /><path className="mission-wire" d={outbound} />
      <path className="diagram-runner" d={inbound} pathLength="100" /><path className="diagram-runner" d={outbound} pathLength="100" />
      <circle cx="219" cy="131" r="29" className="mission-hub"/>
      <image href={alphaMarks.plain.dark} x="197" y="109" width="44" height="44"/>
      <g className="mission-points">
        <circle cx="66" cy="51" r="5"/><text x="66" y="34" textAnchor="middle">DATA</text>
        <circle cx="66" cy="131" r="5"/><text x="66" y="114" textAnchor="middle">TEAMS</text>
        <circle cx="66" cy="210" r="5"/><text x="66" y="234" textAnchor="middle">TOOLS</text>
        <circle cx="368" cy="52" r="5"/><text x="368" y="35" textAnchor="middle">PRODUCTS</text>
        <circle cx="368" cy="208" r="5"/><text x="368" y="232" textAnchor="middle">OPERATIONS</text>
      </g>
    </svg>
  </figure>
}

export function FooterTrajectory() {
  return <div className="footer-trajectory" aria-hidden="true">
    <svg viewBox="0 0 1200 115" preserveAspectRatio="none" fill="none">
      <path className="orbital-grid" d="M-40 98C182 3 288 27 458 68S812 155 1240 7M-40 112C164 8 325 38 473 81S835 152 1240 22M125 5v105M405 5v105M795 5v105M1065 5v105" />
      <path className="trajectory-base" d="M-40 125C191 0 322 21 512 62S910 125 1240 -1" />
      <path className="diagram-runner" pathLength="100" d="M-40 125C191 0 322 21 512 62S910 125 1240 -1" />
      <circle className="waypoint" cx="799" cy="77" r="3" /><circle className="waypoint-ring" cx="799" cy="77" r="10" />
    </svg>
  </div>
}
