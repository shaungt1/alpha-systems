import { useEffect, useId, useRef, useState } from "react"
import { animate } from "motion/react"
import { cameraParts, rearReceiver, receiverProfile } from "@/components/camera-schematic-geometry"

type Part = keyof typeof cameraParts
type Pose = Record<Part, number> & { yaw: number; pitch: number }

const seated: Pose = {
  outer: -8, inner: 5, barrel: -6, housing: 18, gpu: 46, mesh: 72, bolts: 90, receiver: 108,
  yaw: 45, pitch: 35.2644,
}

const poses: readonly Pose[] = [
  { outer: -26, inner: 31, barrel: 81, housing: 158, gpu: 305, mesh: 390, bolts: 432, receiver: 478, yaw: 45, pitch: 35.2644 },
  { outer: -16, inner: 21, barrel: 51, housing: 96, gpu: 155, mesh: 181, bolts: 175, receiver: 198, yaw: 45, pitch: 35.2644 },
  { ...seated, yaw: 0, pitch: 0 },
  { ...seated, yaw: 135, pitch: 31 },
]

const partNames = Object.keys(cameraParts) as Part[]
const poseKeys = [...partNames, "yaw", "pitch"] as const
const inkNames = ["guide", "fine", "edge", "signal", "pin"] as const
const callouts = [
  { part: "outer", label: "01  OPTICS", point: [0, 0, -47], offset: [-22, -21], side: "end" },
  { part: "housing", label: "03  HOUSING", point: [28, -21, -45], offset: [-21, -18], side: "end" },
  { part: "gpu", label: "04  GPU PCB", point: [0, 12, 36], offset: [15, 22], side: "start" },
  { part: "mesh", label: "05  MESH PCB", point: [0, -6, -38], offset: [-13, -15], side: "end" },
  { part: "receiver", label: "06  RECEIVER", point: [58, 65, 42], offset: [30, 32], side: "start" },
] as const

function projection(pose: Pose) {
  const yaw = pose.yaw * Math.PI / 180
  const pitch = pose.pitch * Math.PI / 180
  const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw)
  const cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch)
  const raw = (d: number, u: number, v: number) => [
    sinYaw * d + cosYaw * u,
    sinPitch * (-cosYaw * d + sinYaw * u) + cosPitch * v,
  ] as const

  const bounds = [
    [pose.outer - 12, 52, 52], [pose.barrel, 56, 56], [pose.housing + 90, 56, 56],
    [pose.receiver - 10, 79, 73], [pose.receiver + 89, 79, 73],
  ].flatMap(([d, width, height]) => [
    raw(d, width, height), raw(d, -width, height), raw(d, width, -height), raw(d, -width, -height),
  ])
  const left = Math.min(...bounds.map(([x]) => x)), right = Math.max(...bounds.map(([x]) => x))
  const top = Math.min(...bounds.map(([, y]) => y)), bottom = Math.max(...bounds.map(([, y]) => y))
  const opening = Math.min(1, Math.max(0, (pose.receiver - pose.outer - 320) / 184))
  const scale = Math.min(1.45, 470 / (right - left), 244 / (bottom - top)) * (1 + .14 * opening)
  const offsetX = 275 - scale * (left + right) / 2
  const offsetY = 148 - scale * (top + bottom) / 2
  return (d: number, u = 0, v = 0) => {
    const [x, y] = raw(d, u, v)
    return [offsetX + scale * x, offsetY + scale * y] as const
  }
}

function coordinates([x, y]: readonly [number, number]) {
  return `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`
}

export function CameraSchematic({ stage, reduced }: { stage: number; reduced: boolean }) {
  const titleId = useId()
  const descId = useId()
  const maskId = useId()
  const target = poses[stage]
  const [animated, setAnimated] = useState(target)
  const current = useRef(target)

  useEffect(() => {
    const start = current.current
    if (reduced) {
      current.current = target
      return
    }
    if (start === target) return
    const animation = animate(0, 1, {
      duration: 1.22,
      ease: [0.38, 0.06, 0.25, 1],
      onUpdate: (progress) => {
        const pose = { ...target }
        for (const key of poseKeys) pose[key] = start[key] + progress * (target[key] - start[key])
        current.current = pose
        setAnimated(pose)
      },
      onComplete: () => { current.current = target },
    })
    return () => animation.stop()
  }, [reduced, target])

  const pose = reduced ? target : animated
  const project = projection(pose)
  const spread = pose.receiver - pose.outer
  const visibleLayers = Math.min(1, Math.max(0, (spread - 128) / 90))
  const showCallouts = Math.min(1, Math.max(0, (spread - 320) / 120))
  const front = Math.max(0, 1 - (Math.abs(pose.yaw) + pose.pitch) / 36)
  const rear = Math.max(0, Math.min(1, (pose.yaw - 90) / 35))
  const opticalCenter = project(pose.outer)
  const receiverFace = (depth: number, u: number, v: number) => coordinates(project(pose.receiver + depth, u, v))
  const rearFace = receiverProfile.map(([u, v]) => receiverFace(77, u, v)).join(" ")

  return (
    <svg className="rover-drawing camera-drawing" viewBox="0 0 550 300" role="img" aria-labelledby={`${titleId} ${descId}`}>
      <title id={titleId}>GPU IoT vision camera schematic</title>
      <desc id={descId}>The two lenses, ribbed housing, GPU board, Wi-Fi mesh board, and receiver slide along their shared axis and rotate through four assembly views.</desc>
      {rear > 0 && (
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="550" height="300">
          <rect width="550" height="300" fill="white" />
          <g fill="black" opacity={rear}>
            <polygon points={rearFace} />
            {receiverProfile.slice(0, 4).map(([u, v], index) => {
              const [nextU, nextV] = receiverProfile[index + 1]
              return <polygon key={index} points={[receiverFace(0, u, v), receiverFace(77, u, v), receiverFace(77, nextU, nextV), receiverFace(0, nextU, nextV)].join(" ")} />
            })}
          </g>
        </mask>
      )}
      <path className="sketch-guide" d="M21 20h24m-24 0v24M529 20h-24m24 0v24M21 280h24m-24 0v-24M529 280h-24m24 0v-24" />
      <path className="sketch-guide" opacity={1 - front} d={`M${coordinates(project(pose.outer - 32))}L${coordinates(project(pose.receiver + 108))}`} />
      <path className="sketch-guide" opacity={front} d={`M${coordinates([opticalCenter[0] - 115, opticalCenter[1]])}h230M${coordinates([opticalCenter[0], opticalCenter[1] - 111])}v222`} />
      {partNames.map((part) => {
        const internal = part === "gpu" || part === "mesh" || part === "bolts"
        const layers = part === "receiver" && rear > 0
          ? [{ strokes: cameraParts.receiver, opacity: 1 - rear }, { strokes: rearReceiver, opacity: rear }]
          : [{ strokes: cameraParts[part], opacity: internal ? visibleLayers : 1 }]
        return (
          <g key={part} data-camera-part={part} mask={rear > 0 && part !== "receiver" ? `url(#${maskId})` : undefined}>
            {layers.map(({ strokes, opacity }, index) => {
              if (opacity === 0) return null
              const paths = { guide: "", fine: "", edge: "", signal: "", pin: "" }
              for (const { points, ink, closed } of strokes) {
                if (front > .98 && part !== "receiver" && points.every(([depth]) => depth > 6)) continue
                paths[ink] += "M" + points.map(([depth, u, v]) => coordinates(project(pose[part] + depth, u, v))).join("L") + (closed ? "Z" : "")
              }
              return (
                <g key={index} opacity={opacity}>
                  {inkNames.map((ink) => paths[ink] && <path className={`camera-${ink}`} key={ink} d={paths[ink]} />)}
                </g>
              )
            })}
          </g>
        )
      })}
      <g className="camera-callouts" opacity={showCallouts}>
        {callouts.map(({ label, part, point, offset, side }) => {
          const [depth, u, v] = point
          const [startX, startY] = project(pose[part] + depth, u, v).map((value) => Math.round(value * 10) / 10)
          const x = Math.min(side === "start" ? 452 : 518, Math.max(110, startX + offset[0]))
          const y = Math.min(279, Math.max(24, startY + offset[1]))
          const end = side === "end" ? x - 12 : x + 12
          return (
            <g key={part}>
              <path className="camera-fine" d={`M${startX} ${startY}L${x} ${y}H${end}`} />
              <circle cx={startX} cy={startY} r="2" />
              <text x={end} y={y - 4} textAnchor={side}>{label}</text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}
