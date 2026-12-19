/*
 * Paints a door's leaf onto a canvas, copied from its live DOM: boxes from
 * layout offsets (so transforms don't matter), colours and fonts from computed
 * styles. Opening a door swaps the leaf for this copy and sets it alight.
 *
 * Parts are found by data-slot inside the leaf: -door-face (its background),
 * -door-number, -door-dot, -door-title, -door-meta and -door-arrow.
 */

type Box = { x: number; y: number; w: number; h: number }

function boxWithin(el: HTMLElement | SVGElement, root: HTMLElement): Box {
  if (!(el instanceof HTMLElement)) {
    const r = el.getBoundingClientRect()
    const base = root.getBoundingClientRect()
    // SVGs have no offsets; undo the leaf's scale (it may be pressed).
    const k = root.offsetWidth / (base.width || 1)
    return {
      x: (r.left - base.left) * k,
      y: (r.top - base.top) * k,
      w: r.width * k,
      h: r.height * k,
    }
  }
  let x = 0
  let y = 0
  let node: HTMLElement | null = el
  while (node && node !== root) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

const parts = (root: HTMLElement, slot: string) =>
  Array.from(
    root.querySelectorAll<HTMLElement>(`[data-slot="advent-calendar-door-${slot}"]`)
  )

const COLOR = /(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^()]*\)/g

/** The face's fill: its vertical gradient's first and last stops, or its colour. */
function fill(
  ctx: CanvasRenderingContext2D,
  style: CSSStyleDeclaration,
  box: Box
): string | CanvasGradient {
  const stops = style.backgroundImage.match(COLOR)
  const first = stops?.[0]
  const last = stops?.[stops.length - 1]
  if (!first || !last) return style.backgroundColor
  const toLeft = style.backgroundImage.includes("to left")
  const gradient = toLeft
    ? ctx.createLinearGradient(box.x + box.w, 0, box.x, 0)
    : ctx.createLinearGradient(0, box.y, 0, box.y + box.h)
  gradient.addColorStop(0, first)
  gradient.addColorStop(1, last)
  return gradient
}

function text(ctx: CanvasRenderingContext2D, el: HTMLElement, root: HTMLElement) {
  const style = getComputedStyle(el)
  if (style.display === "none" || style.visibility === "hidden") return
  const box = boxWithin(el, root)
  // Not \`style.font\`: with \`tabular-nums\` and the like it holds parts canvas
  // can't parse, and the font silently stays at 10px.
  ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  ctx.fontVariantCaps = "normal"
  ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing
  ctx.fillStyle = style.color
  ctx.textBaseline = "middle"
  ctx.textAlign = "left"
  let value = (el.textContent ?? "").trim()
  // Truncate like `text-overflow: ellipsis`.
  if (ctx.measureText(value).width > box.w + 1) {
    while (value.length > 1 && ctx.measureText(`${value}…`).width > box.w) {
      value = value.slice(0, -1)
    }
    value = `${value.trimEnd()}…`
  }
  ctx.fillText(value, box.x, box.y + box.h / 2)
}

export function drawDoor(ctx: CanvasRenderingContext2D, leaf: HTMLElement) {
  const w = leaf.offsetWidth
  const h = leaf.offsetHeight
  const leafStyle = getComputedStyle(leaf)
  const radius = parseFloat(leafStyle.borderTopLeftRadius) || 8
  const [face] = parts(leaf, "face")
  const border =
    leafStyle.getPropertyValue("--border").trim() || "rgba(255,255,255,0.1)"

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(0, 0, w, h, radius)
  ctx.clip()
  // A dark underlay, so translucent faces read as they do on the page.
  ctx.fillStyle = leafStyle.getPropertyValue("--background").trim() || "#000"
  ctx.fillRect(0, 0, w, h)
  if (face) {
    const box = { x: 0, y: 0, w, h }
    ctx.fillStyle = fill(ctx, getComputedStyle(face), box)
    ctx.fillRect(0, 0, w, h)
  }
  // The inset highlight along the top edge.
  ctx.fillStyle = border
  ctx.fillRect(0, 0, w, 1)

  for (const dot of parts(leaf, "dot")) {
    const box = boxWithin(dot, leaf)
    ctx.fillStyle = getComputedStyle(dot).backgroundColor
    ctx.beginPath()
    ctx.arc(box.x + box.w / 2, box.y + box.h / 2, box.w / 2, 0, Math.PI * 2)
    ctx.fill()
  }
  for (const label of [
    ...parts(leaf, "number"),
    ...parts(leaf, "title"),
    ...parts(leaf, "meta"),
  ]) {
    text(ctx, label, leaf)
  }
  // The arrow, when it shows (today's door, or under the pointer).
  for (const arrow of leaf.querySelectorAll<SVGElement>(
    "[data-slot=advent-calendar-door-arrow]"
  )) {
    const style = getComputedStyle(arrow)
    if (Number(style.opacity) < 0.5) continue
    const box = boxWithin(arrow, leaf)
    const k = box.w / 24
    ctx.strokeStyle = style.color
    ctx.lineWidth = 2 * k
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.beginPath()
    ctx.moveTo(box.x + 7 * k, box.y + 17 * k)
    ctx.lineTo(box.x + 17 * k, box.y + 7 * k)
    ctx.moveTo(box.x + 7 * k, box.y + 7 * k)
    ctx.lineTo(box.x + 17 * k, box.y + 7 * k)
    ctx.lineTo(box.x + 17 * k, box.y + 17 * k)
    ctx.stroke()
  }
  ctx.restore()
}
