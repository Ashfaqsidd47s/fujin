import {
  atRest,
  clamp,
  spring,
  stepSpring,
  type Spring,
} from "@/registry/fujin/lib/cursor-kit/motion"

/*
 * The body of a glass button: it swells under the pointer and under a press,
 * is pulled along by a finger that drags away, and swings back like gel. The
 * springs are those of github.com/bilalgursen/liquid-glass (MIT), which
 * measured them on iOS.
 */

/** A spring from its speed (radians a second) and how fast it calms (1: no bounce). */
const at = (speed: number, calm: number) => ({
  stiffness: speed * speed,
  damping: 2 * calm * speed,
})

const PRESS = at(16, 0.6)
/* Width and height bounce out of step, so the glass wobbles like a drop. */
const HOVER_X = at(17, 0.42)
const HOVER_Y = at(12, 0.34)
const RELEASE = at(12.6, 0.58)
const LIGHT_UP = at(26, 0.8)
const LIGHT_OUT = at(12, 1)

/* Glass up to this long follows the finger at once; longer glass only once
   the finger has passed its edge. */
const SMALL = 72

/** Send it to the node (detail: ms) and it swells and lights up by itself. */
export const GEL_HOLD = "gel-hold"

/** A rubber band: near one to one at first, and never past `limit`. */
const band = (offset: number, limit: number) =>
  Math.sign(offset) * limit * (1 - 1 / ((Math.abs(offset) * 0.55) / limit + 1))

/**
 * Brings `node` to life and returns a function that stops it. A child marked
 * `data-gel-skin` takes the uneven part of the swell, which leaves the label
 * in shape. Sets `--gel-light` (0 to 1) at `--gel-x`, `--gel-y`, where the
 * press landed. `pull: false` keeps it in its place.
 *
 * It writes `translate` and `scale` on the node every frame: leave both out
 * of its CSS transitions.
 */
export function gel(node: HTMLElement, { pull = true } = {}) {
  const press = spring()
  const hoverX = spring()
  const hoverY = spring()
  const pullX = spring()
  const pullY = spring()
  const light = spring()

  const skin = () => node.querySelector<HTMLElement>(":scope > [data-gel-skin]")
  let hovered = false
  let held: { x: number; y: number; cx: number; cy: number } | null = null
  let shown = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let toX = 0
  let toY = 0
  let frame = 0
  let last = 0

  const write = () => {
    const w = node.offsetWidth || 1
    const h = node.offsetHeight || 1
    const long = Math.max(w, h)
    const most = long <= SMALL ? 0.2 : 0.12
    const stretch = (by: Spring, size: number) =>
      Math.min((0.5 * Math.abs(by.value)) / size + 7e-5 * Math.abs(by.velocity), most)
    const alongX = stretch(pullX, w)
    const alongY = stretch(pullY, h)
    // Stretched one way, it thins the other.
    const x = (1 + alongX) / Math.sqrt(1 + alongY)
    const y = (1 + alongY) / Math.sqrt(1 + alongX)
    const size =
      1 +
      Math.min(0.03, 5 / long) * hoverX.value +
      Math.min(0.06, 9 / long) * press.value
    // Px the glass gains by itself, around the label.
    const grow = Math.min(h * 0.07, 4)
    const skinX = 1 + (grow * hoverX.value) / w
    const skinY = 1 + (grow * (hoverY.value + 0.6 * press.value)) / h

    const face = skin()
    if (face) face.style.scale = `${skinX.toFixed(4)} ${skinY.toFixed(4)}`
    const [sx, sy] = face ? [size * x, size * y] : [size * x * skinX, size * y * skinY]
    node.style.scale = `${sx.toFixed(4)} ${sy.toFixed(4)}`
    node.style.translate = `${pullX.value.toFixed(2)}px ${pullY.value.toFixed(2)}px`
    node.style.setProperty("--gel-light", clamp(light.value, 0, 1).toFixed(3))
  }

  const rest = () => {
    for (const s of [press, hoverX, hoverY, pullX, pullY, light]) {
      s.value = s.velocity = 0
    }
    node.style.removeProperty("scale")
    node.style.removeProperty("translate")
    node.style.removeProperty("--gel-light")
    skin()?.style.removeProperty("scale")
  }

  const tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
    last = now
    const down = held || shown ? 1 : 0
    const over = hovered || shown ? 1 : 0
    const long = Math.max(node.offsetWidth, node.offsetHeight)
    // Bigger glass is heavier: it follows a little later.
    const follow = held ? at((2 * Math.PI) / (0.18 + 5e-4 * long), 1) : RELEASE
    stepSpring(press, down, PRESS, dt)
    stepSpring(hoverX, over, HOVER_X, dt)
    stepSpring(hoverY, over, HOVER_Y, dt)
    stepSpring(pullX, held ? toX : 0, follow, dt)
    stepSpring(pullY, held ? toY : 0, follow, dt)
    stepSpring(light, down, down ? LIGHT_UP : LIGHT_OUT, dt)
    const still =
      atRest(press, down, 0.002) &&
      atRest(hoverX, over, 0.004) &&
      atRest(hoverY, over, 0.004) &&
      atRest(light, down, 0.004) &&
      (held
        ? atRest(pullX, toX, 0.05) && atRest(pullY, toY, 0.05)
        : atRest(pullX, 0, 0.05) && atRest(pullY, 0, 0.05))
    if (still) {
      frame = 0
      if (!down && !over) rest()
      return
    }
    write()
    frame = requestAnimationFrame(tick)
  }
  const wake = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  const enter = (event: PointerEvent) => {
    // A finger only touches; it never rests above.
    if (event.pointerType !== "mouse") return
    hovered = true
    wake()
  }
  const leave = () => {
    hovered = false
    wake()
  }
  const down = (event: PointerEvent) => {
    if (event.button !== 0) return
    const box = node.getBoundingClientRect()
    held = {
      x: event.clientX,
      y: event.clientY,
      cx: box.left + box.width / 2 - pullX.value,
      cy: box.top + box.height / 2 - pullY.value,
    }
    toX = toY = 0
    node.style.setProperty("--gel-x", `${(((event.clientX - box.left) / box.width) * 100).toFixed(1)}%`)
    node.style.setProperty("--gel-y", `${(((event.clientY - box.top) / box.height) * 100).toFixed(1)}%`)
    wake()
  }
  const move = (event: PointerEvent) => {
    if (!held || !pull) return
    const w = node.offsetWidth
    const h = node.offsetHeight
    const long = Math.max(w, h)
    if (long <= SMALL) {
      const limit = 4 + 0.15 * long
      toX = band(event.clientX - held.x, limit)
      toY = band(event.clientY - held.y, limit)
    } else {
      const limit = Math.min(3 + 0.04 * long, 10)
      const past = (from: number, half: number) =>
        Math.sign(from) * Math.max(0, Math.abs(from) - half)
      toX = band(past(event.clientX - held.cx, w / 2), limit)
      toY = band(past(event.clientY - held.cy, h / 2), limit)
    }
    wake()
  }
  const up = () => {
    if (!held) return
    held = null
    wake()
  }
  // Pressed from the keyboard: the same give, without a finger.
  const click = (event: MouseEvent) => {
    if (event.detail !== 0) return
    press.velocity += 22
    wake()
  }

  const hold = (event: Event) => {
    shown = true
    node.style.setProperty("--gel-x", "50%")
    node.style.setProperty("--gel-y", "50%")
    clearTimeout(timer)
    timer = setTimeout(() => {
      shown = false
      wake()
    }, (event as CustomEvent<number>).detail)
    wake()
  }

  node.addEventListener(GEL_HOLD, hold)
  node.addEventListener("pointerenter", enter)
  node.addEventListener("pointerleave", leave)
  node.addEventListener("pointerdown", down)
  node.addEventListener("click", click)
  window.addEventListener("pointermove", move)
  window.addEventListener("pointerup", up)
  window.addEventListener("pointercancel", up)
  return () => {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    rest()
    node.removeEventListener(GEL_HOLD, hold)
    node.removeEventListener("pointerenter", enter)
    node.removeEventListener("pointerleave", leave)
    node.removeEventListener("pointerdown", down)
    node.removeEventListener("click", click)
    window.removeEventListener("pointermove", move)
    window.removeEventListener("pointerup", up)
    window.removeEventListener("pointercancel", up)
  }
}
