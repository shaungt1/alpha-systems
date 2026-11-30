type Point = readonly [depth: number, across: number, vertical: number]
type Ink = "edge" | "fine" | "signal" | "pin" | "guide"
type Stroke = { points: readonly Point[]; ink: Ink; closed: boolean }

const turn = 2 * Math.PI
const flangeAngles = [0.5, 2.6, 4.7]
const connectorPins = [-12, -4, 4, 12]

class Drawing {
  strokes: Stroke[] = []

  path(points: readonly Point[], ink: Ink = "edge", closed = false) {
    this.strokes.push({ points, ink, closed })
  }

  line(a: Point, b: Point, ink?: Ink) {
    this.path([a, b], ink)
  }

  ring(depth: number, radius: number, ink: Ink = "edge", across = 0, vertical = 0, start = 0, end = turn) {
    this.path(Array.from({ length: 41 }, (_, index): Point => {
      const angle = start + (end - start) * index / 40
      return [depth, across + radius * Math.cos(angle), vertical + radius * Math.sin(angle)]
    }), ink)
  }

  box(depth: number, u: number, v: number, width: number, height: number, ink: Ink = "fine") {
    this.path([[depth, u, v], [depth, u + width, v], [depth, u + width, v + height], [depth, u, v + height]], ink, true)
  }

  screw(depth: number, u: number, v: number, radius = 3.6) {
    this.ring(depth, radius, "edge", u, v)
    const slot = radius / 2
    this.line([depth, u - slot, v], [depth, u + slot, v], "fine")
    this.line([depth, u, v - slot], [depth, u, v + slot], "fine")
  }
}

function lens(convex: boolean) {
  const drawing = new Drawing()
  drawing.ring(0, 47, "signal")
  drawing.ring(convex ? -3 : 5, convex ? 42 : 39, "fine", 0, 0, -1.2, 1.6)
  return drawing.strokes
}

function barrel() {
  const drawing = new Drawing()
  drawing.ring(-5, 55)
  drawing.ring(-5, 49, "signal")
  for (const [depth, radius] of [[15, 55], [15, 38], [24, 38], [24, 35]]) {
    drawing.ring(depth, radius, "fine", 0, 0, -3 * Math.PI / 4, Math.PI / 4)
  }
  for (const direction of [-1, 1]) {
    const flange = direction * 55 * Math.SQRT1_2
    const tail = direction * 38 * Math.SQRT1_2
    drawing.line([-5, flange, flange], [15, flange, flange])
    drawing.line([15, flange, flange], [15, tail, tail])
    drawing.line([15, tail, tail], [24, tail, tail])
  }
  return drawing.strokes
}

function housing() {
  const drawing = new Drawing()
  const start = -3 * Math.PI / 4
  const end = Math.PI / 4
  const polar = (d: number, radius: number, angle: number): Point => [d, radius * Math.cos(angle), radius * Math.sin(angle)]
  drawing.ring(0, 56)
  drawing.ring(0, 47, "fine")
  drawing.ring(0, 39, "signal")
  for (const [d, radius] of [[7, 56], [10, 51], [83, 51], [83, 56], [90, 56]]) {
    drawing.ring(d, radius, "edge", 0, 0, start, end)
  }
  drawing.ring(90, 56, "guide", 0, 0, end, start + turn)
  for (const angle of [start, end]) {
    drawing.path([polar(0, 56, angle), polar(7, 56, angle), polar(10, 51, angle), polar(83, 51, angle), polar(83, 56, angle), polar(90, 56, angle)])
  }
  for (const angle of [start + .22, -.88, end - .22]) {
    const next = angle + .1
    drawing.path([polar(7, 55, angle), polar(83, 55, angle), polar(83, 55, next), polar(7, 55, next)], "edge", true)
  }
  for (let index = 0; index < 8; index++) {
    const [, u, v] = polar(0, 51, turn * (index + .5) / 8)
    drawing.screw(0, u, v, 3.1)
  }
  for (const angle of flangeAngles) {
    const [, u, v] = polar(90, 49, angle)
    drawing.ring(90, 3.2, "fine", u, v)
  }
  return drawing.strokes
}

function board(mesh: boolean) {
  const drawing = new Drawing()
  drawing.ring(0, 39)
  drawing.ring(3, 39, "fine", 0, 0, -0.5, 1.9)
  for (const [u, v] of [[-26, -23], [26, -23], [-26, 23], [26, 23]]) drawing.ring(0, 2.2, "fine", u, v)
  const [left, top, width, height] = mesh ? [-25, -13, 42, 18] : [-21, -17, 36, 28]
  drawing.box(0, left, top, width, height, "signal")
  for (let index = 1; index < 6; index++) {
    const u = left + width * index / 6
    drawing.line([0, u, top - 3], [0, u, top], "fine")
    drawing.line([0, u, top + height], [0, u, top + height + 3], "fine")
  }
  drawing.box(0, -27, 15, 19, 7)
  drawing.box(0, 3, 15, 17, 7)
  drawing.box(0, 18, 5, 6, 5)
  drawing.path([[0, -27, 6], [0, -18, 12], [0, -18, 23]], "fine")
  drawing.path([[0, 18, -18], [0, 23, -21], [0, 29, -21]], "fine")
  drawing.ring(0, 3, "fine", -15, -25)
  drawing.box(mesh ? -9 : 3, 22, -17, 10, 34, "signal")
  for (const v of connectorPins) {
    if (mesh) drawing.ring(-9, 1.9, "signal", 27, v)
    else drawing.line([3, 27, v], [17, 27, v], "pin")
  }
  return drawing.strokes
}

export const receiverProfile = [[-52, -64], [52, -64], [65, -51], [65, 51], [52, 64], [-52, 64], [-65, 51], [-65, -51]] as const

function receiver(rear = false) {
  const drawing = new Drawing()
  const face = rear ? 77 : 0
  drawing.path(receiverProfile.map(([u, v]) => [face, u, v]), "edge", true)
  drawing.path(receiverProfile.map(([u, v]) => [face, u * .90, v * .90]), "fine", true)
  const rim = receiverProfile.slice(0, 5)
  drawing.path(rim.map(([u, v]) => [77 - face, u, v]))
  drawing.path(rim.map(([u, v]) => [rear ? 5 : 72, u, v]), "fine")
  for (const [u, v] of rim) drawing.line([0, u, v], [77, u, v])
  for (const [u, v] of [[-51, -50], [51, -50], [-51, 50], [51, 50]]) drawing.screw(face, u, v)
  if (rear) {
    drawing.box(face, -36, -17, 72, 34, "fine")
    for (const v of [-7, 0, 7]) drawing.line([face, -23, v], [face, 23, v], "fine")
  } else {
    drawing.ring(0, 47)
    drawing.ring(0, 43, "fine")
    for (const angle of flangeAngles) drawing.ring(0, 3.2, "fine", 49 * Math.cos(angle), 49 * Math.sin(angle))
  }
  for (const u of [-35, -18, 0, 18, 35]) drawing.line([8, u, -64], [68, u, -64], "fine")
  drawing.path([[6,65,-45],[70,65,-45],[70,65,45],[6,65,45]], "fine", true)
  for (const [d, v, width, height, rows, cols] of [[20,-32,39,17,2,6],[20,-7,24,11,1,4]]) {
    drawing.path([[d,69,v],[d+width,69,v],[d+width,69,v+height],[d,69,v+height]], "signal", true)
    for (const [x, y] of [[d,v],[d+width,v],[d+width,v+height]]) drawing.line([x,65,y], [x,69,y], "fine")
    for (let row = 1; row <= rows; row++) {
      for (let col = 1; col <= cols; col++) {
        const x = d + width * col / (cols + 1)
        const y = v + height * row / (rows + 1)
        drawing.line([x - .7, 69, y], [x + .7, 69, y], "pin")
      }
    }
  }
  for (const [u, radius] of [[65, 10.5], [69, 10.5], [69, 7]]) {
    drawing.path(Array.from({ length: 32 }, (_, index) => {
      const a = turn * index / 32
      return [32 + radius * Math.cos(a), u, 26 + radius * Math.sin(a)]
    }), "signal", true)
  }
  const foot = rear
    ? [[-5,79],[82,79],[89,72],[89,-64],[83,-71]]
    : [[-10,-65],[-10,74],[-5,79],[82,79],[89,72],[89,65]]
  drawing.path(foot.map(([d, u]) => [d, u, 66]))
  drawing.path(foot.map(([d, u]) => [d, u, 72]))
  for (const [d, u] of foot) drawing.line([d, u, 66], [d, u, 72], "fine")
  for (const [d, u] of [[rear ? 79 : -3,-59],[-3,69],[79,69]]) {
    drawing.path(Array.from({ length: 28 }, (_, index) => {
      const a = turn * index / 28
      return [d + 4.2 * Math.cos(a), u + 4.2 * Math.sin(a), 66]
    }), "fine", true)
  }
  return drawing.strokes
}

function bolts() {
  const drawing = new Drawing()
  for (const angle of flangeAngles) {
    const u = 49 * Math.cos(angle)
    const v = 49 * Math.sin(angle)
    drawing.path(Array.from({ length: 6 }, (_, index) => {
      const a = turn * index / 6
      return [0, u + 5 * Math.cos(a), v + 5 * Math.sin(a)]
    }), "edge", true)
    for (const side of [-2.4, 2.4]) drawing.line([0, u + side, v], [18, u + side, v], "fine")
  }
  return drawing.strokes
}

export const cameraParts = {
  receiver: receiver(), bolts: bolts(), mesh: board(true), gpu: board(false),
  housing: housing(), barrel: barrel(), inner: lens(false), outer: lens(true),
}

export const rearReceiver = receiver(true)
