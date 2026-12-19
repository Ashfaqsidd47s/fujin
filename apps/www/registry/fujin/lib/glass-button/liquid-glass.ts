/*
 * Liquid glass refraction: a displacement map for a rounded box, used by an
 * SVG `feDisplacementMap` that `backdrop-filter: url(#…)` runs over what is
 * behind the element. Near the rim the backdrop is pulled in from further
 * inside, the way a thick glass edge bends light; the middle stays clear.
 *
 * Red carries the x shift and green the y shift (128 = none).
 */

const cache = new Map<string, string>()

/**
 * A data URL of the map for a `width` x `height` box with corner `radius`,
 * bending within `bezel` px of the edge.
 */
export function displacementMap(
  width: number,
  height: number,
  radius: number,
  bezel: number
): string {
  const w = Math.max(1, Math.round(width))
  const h = Math.max(1, Math.round(height))
  const r = Math.min(radius, w / 2, h / 2)
  const key = `${w}x${h}:${Math.round(r)}:${Math.round(bezel)}`
  const hit = cache.get(key)
  if (hit) return hit

  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) return ""
  const image = ctx.createImageData(w, h)
  const data = image.data
  const hx = w / 2 - r
  const hy = h / 2 - r

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Signed distance to the rounded box, and the outward normal.
      const px = x + 0.5 - w / 2
      const py = y + 0.5 - h / 2
      const qx = Math.abs(px) - hx
      const qy = Math.abs(py) - hy
      let nx = 0
      let ny = 0
      let depth: number
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1
        nx = (qx / l) * Math.sign(px)
        ny = (qy / l) * Math.sign(py)
        depth = r - l
      } else if (qx > qy) {
        nx = Math.sign(px)
        depth = r - qx
      } else {
        ny = Math.sign(py)
        depth = r - qy
      }
      // A rounded bezel: strongest right at the rim, gone by `bezel` in.
      const t = depth <= 0 ? 0 : Math.max(0, 1 - depth / bezel)
      const k = t * t
      const i = (y * w + x) * 4
      data[i] = 128 - nx * k * 127
      data[i + 1] = 128 - ny * k * 127
      data[i + 2] = 128
      data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  const url = canvas.toDataURL()
  if (cache.size > 64) cache.clear()
  cache.set(key, url)
  return url
}

/**
 * Whether `backdrop-filter` can run an SVG filter. Only Chromium does; Safari
 * and Firefox accept the syntax but draw nothing, so this checks the engine.
 */
export function supportsLiquidGlass() {
  if (typeof window === "undefined" || typeof CSS === "undefined") return false
  const ua = navigator.userAgent
  const chromium = /Chrome\/|Chromium\/|Edg\//.test(ua) && !/Firefox\//.test(ua)
  return chromium && CSS.supports("backdrop-filter", "url(#a)")
}
