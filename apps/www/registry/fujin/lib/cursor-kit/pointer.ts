/*
 * One pointer tracker for every cursor effect on the page.
 *
 * Listens once on `window` (passive), however many effects are mounted, and
 * keeps the latest position in a plain object: effects read it inside their
 * animation frame, so moving the mouse never re-renders React.
 *
 * Effects convert to their own coordinates with `localPointer(rect)`. Because
 * the listener is on the window, effects sit under text, links and buttons
 * (`pointer-events: none`) and still see the cursor, and never block a click,
 * a text selection or a scroll.
 */

export type PointerKind = "mouse" | "pen" | "touch"

export type Tap = { x: number; y: number; time: number; kind: PointerKind }

export type PointerSnapshot = {
  /** Client coordinates, CSS px. */
  x: number
  y: number
  /** Velocity in CSS px per second, smoothed. */
  vx: number
  vy: number
  kind: PointerKind
  /** In the window (false after it leaves, or on touch after the finger lifts). */
  present: boolean
  /** A button or finger is down. */
  down: boolean
  /** `performance.now()` of the last move. */
  movedAt: number
  /** Increments on every move, so effects can tell whether it moved since last frame. */
  moves: number
  /** Increments on every press. */
  taps: number
  lastTap: Tap | null
}

const state: PointerSnapshot = {
  x: -1e5,
  y: -1e5,
  vx: 0,
  vy: 0,
  kind: "mouse",
  present: false,
  down: false,
  movedAt: 0,
  moves: 0,
  taps: 0,
  lastTap: null,
}

let users = 0
let lastTime = 0
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function kindOf(event: PointerEvent): PointerKind {
  return event.pointerType === "touch" || event.pointerType === "pen"
    ? event.pointerType
    : "mouse"
}

function onMove(event: PointerEvent) {
  const now = event.timeStamp || performance.now()
  const dt = Math.max(1, now - lastTime) / 1000
  if (state.present && dt < 0.1) {
    // Smooth velocity a little: raw deltas jitter at high polling rates.
    const k = Math.min(1, dt * 30)
    state.vx += ((event.clientX - state.x) / dt - state.vx) * k
    state.vy += ((event.clientY - state.y) / dt - state.vy) * k
  } else {
    state.vx = 0
    state.vy = 0
  }
  lastTime = now
  state.x = event.clientX
  state.y = event.clientY
  state.kind = kindOf(event)
  state.present = true
  state.movedAt = performance.now()
  state.moves++
  notify()
}

function onDown(event: PointerEvent) {
  onMove(event)
  state.down = true
  state.taps++
  state.lastTap = {
    x: event.clientX,
    y: event.clientY,
    time: performance.now(),
    kind: state.kind,
  }
  notify()
}

function onUp(event: PointerEvent) {
  state.down = false
  // A lifted finger is gone; a mouse is still there.
  if (event.pointerType === "touch") state.present = false
}

function onLeave(event: PointerEvent) {
  if (!event.relatedTarget) {
    state.present = false
    state.vx = 0
    state.vy = 0
  }
}

function onBlur() {
  state.present = false
  state.down = false
}

/**
 * Start tracking. `onActivity` (optional) runs on every move and press, so a
 * sleeping effect can wake up. Returns the shared snapshot and a function to
 * stop.
 */
export function trackPointer(
  onActivity?: () => void
): [PointerSnapshot, () => void] {
  if (typeof window === "undefined") return [state, () => {}]
  if (onActivity) listeners.add(onActivity)
  if (users++ === 0) {
    const opts = { passive: true } as const
    window.addEventListener("pointermove", onMove, opts)
    window.addEventListener("pointerdown", onDown, opts)
    window.addEventListener("pointerup", onUp, opts)
    window.addEventListener("pointercancel", onUp, opts)
    document.addEventListener("pointerout", onLeave, opts)
    window.addEventListener("blur", onBlur)
  }
  let released = false
  return [
    state,
    () => {
      if (released) return
      released = true
      if (onActivity) listeners.delete(onActivity)
      if (--users === 0) {
        window.removeEventListener("pointermove", onMove)
        window.removeEventListener("pointerdown", onDown)
        window.removeEventListener("pointerup", onUp)
        window.removeEventListener("pointercancel", onUp)
        document.removeEventListener("pointerout", onLeave)
        window.removeEventListener("blur", onBlur)
      }
    },
  ]
}

export type LocalPointer = {
  /** Position relative to the rect, CSS px. */
  x: number
  y: number
  vx: number
  vy: number
  /** Over the rect (plus `margin`). */
  inside: boolean
  kind: PointerKind
  down: boolean
  /** Seconds since it last moved. */
  idle: number
}

/** The shared pointer in a rect's coordinates. */
export function localPointer(
  pointer: PointerSnapshot,
  rect: DOMRect,
  margin = 0
): LocalPointer {
  const x = pointer.x - rect.left
  const y = pointer.y - rect.top
  return {
    x,
    y,
    vx: pointer.vx,
    vy: pointer.vy,
    inside:
      pointer.present &&
      x >= -margin &&
      y >= -margin &&
      x <= rect.width + margin &&
      y <= rect.height + margin,
    kind: pointer.kind,
    down: pointer.down,
    idle: (performance.now() - pointer.movedAt) / 1000,
  }
}
