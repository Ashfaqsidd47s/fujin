/*
 * Burning paper. Whatever `draw` paints (full resolution) burns away; a noisy
 * "burn time" field decides when each point goes.
 * Every frame a low-resolution pass works out, per point, whether it is still
 * paper, scorched, charred, glowing or gone. That pass masks the sheet and is
 * painted over it as the burning edge; a blurred copy is the glow. Embers,
 * sparks and smoke rise from the flame front on a canvas over the viewport.
 *
 * The fire palette is fixed, like real fire; what burns is drawn by the
 * caller, in the theme's colours.
 */

type RGB = readonly [number, number, number]

const FIRE = {
  white: [255, 244, 214],
  yellow: [255, 198, 92],
  orange: [255, 116, 26],
  red: [168, 38, 10],
  char: [24, 14, 10],
  scorch: [92, 54, 28],
} satisfies Record<string, RGB>

/* Bands, in units of the burn field (0 = first to go, ~1 = last). */
const EDGE = 0.01 // embers left on the edge of the hole
const HOT = 0.02 // glowing rim
const CHAR = 0.04 // charred band
const SCORCH = 0.085 // brown scorch fading into the paper
const SCALE = 0.5 // resolution of the burn pass, per CSS px

/* ---------------------------------------------------------------- noise -- */

function hash(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 982451653) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967295
}

function valueNoise(x: number, y: number, seed: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const a = hash(xi, yi, seed)
  const b = hash(xi + 1, yi, seed)
  const c = hash(xi, yi + 1, seed)
  const d = hash(xi + 1, yi + 1, seed)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function fbm(x: number, y: number, seed: number, octaves = 4) {
  let sum = 0
  let amp = 0.5
  let freq = 1
  let norm = 0
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise(x * freq, y * freq, seed + o * 31)
    norm += amp
    freq *= 2.03
    amp *= 0.5
  }
  return sum / norm
}

const between = (min: number, max: number) => min + Math.random() * (max - min)
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

/*
 * Progress of the fire over time. The first 20% is the paper scorching and
 * catching (slow, speeding up). After that the front eases out: the burned
 * area grows with the square of the radius, so a slowing radius reads as an
 * even burn instead of a rush.
 */
const CATCH = 0.2
const CAUGHT = 0.12
const ease = (t: number) =>
  t < CATCH
    ? CAUGHT * (t / CATCH) ** 2
    : CAUGHT + (1 - CAUGHT) * (1 - (1 - (t - CATCH) / (1 - CATCH)) ** 1.7)
const unease = (e: number) => {
  let lo = 0
  let hi = 1
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (ease(mid) < e) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/* ------------------------------------------------------------ particles -- */

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  size: number
  phase: number
  smoke: boolean
}

function sprite(stops: [number, string][]) {
  const c = document.createElement("canvas")
  c.width = c.height = 64
  const ctx = c.getContext("2d")
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    for (const [at, color] of stops) g.addColorStop(at, color)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
  }
  return c
}

/* ----------------------------------------------------------------- burn -- */

export interface Burn {
  finished: Promise<void>
  cancel(): void
  /** Ms from the start until the point (CSS px, relative to the host) is uncovered. */
  revealAt(x: number, y: number): number
}

export interface BurnOptions {
  /** The element that burns; its untransformed size is the sheet. */
  host: HTMLElement
  /** Covers `host`. Hidden until the burn starts, and again once it is done. */
  paper: HTMLCanvasElement
  /** Paints what burns, in CSS px (the context is already scaled). */
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void
  /** Where fires start (fractions of the size) and when they catch (0-1). */
  fires?: { x: number; y: number; at: number }[]
  /** Called the frame the burn starts, e.g. to hide the real element. */
  onStart?: () => void
  /** Called once nothing is left to draw (the last ember is gone), or on cancel. */
  onEnd?: () => void
  /** Called the frame the burn is over, before the paper is hidden. */
  onFinish?: () => void
  /**
   * Run it backwards: the hole closes up, the char and scorch fade, and the
   * sheet is whole again. Starts fully burnt; the paper shows from the first frame.
   */
  reverse?: boolean
  glow?: HTMLCanvasElement | null
  embers?: HTMLCanvasElement | null
  /** Ms before the paper starts to scorch. */
  delay: number
  /** Ms from first scorch to the last scrap. */
  duration: number
}

export function startBurn({
  host,
  paper,
  draw,
  fires: ignite,
  onStart,
  onEnd,
  onFinish,
  reverse = false,
  glow,
  embers,
  delay,
  duration,
}: BurnOptions): Burn {
  const w = host.offsetWidth
  const h = host.offsetHeight
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const ctx = paper.getContext("2d")
  paper.style.visibility = "hidden"
  if (glow) glow.style.visibility = "hidden"

  // The sheet, at full resolution.
  paper.width = Math.round(w * dpr)
  paper.height = Math.round(h * dpr)
  const art = document.createElement("canvas")
  art.width = paper.width
  art.height = paper.height
  const artCtx = art.getContext("2d")
  if (!ctx || !artCtx) {
    onEnd?.()
    return { finished: Promise.resolve(), cancel() {}, revealAt: () => delay }
  }
  artCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  draw(artCtx, w, h)
  ctx.drawImage(art, 0, 0)

  // The burn field: when each point goes. By default one fire in the middle
  // and two that catch later; all pushed around by noise for a ragged edge.
  const lw = Math.max(8, Math.ceil(w * SCALE))
  const lh = Math.max(8, Math.ceil(h * SCALE))
  const field = new Float32Array(lw * lh)
  const reach = Math.hypot(lw, lh) * 0.5
  const fires = (
    ignite ?? [
      { x: between(0.44, 0.56), y: between(0.46, 0.58), at: 0 },
      { x: between(0.08, 0.3), y: between(0.15, 0.85), at: between(0.28, 0.42) },
      { x: between(0.7, 0.92), y: between(0.15, 0.85), at: between(0.34, 0.5) },
    ]
  ).map((fire) => ({ x: fire.x * lw, y: fire.y * lh, at: fire.at }))
  // Small sheets have few points on the flame front; spawn more per point.
  const spawnRate = 0.0035 * Math.min(14, Math.max(1, 90_000 / (lw * lh)))
  let started = false
  const seed = Math.floor(Math.random() * 1000)
  const burnAt = (x: number, y: number) => {
    let b = Infinity
    for (const fire of fires) {
      b = Math.min(b, Math.hypot(x - fire.x, y - fire.y) / reach + fire.at)
    }
    const nx = (x / lh) * 3.2
    const ny = (y / lh) * 3.2
    return (
      b +
      (fbm(nx, ny, seed) - 0.5) * 0.42 +
      (fbm(nx * 4, ny * 4, seed + 7, 2) - 0.5) * 0.08
    )
  }

  // Its range, from a coarse sample now; the full field is filled in a few
  // rows per frame while the paper flies in, so the click stays instant.
  let low = Infinity
  let high = -Infinity
  for (let j = 0; j <= 36; j++) {
    for (let i = 0; i <= 48; i++) {
      const b = burnAt((i / 48) * (lw - 1), (j / 36) * (lh - 1))
      if (b < low) low = b
      if (b > high) high = b
    }
  }
  for (const fire of fires) low = Math.min(low, burnAt(fire.x, fire.y))
  let filled = 0
  const fill = (budget: number) => {
    const until = performance.now() + budget
    while (filled < lh && performance.now() < until) {
      for (let x = 0, row = filled * lw; x < lw; x++) {
        field[row + x] = burnAt(x, filled)
      }
      filled++
    }
  }
  const from = low - (HOT + CHAR + SCORCH) // starts as a scorch mark
  const to = high + 0.04 + HOT + CHAR + SCORCH + EDGE * 2

  const revealAt = (x: number, y: number) =>
    delay +
    unease(
      Math.min(1, Math.max(0, (burnAt(x * SCALE, y * SCALE) - from) / (to - from)))
    ) *
      duration

  // Low-resolution buffers for the mask and the burning edge.
  const make = () => {
    const c = document.createElement("canvas")
    c.width = lw
    c.height = lh
    return c
  }
  const maskCanvas = make()
  const fireCanvas = make()
  const maskCtx = maskCanvas.getContext("2d")
  const fireCtx = fireCanvas.getContext("2d")
  const mask = new ImageData(lw, lh)
  const fire = new ImageData(lw, lh)
  if (glow) {
    glow.width = lw
    glow.height = lh
  }
  const glowCtx = glow?.getContext("2d") ?? null

  // Embers over the whole viewport.
  const emberCtx = embers?.getContext("2d") ?? null
  if (embers) {
    embers.width = Math.round(window.innerWidth * dpr)
    embers.height = Math.round(window.innerHeight * dpr)
  }
  const sprites = {
    hot: sprite([
      [0, "rgba(255,250,220,1)"],
      [0.25, "rgba(255,200,90,0.9)"],
      [1, "rgba(255,110,20,0)"],
    ]),
    warm: sprite([
      [0, "rgba(255,190,90,1)"],
      [0.3, "rgba(255,110,25,0.75)"],
      [1, "rgba(200,40,10,0)"],
    ]),
    dim: sprite([
      [0, "rgba(220,70,20,0.9)"],
      [1, "rgba(120,20,5,0)"],
    ]),
    smoke: sprite([
      [0, "rgba(150,140,130,0.5)"],
      [1, "rgba(150,140,130,0)"],
    ]),
    flare: sprite([
      [0, "rgba(255,140,40,0.55)"],
      [0.4, "rgba(255,90,20,0.18)"],
      [1, "rgba(255,60,10,0)"],
    ]),
  }
  const particles: Particle[] = []
  const spawn: number[] = []
  let popped = false

  const start = performance.now()
  let frame = 0
  let last = start
  let ended = 0
  let resolve = () => {}
  const finished = new Promise<void>((r) => (resolve = r))

  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const tau = Math.min(1, Math.max(0, (now - start - delay) / duration))
    const t = from + (to - from) * ease(reverse ? 1 - tau : tau)
    const burning = now - start >= delay && tau < 1
    if (filled < lh) fill(burning ? Infinity : 6)
    if (burning && !started) {
      started = true
      paper.style.visibility = "visible"
      if (glow) glow.style.visibility = "visible"
      onStart?.()
    }
    const box = host.getBoundingClientRect()
    const unit = box.width / w // the host may still be scaling in

    if (burning) {
      const m = mask.data
      const f = fire.data
      const flick = now * 0.018
      spawn.length = 0
      for (let i = 0, n = lw * lh; i < n; i++) {
        const d = (field[i] ?? 0) - t
        const p = i * 4
        if (d <= -EDGE) {
          m[p + 3] = 0
          f[p + 3] = 0
          continue
        }
        m[p + 3] = Math.min(255, Math.max(0, ((d + 0.004) / 0.008) * 255))
        let c: RGB
        let a: number
        if (d < 0) {
          // Embers clinging to the edge of the hole.
          const k = 1 + d / EDGE
          c = mix(FIRE.red, FIRE.orange, k)
          a = k * k * 235 * (0.75 + 0.25 * Math.sin(i * 0.9 + flick))
        } else if (d < HOT) {
          const u = d / HOT
          c = u < 0.4 ? mix(FIRE.white, FIRE.yellow, u / 0.4) : mix(FIRE.yellow, FIRE.orange, (u - 0.4) / 0.6)
          a = 255 * (0.85 + 0.15 * Math.sin(i * 0.37 + flick * 1.3))
          if (d < HOT * 0.5 && Math.random() < spawnRate) spawn.push(i)
        } else if (d < HOT + CHAR) {
          const u = (d - HOT) / CHAR
          c = u < 0.35 ? mix(FIRE.orange, FIRE.red, u / 0.35) : mix(FIRE.red, FIRE.char, (u - 0.35) / 0.65)
          a = 255
        } else if (d < HOT + CHAR + SCORCH) {
          const u = (d - HOT - CHAR) / SCORCH
          c = mix(FIRE.char, FIRE.scorch, u)
          a = 255 * (1 - u) ** 1.6 * 0.92
        } else {
          f[p + 3] = 0
          continue
        }
        f[p] = c[0]
        f[p + 1] = c[1]
        f[p + 2] = c[2]
        f[p + 3] = a
      }

      maskCtx?.putImageData(mask, 0, 0)
      fireCtx?.putImageData(fire, 0, 0)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = "source-over"
      ctx.clearRect(0, 0, paper.width, paper.height)
      ctx.drawImage(art, 0, 0)
      ctx.globalCompositeOperation = "destination-in"
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(maskCanvas, 0, 0, paper.width, paper.height)
      ctx.globalCompositeOperation = "source-over"
      ctx.drawImage(fireCanvas, 0, 0, paper.width, paper.height)
      glowCtx?.putImageData(fire, 0, 0)

      // Embers (and now and then smoke) leave the flame front.
      for (const i of emberCtx ? spawn.slice(0, 12) : []) {
        const x = box.left + ((i % lw) / SCALE) * unit
        const y = box.top + (Math.floor(i / lw) / SCALE) * unit
        const smoke = Math.random() < 0.12
        particles.push({
          x,
          y,
          vx: between(-24, 24),
          vy: smoke ? between(-50, -25) : between(-150, -55),
          age: 0,
          life: smoke ? between(1.6, 2.6) : between(0.6, 1.6),
          size: smoke ? between(16, 26) : between(1.2, 3.2),
          phase: Math.random() * 6.28,
          smoke,
        })
      }
      // The moment it breaks through: a puff of sparks.
      if (!popped && !reverse && emberCtx && t > low) {
        popped = true
        const first = fires[0]
        if (first) {
          const x = box.left + (first.x / SCALE) * unit
          const y = box.top + (first.y / SCALE) * unit
          for (let k = 0; k < 28; k++) {
            const angle = Math.random() * Math.PI * 2
            const speed = between(80, 260)
            particles.push({
              x,
              y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 60,
              age: 0,
              life: between(0.5, 1.1),
              size: between(1, 2.4),
              phase: Math.random() * 6.28,
              smoke: false,
            })
          }
        }
      }
      if (particles.length > 420) particles.splice(0, particles.length - 420)
    } else if (tau >= 1 && !ended) {
      ended = now
      onFinish?.()
      paper.style.visibility = "hidden"
      if (glow) glow.style.visibility = "hidden"
      // The calendar is ready now; the last embers drift on by themselves.
      resolve()
    }

    if (emberCtx && embers) {
      emberCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      emberCtx.clearRect(0, 0, embers.width, embers.height)
      // A warm light on everything while the fire is big.
      const heat = burning ? Math.sin(Math.min(1, tau / 0.85) * Math.PI) : 0
      if (heat > 0.01) {
        const r = Math.max(box.width, box.height, 260) * 0.9
        emberCtx.globalCompositeOperation = "lighter"
        emberCtx.globalAlpha = heat * 0.4
        emberCtx.drawImage(
          sprites.flare,
          box.left + box.width / 2 - r,
          box.top + box.height / 2 - r,
          r * 2,
          r * 2
        )
      }
      for (let k = particles.length - 1; k >= 0; k--) {
        const p = particles[k]
        if (!p) continue
        p.age += dt
        if (p.age >= p.life) {
          particles.splice(k, 1)
          continue
        }
        p.vy -= (p.smoke ? 8 : 34) * dt
        p.vx += Math.sin(p.age * 5 + p.phase) * (p.smoke ? 12 : 60) * dt
        p.vx *= 1 - 0.6 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        const left = 1 - p.age / p.life
        if (p.smoke) {
          const s = p.size * (1 + p.age * 1.6)
          emberCtx.globalCompositeOperation = "source-over"
          emberCtx.globalAlpha = 0.16 * left * Math.min(1, p.age * 4)
          emberCtx.drawImage(sprites.smoke, p.x - s, p.y - s, s * 2, s * 2)
        } else {
          const s = p.size * (2.4 + left)
          const flicker = 0.7 + 0.3 * Math.sin(p.age * 30 + p.phase)
          emberCtx.globalCompositeOperation = "lighter"
          emberCtx.globalAlpha = Math.min(1, left * 1.4) * flicker
          emberCtx.drawImage(
            left > 0.6 ? sprites.hot : left > 0.3 ? sprites.warm : sprites.dim,
            p.x - s,
            p.y - s,
            s * 2,
            s * 2
          )
        }
      }
      emberCtx.globalAlpha = 1
      emberCtx.globalCompositeOperation = "source-over"
    }

    if (ended && (particles.length === 0 || now - ended > 2600)) {
      emberCtx?.clearRect(0, 0, embers?.width ?? 0, embers?.height ?? 0)
      onEnd?.()
      return
    }
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)

  return {
    finished,
    revealAt,
    cancel() {
      cancelAnimationFrame(frame)
      emberCtx?.clearRect(0, 0, embers?.width ?? 0, embers?.height ?? 0)
      onEnd?.()
    },
  }
}
