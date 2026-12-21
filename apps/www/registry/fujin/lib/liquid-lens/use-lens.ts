"use client"

import * as React from "react"

import {
  atRest,
  clamp,
  spring,
  stepSpring,
} from "@/registry/fujin/lib/cursor-kit/motion"
import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * The knob of a glass control: a white pill that opens into a clear lens
 * while it is held or on its way. Springs are those of
 * github.com/bilalgursen/liquid-glass (MIT).
 */

/** A spring from its speed (radians a second) and how fast it calms (1: no bounce). */
const at = (speed: number, calm: number) => ({
  stiffness: speed * speed,
  damping: 2 * calm * speed,
})
const FOLLOW = at(30, 1)
const DRAG = at(40, 1)
const GLIDE = at(15, 0.7)
const PRESS = at(16, 0.6)

/* A flick decides whatever the knob's place, px a second. */
const FLICK = 110
/* Px the pointer travels before a press becomes a drag. */
const SLOP = 3

type LensOptions = {
  /**
   * For a two-way control. The lens glides open from side to side and can be
   * dragged: `travel` is its way in px, and `onDrop` gets the side it was
   * let go at.
   */
  toggle?: { travel: (node: HTMLElement) => number; onDrop: (end: boolean) => void }
}

/**
 * Moves a lens to `place`, 0 to 1 along its track. Put `ref` on the control.
 * While it moves it sets there `--at` (where the lens is), `--press` (0: the
 * resting pill, 1: the open lens; it swings past both) and `--stretch` (how
 * much its speed draws it out).
 */
export function useLens<T extends HTMLElement>(place: number, { toggle }: LensOptions = {}) {
  const ref = React.useRef<T>(null)
  const latest = React.useRef({ place, toggle })
  const syncRef = React.useRef<() => void>(() => {})
  const reduced = useReducedMotion()
  const toggles = Boolean(toggle)

  React.useLayoutEffect(() => {
    const moved = latest.current.place !== place
    latest.current = { place, toggle }
    if (moved) syncRef.current()
  })

  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    const where = spring(latest.current.place)
    const press = spring()
    let pointer: number | null = null
    let dragAt: number | null = null
    let startX = 0
    let startAt = 0
    let speed = 0
    let lastMove = { x: 0, time: 0 }
    let dragged = false
    let frame = 0
    let last = 0

    const write = () => {
      const fast = Math.abs(where.velocity) * node.offsetWidth
      node.style.setProperty("--at", where.value.toFixed(4))
      node.style.setProperty("--press", press.value.toFixed(4))
      node.style.setProperty("--stretch", Math.min(0.12, fast / 14000).toFixed(4))
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const to = dragAt ?? latest.current.place
      // With reduced motion there is no way across, so nothing to open for.
      const away =
        toggles && !reduced && dragAt === null && Math.abs(where.value - to) > 0.08
      const open = pointer !== null || away ? 1 : 0
      if (reduced) {
        where.value = to
        press.value = open
        where.velocity = press.velocity = 0
      } else {
        stepSpring(where, to, dragAt !== null ? DRAG : toggles ? GLIDE : FOLLOW, dt)
        stepSpring(press, open, PRESS, dt)
      }
      write()
      if (!atRest(where, to, 0.0008) || !atRest(press, open, 0.004)) {
        frame = requestAnimationFrame(tick)
        return
      }
      frame = 0
      if (open) return
      // Closed and in place: the markup's own values take over again.
      where.value = to
      press.value = 0
      for (const name of ["--at", "--press", "--stretch"]) node.style.removeProperty(name)
    }
    const wake = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    // A new place: hold the lens where it is until the spring takes it there.
    syncRef.current = () => {
      write()
      wake()
    }

    const down = (event: PointerEvent) => {
      if (event.button !== 0 || pointer !== null || node.closest("[data-disabled]")) return
      pointer = event.pointerId
      startX = event.clientX
      startAt = latest.current.place
      lastMove = { x: event.clientX, time: event.timeStamp }
      speed = 0
      wake()
    }
    const move = (event: PointerEvent) => {
      const { toggle: control } = latest.current
      if (event.pointerId !== pointer || !control) return
      const by = event.clientX - startX
      if (dragAt === null && Math.abs(by) < SLOP) return
      dragAt = clamp(startAt + by / Math.max(1, control.travel(node)), 0, 1)
      const time = event.timeStamp - lastMove.time
      if (time > 0) speed = ((event.clientX - lastMove.x) * 1000) / time
      lastMove = { x: event.clientX, time: event.timeStamp }
      wake()
    }
    const up = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return
      pointer = null
      if (dragAt !== null) {
        const flicked = event.timeStamp - lastMove.time < 80 && Math.abs(speed) > FLICK
        const end = flicked ? speed > 0 : dragAt > 0.5
        dragAt = null
        if (event.type === "pointerup") {
          // The drag has decided: the click that ends it must not flip it back.
          dragged = true
          setTimeout(() => (dragged = false))
          latest.current.toggle?.onDrop(end)
        }
      }
      wake()
    }
    const click = (event: MouseEvent) => {
      if (!dragged) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }

    node.addEventListener("pointerdown", down)
    node.addEventListener("click", click, true)
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    return () => {
      cancelAnimationFrame(frame)
      syncRef.current = () => {}
      for (const name of ["--at", "--press", "--stretch"]) node.style.removeProperty(name)
      node.removeEventListener("pointerdown", down)
      node.removeEventListener("click", click, true)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }
  }, [reduced, toggles])

  return ref
}
