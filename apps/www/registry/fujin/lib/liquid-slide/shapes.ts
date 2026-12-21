/** Room around the track for its swell, px. */
const ROOM = 8

/**
 * The track as a clip path: a pill from `left` to `right`, pushed out around
 * `at` like a membrane. `push` is how far, in px. The clipped box is ROOM
 * larger than the track on every side.
 */
export function trackPath(left: number, right: number, height: number, at: number, push: number) {
  const r = height / 2
  const reach = r * 1.35
  const points: string[] = []
  /** The outline around `x` on the middle line, in direction `nx`, `ny`. */
  const add = (x: number, nx: number, ny: number) => {
    const out = r + push * Math.exp(-(((x + nx * r - at) / reach) ** 2))
    points.push(`${(ROOM + x + nx * out).toFixed(2)} ${(ROOM + r + ny * out).toFixed(2)}`)
  }
  const from = left + r
  const to = Math.max(from, right - r)
  const steps = Math.max(1, Math.ceil((to - from) / 6))
  const line = (i: number) => from + ((to - from) * i) / steps
  const ARC = 24
  const turn = (i: number) => (Math.PI * i) / ARC

  for (let i = 0; i <= steps; i++) add(line(i), 0, -1)
  for (let i = 1; i < ARC; i++) add(to, Math.sin(turn(i)), -Math.cos(turn(i)))
  for (let i = steps; i >= 0; i--) add(line(i), 0, 1)
  for (let i = 1; i < ARC; i++) add(from, -Math.sin(turn(i)), Math.cos(turn(i)))
  return `path("M${points.join("L")}Z")`
}

const SEE_THROUGH = /^(transparent|rgba\(0, 0, 0, 0\))$|\/ 0\)$/
/* How far out the rim looks, px, and how strongly what is there shows, %. */
const LOOK = [
  [6, 100],
  [14, 85],
  [24, 60],
  [38, 32],
] as const
const RAYS = 16

/** The background colour at a point, unless it is what `root` itself lies on. */
function colorAt(root: Element, x: number, y: number) {
  let node = document.elementsFromPoint(x, y).find((el) => !root.contains(el)) ?? null
  for (; node && !node.contains(root); node = node.parentElement) {
    const color = getComputedStyle(node).backgroundColor
    if (!SEE_THROUGH.test(color)) return color
  }
  return null
}

/** What stands around a disc, as a ring of colour for its rim. */
export function mirrorAround(root: Element, x: number, y: number, radius: number) {
  const stops = Array.from({ length: RAYS }, (_, i) => {
    const turn = (i / RAYS) * 2 * Math.PI
    for (const [far, share] of LOOK) {
      const from = radius + far
      const color = colorAt(root, x + Math.sin(turn) * from, y - Math.cos(turn) * from)
      if (color) return `color-mix(in oklab, ${color} ${share}%, transparent)`
    }
    return "transparent"
  })
  return `conic-gradient(${[...stops, stops[0]].join(",")})`
}
