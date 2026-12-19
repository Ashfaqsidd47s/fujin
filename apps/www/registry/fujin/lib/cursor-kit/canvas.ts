/*
 * Canvas plumbing shared by the canvas effects: colours from theme tokens,
 * how many particles a device can afford, and a governor that lowers that
 * number when frames run slow.
 */

export type RGB = readonly [number, number, number]

let probe: CanvasRenderingContext2D | null = null

/**
 * Any CSS colour, `var(--token)` included, as 0-255 RGB, resolved against
 * `element` so it follows the theme scope the effect sits in.
 */
export function resolveColor(element: HTMLElement, color: string): RGB {
  const previous = element.style.color
  element.style.color = color
  const computed = getComputedStyle(element).color
  element.style.color = previous
  probe ??= document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })
  if (!probe) return [128, 128, 128]
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = "#000"
  probe.fillStyle = computed
  probe.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data
  return [r, g, b]
}

export const rgba = ([r, g, b]: RGB, alpha: number) =>
  `rgba(${r},${g},${b},${alpha})`

/** Calls `onChange` when the page's theme may have changed. */
export function watchTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style", "data-theme"],
  })
  return () => observer.disconnect()
}

/**
 * 0.35-1: how much work this device can take, from its cores, memory and
 * pointer. Mid phones get about half the particles of a desktop.
 */
export function deviceQuality() {
  if (typeof navigator === "undefined") return 1
  const cores = navigator.hardwareConcurrency || 4
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  let quality = 1
  if (cores <= 4) quality *= 0.7
  if (memory <= 4) quality *= 0.75
  if (matchMedia("(pointer: coarse)").matches) quality *= 0.7
  return Math.max(0.35, quality)
}

/** A particle count for an area, scaled by density and quality, within bounds. */
export function particleBudget(
  width: number,
  height: number,
  perMegapixel: number,
  { density = 1, quality = 1, min = 24, max = 6000 } = {}
) {
  const count = ((width * height) / 1e6) * perMegapixel * density * quality
  return Math.round(Math.min(max, Math.max(min, count)))
}

/**
 * Watches frame times. When they stay over budget (about 45fps) for a
 * second, lowers quality by a quarter, down to 0.35, and calls `onChange`.
 * It never raises it again in a session: flapping looks worse than fewer
 * particles.
 */
export function createGovernor(onChange: (quality: number) => void, start = 1) {
  let quality = start
  let slow = 0
  let average = 1 / 60
  return {
    get quality() {
      return quality
    },
    sample(dt: number) {
      average += (dt - average) * 0.05
      slow = average > 1 / 45 ? slow + dt : 0
      if (slow > 1 && quality > 0.35) {
        quality = Math.max(0.35, quality * 0.75)
        slow = 0
        average = 1 / 60
        onChange(quality)
      }
    },
  }
}

/** A soft round sprite, drawn once, for glows and sparks. */
export function glowSprite(color: RGB, size = 64) {
  const sprite = document.createElement("canvas")
  sprite.width = sprite.height = size
  const ctx = sprite.getContext("2d")
  if (!ctx) return sprite
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, rgba(color, 1))
  gradient.addColorStop(0.25, rgba(color, 0.55))
  gradient.addColorStop(0.6, rgba(color, 0.12))
  gradient.addColorStop(1, rgba(color, 0))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  return sprite
}
