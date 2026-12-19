/**
 * The motion engine behind `receipt-card`: the receipt is a window blind and
 * a bead chain hangs from the end of its roller. Pull the chain and let go,
 * and the receipt rolls up to show what is behind it. Pull again and it comes
 * down.
 *
 * The chain is simulated bead by bead (Verlet integration): each bead has
 * weight, hangs from the next and rubs against it, with the heavy pull on the
 * end. It goes slack when the pull is raised, flies on when thrown, jumps when
 * the roller winds it in, and moves aside for the mouse. The loop only runs
 * while something moves.
 *
 * No classNames and no React: it writes SVG path data, a transform on the
 * pull, and `--lift` (0 down, 1 up) on the box. The markup decides the look.
 */

/** The chain at rest, how far it can be pulled, and how far is enough to roll. */
export const CHAIN_LENGTH = 206
const MOST = 96
const ENOUGH = 44
/** Past its end the roller gives only this much more. */
const GIVE = 24
/** From one bead to the next, and from the top of the pull to its heavy end. */
const GAP = 10
const PULL = 46
/** px/s²: the chain swings there and back in about 1.25 seconds. */
const GRAVITY = 5200
/** The roller winds the chain in no faster than this; nothing flies faster than that. */
const WIND = 620
const FASTEST = 2400
/** A tap pulls the chain for this long. */
const TUG_MS = 190

/** Points 0 and 1 are the two ends of the pull, the heavy one first; the beads follow, up to the roller. */
const POINTS = 2 + Math.ceil((CHAIN_LENGTH + MOST + GIVE) / GAP)
/** How easily each point is moved by the others: the pull is heavy, a bead is light. */
const weight = (i: number) => (i === 0 ? 0.06 : i === 1 ? 0.3 : 1)

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value))

/** A bead is a zero-length line with round caps. */
const dot = (x: number, y: number) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`

/** Path data for the chain hanging straight down and still. */
export const CHAIN_REST_STRING = `M0 ${CHAIN_LENGTH}L0 0`
export const CHAIN_REST_BEADS = Array.from(
  { length: Math.floor(CHAIN_LENGTH / GAP) },
  (_, i) => dot(0, CHAIN_LENGTH - (i + 1) * GAP)
).join("")
/** Where the pull sits before the engine starts (and with reduced motion). */
export const CHAIN_REST_PULL = `translate(0px, ${CHAIN_LENGTH}px)`

export type BeadChainParts = {
  /** Gets `--lift` and `data-live`. Pointer moves over it brush the chain. */
  box: HTMLElement
  /** A `<g>` with three paths: the string, the bead outlines, the bead fills. */
  beads: SVGGElement
  /** Turned as the chain runs over it. Its origin is the roller. */
  wheel: SVGGElement
  /** The handle on the end. Its parent is the roller's origin. */
  pull: HTMLElement
}

export type BeadChain = {
  /** Where the top of the pull is, from the roller. */
  end(): { x: number; y: number }
  /** Takes the pull to a point, as near as the chain reaches. True when that is far enough to roll. */
  hold(x: number, y: number): boolean
  /** Lets go of the pull. */
  letGo(): void
  /** Pulls and lets go by itself, then calls `done`. */
  tug(done: () => void): void
  /** Sets it swinging, as a draught would. */
  sway(speed: number): void
  /** Rolls the receipt up (true) or down. */
  setOpen(open: boolean): void
  stop(): void
}

type Point = {
  x: number
  y: number
  px: number
  py: number
  vx: number
  vy: number
}

export function hangBeadChain({
  box,
  beads,
  wheel,
  pull,
}: BeadChainParts): BeadChain {
  // Where each point is, where it was a step ago, and how fast it goes. The roller is at 0, 0.
  const points: Point[] = Array.from({ length: POINTS }, () => ({
    x: 0,
    y: 0,
    px: 0,
    py: 0,
    vx: 0,
    vy: 0,
  }))
  const at = (i: number) => points[i]!

  /** How much chain has been pulled out of the roller. */
  let out = 0
  let outV = 0
  let open = box.dataset.up !== undefined
  let lift = open ? 1 : 0
  let liftV = 0
  /** Where the hand wants the top of the pull. */
  let held: { x: number; y: number } | null = null
  let tugTimer: ReturnType<typeof setTimeout> | undefined
  let frame = 0
  let last = 0

  /** The chain from point [i] to the roller, at full stretch. */
  const reach = (i: number) => CHAIN_LENGTH + out - (i - 1) * GAP
  /** How many points are out of the roller. */
  const count = () =>
    Math.min(POINTS, 1 + Math.ceil((CHAIN_LENGTH + out - 2) / GAP))

  /** From now on JS drives `--lift`, so CSS transitions on it must stop. */
  const takeOver = () => {
    box.dataset.live = ""
  }

  /** Straight down and still. */
  const settle = () => {
    out = outV = liftV = 0
    lift = open ? 1 : 0
    for (let i = 0; i < POINTS; i++) {
      const p = at(i)
      p.x = p.vx = p.vy = 0
      p.y = i === 0 ? CHAIN_LENGTH + PULL : Math.max(0, reach(i))
    }
  }

  const draw = () => {
    const top = at(1)
    const end = at(0)
    let string = `M${top.x.toFixed(1)} ${top.y.toFixed(1)}`
    let dots = ""
    const n = count()
    for (let i = 2; i < n; i++) {
      const p = at(i)
      string += `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`
      dots += dot(p.x, p.y)
    }
    const [line, edge, bead] = Array.from(beads.children)
    line?.setAttribute("d", `${string}L0 0`)
    edge?.setAttribute("d", dots)
    bead?.setAttribute("d", dots)
    const turn = Math.atan2(top.x - end.x, end.y - top.y)
    pull.style.transform = `translate(${top.x.toFixed(2)}px, ${top.y.toFixed(2)}px) rotate(${turn.toFixed(4)}rad)`
    // The wheel turns with the chain that runs over it, and with the receipt.
    wheel.setAttribute(
      "transform",
      `rotate(${((out / 15) * (180 / Math.PI) + lift * 540).toFixed(1)})`
    )
    box.style.setProperty("--lift", lift.toFixed(4))
  }

  /** Puts two points [far] apart again, the lighter one moving more. Closer than [near] is too close. */
  const join = (a: number, b: number, near: number, far: number) => {
    const pa = at(a)
    const pb = at(b)
    const dx = pb.x - pa.x
    const dy = pb.y - pa.y
    const d = Math.hypot(dx, dy)
    const want = clamp(d, near, far)
    if (d < 1e-6 || want === d) return
    const wa = held && a === 1 ? 0 : weight(a)
    const wb = held && b === 1 ? 0 : weight(b)
    const by = (d - want) / d / (wa + wb)
    pa.x += dx * by * wa
    pa.y += dy * by * wa
    pb.x -= dx * by * wb
    pb.y -= dy * by * wb
  }

  /** Nothing gets further from the roller than its chain is long. */
  const tether = (i: number, far: number) => {
    const p = at(i)
    const d = Math.hypot(p.x, p.y)
    if (d <= far) return
    p.x *= far / d
    p.y *= far / d
  }

  const step = (h: number) => {
    // The roller gives chain to the hand, and winds it back in on its spring.
    if (held) {
      const over = Math.hypot(held.x, held.y) - CHAIN_LENGTH
      const goal =
        over > MOST
          ? MOST + Math.min(GIVE, (over - MOST) * 0.15)
          : Math.max(0, over)
      out += (goal - out) * Math.min(1, h * 40)
      outV = 0
    } else if (out > 0) {
      outV = Math.max(-WIND, outV - (out * 420 + outV * 6) * h)
      out += outV * h
      if (out <= 0) out = outV = 0
    }

    // Everything falls, then the chain holds it.
    const n = count()
    for (let i = 0; i < POINTS; i++) {
      const p = at(i)
      if (i >= n) {
        p.x = p.y = p.px = p.py = p.vx = p.vy = 0
        continue
      }
      p.px = p.x
      p.py = p.y
      if (held && i === 1) continue
      p.vy += GRAVITY * h
      p.x += p.vx * h
      p.y += p.vy * h
    }
    if (held) {
      const top = at(1)
      const follow = Math.min(1, h * 45)
      top.x += (held.x - top.x) * follow
      top.y += (held.y - top.y) * follow
      tether(1, reach(1))
    }
    for (let k = 0; k < 6; k++) {
      join(0, 1, PULL, PULL)
      // Beads bunch up a little when the chain is loose.
      for (let i = 1; i < n - 1; i++) join(i, i + 1, GAP * 0.8, GAP)
      for (let i = held ? 2 : 1; i < n; i++) tether(i, reach(i))
      if (!held) tether(0, reach(1) + PULL)
    }

    // What moved is the speed, less the air and the rub of bead on bead.
    const air = Math.exp(-1.4 * h)
    for (let i = 0; i < n; i++) {
      const p = at(i)
      p.vx = clamp(((p.x - p.px) / h) * air, -FASTEST, FASTEST)
      p.vy = clamp(((p.y - p.py) / h) * air, -FASTEST, FASTEST)
    }
    const rub = Math.min(1, h * 6)
    for (let i = 2; i < n - 1; i++) {
      const p = at(i)
      const before = at(i - 1)
      const after = at(i + 1)
      p.vx += ((before.vx + after.vx) / 2 - p.vx) * rub
      p.vy += ((before.vy + after.vy) / 2 - p.vy) * rub
    }
    const grip = h * (held ? 5 : 1.5)
    const end = at(0)
    const top = at(1)
    end.vx += (top.vx - end.vx) * grip
    end.vy += (top.vy - end.vy) * grip

    // Pulling already moves the receipt a little; letting go does the rest.
    const given = held ? clamp(out / MOST) * 0.4 : 0
    liftV += (((open ? 1 - given : given) - lift) * 70 - liftV * 10) * h
    lift += liftV * h
    // It lands on the bottom with a small bounce, and the chain feels it.
    if (lift < 0) {
      const hit = Math.min(1, -liftV / 5)
      lift = -lift
      liftV *= -0.4
      if (hit > 0.1) {
        end.vx += 70 * hit
        end.vy -= 170 * hit
      }
    }
  }

  const still = () => {
    if (
      held ||
      out > 0 ||
      Math.abs((open ? 1 : 0) - lift) + Math.abs(liftV) > 0.002
    ) {
      return false
    }
    for (let i = 0; i < count(); i++) {
      const p = at(i)
      if (Math.abs(p.x) > 0.6 || Math.abs(p.vx) + Math.abs(p.vy) > 4) {
        return false
      }
    }
    return at(0).y > CHAIN_LENGTH + PULL - 0.6
  }

  const loop = (now: number) => {
    const gone = Math.min(0.05, (now - last) / 1000)
    last = now
    if (gone > 0) {
      // Small fixed-ish steps keep the chain stable at any frame rate.
      const steps = Math.ceil(gone * 360)
      for (let i = 0; i < steps; i++) step(gone / steps)
    }
    const done = gone > 0 && still()
    if (done) settle()
    draw()
    frame = done ? 0 : requestAnimationFrame(loop)
  }

  const wake = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(loop)
  }

  const letGo = () => {
    clearTimeout(tugTimer)
    tugTimer = undefined
    held = null
    // The roller's jerk runs up the chain in a ripple, so a straight pull does not stay a straight line.
    for (let i = 2; i < count(); i++) at(i).vx += Math.sin(i * 0.9) * 40
    wake()
  }

  // The mouse brushes the chain aside as it passes.
  let mouse: { x: number; y: number; at: number } | null = null
  const brush = (event: PointerEvent) => {
    if (event.pointerType === "touch") return
    const was = mouse
    mouse = { x: event.clientX, y: event.clientY, at: event.timeStamp }
    const s = was ? (event.timeStamp - was.at) / 1000 : 0
    if (!was || held || s <= 0 || s > 0.1) return
    const from = pull.parentElement?.getBoundingClientRect()
    if (!from) return
    const ax = was.x - from.left
    const ay = was.y - from.top
    const mx = event.clientX - was.x
    const my = event.clientY - was.y
    const far = mx * mx + my * my
    if (!far) return
    const sx = clamp(mx / s, -1100, 1100)
    const sy = clamp(my / s, -1100, 1100)
    let touched = false
    for (let i = 0; i < count(); i++) {
      const p = at(i)
      // How near the mouse came to it on the way here, not only where it is now.
      const t = clamp(((p.x - ax) * mx + (p.y - ay) * my) / far)
      const d = Math.hypot(ax + mx * t - p.x, ay + my * t - p.y)
      const size = i < 2 ? 24 : 15
      if (d >= size) continue
      // The pull hardly moves, so it can still be caught.
      const share = (1 - d / size) * (i < 2 ? 0.06 : 0.5)
      p.vx += (sx - p.vx) * share
      p.vy += (sy - p.vy) * share
      touched = true
    }
    if (touched) wake()
  }
  box.addEventListener("pointermove", brush)

  settle()
  draw()

  return {
    end: () => ({ x: at(1).x, y: at(1).y }),
    hold(toX, toY) {
      clearTimeout(tugTimer)
      tugTimer = undefined
      takeOver()
      // Not up through the roller.
      held = { x: toX, y: Math.max(26, toY) }
      wake()
      return Math.hypot(held.x, held.y) - CHAIN_LENGTH >= ENOUGH
    },
    letGo,
    tug(done) {
      if (tugTimer) return
      takeOver()
      const top = at(1)
      const d = Math.hypot(top.x, top.y) || 1
      const to = (CHAIN_LENGTH + 68) / d
      held = { x: top.x * to, y: Math.max(26, top.y * to) }
      tugTimer = setTimeout(() => {
        letGo()
        done()
      }, TUG_MS)
      wake()
    },
    sway(speed) {
      if (held) return
      for (let i = 0; i < count(); i++) {
        const p = at(i)
        p.vx += speed * Math.min(1, p.y / CHAIN_LENGTH)
      }
      wake()
    },
    setOpen(next) {
      if (next === open) return
      open = next
      takeOver()
      wake()
    },
    stop() {
      clearTimeout(tugTimer)
      cancelAnimationFrame(frame)
      box.removeEventListener("pointermove", brush)
      // Back to what the style sheet says for down and up.
      box.style.removeProperty("--lift")
      delete box.dataset.live
    },
  }
}
