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
 * Moves a glass lens over the stops of a track. The lens rides a spring to
 * the current stop, stretches with its speed, swells while it is held and
 * follows the finger when dragged. The controls underneath stay ordinary
 * radios and range inputs: the lens only shows where they are.
 */

export type GlassLensOptions = {
  /** Make the lens as wide as its stop. Off: it keeps its own width. */
  fit?: boolean
  /** 0-1: how far a held lens leaves its stop to follow the finger. */
  follow?: number
  /** Let go after a drag: the index of the nearest stop. */
  onDrop?: (index: number) => void
}

const GLIDE = { stiffness: 260, damping: 22 }
const SWELL = { stiffness: 340, damping: 17 }
/* Px the pointer travels before a press becomes a drag. */
const SLOP = 4

/**
 * Put `trackRef` on the track and mark its stops `data-lens-stop`; the lens
 * sits on the one with `data-checked`, or the only one. Call `wake` when the
 * value changes. The track gets `data-lens-held` while it is pressed.
 */
export function useGlassLens<T extends HTMLElement, L extends HTMLElement>(
  lensRef: React.RefObject<L | null>,
  { fit = false, follow = 1, onDrop }: GlassLensOptions = {}
) {
  const trackRef = React.useRef<T>(null)
  const wakeRef = React.useRef<() => void>(() => {})
  const dropRef = React.useRef(onDrop)
  const reducedMotion = useReducedMotion()

  React.useEffect(() => {
    dropRef.current = onDrop
  })

  React.useLayoutEffect(() => {
    const track = trackRef.current
    const lens = lensRef.current
    if (!track || !lens) return

    const x = spring()
    const swell = spring()
    let frame = 0
    let last = 0
    let awakeUntil = 0
    let held = false
    let dragging = false
    let startX = 0
    let finger = 0

    const stops = () => Array.from(track.querySelectorAll<HTMLElement>("[data-lens-stop]"))
    /** A client x in the track's own px, whatever scale it is shown at. */
    const local = (clientX: number) => {
      const box = track.getBoundingClientRect()
      return ((clientX - box.left) * track.offsetWidth) / (box.width || 1)
    }
    const centre = (stop: HTMLElement) => {
      const box = stop.getBoundingClientRect()
      return local(box.left + box.width / 2)
    }
    const current = () =>
      track.querySelector<HTMLElement>("[data-lens-stop][data-checked]") ??
      track.querySelector<HTMLElement>("[data-lens-stop]")

    const target = () => {
      const stop = current()
      const home = stop ? centre(stop) : 0
      if (!dragging) return home
      const all = stops().map(centre)
      const single = all.length < 2
      const min = single ? 0 : Math.min(...all)
      const max = single ? track.offsetWidth : Math.max(...all)
      return home + (clamp(finger, min, max) - home) * follow
    }

    const write = () => {
      const stretch = Math.min(Math.abs(x.velocity) / 4200, 0.24)
      const s = swell.value
      lens.style.translate = `${(x.value - lens.offsetWidth / 2).toFixed(2)}px 0`
      lens.style.scale = `${(1 + 0.12 * s + stretch).toFixed(4)} ${(1 + 0.2 * s - stretch * 0.55).toFixed(4)}`
    }

    const place = () => {
      const stop = current()
      if (fit && stop) lens.style.width = `${stop.offsetWidth}px`
      x.value = target()
      x.velocity = 0
      write()
      lens.style.visibility = "visible"
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const to = target()
      const size = held ? 1 : 0
      stepSpring(x, to, GLIDE, dt)
      stepSpring(swell, size, SWELL, dt)
      if (!held && now > awakeUntil && atRest(x, to, 0.05) && atRest(swell, size, 0.005)) {
        x.value = to
        x.velocity = swell.value = swell.velocity = 0
        write()
        frame = 0
        return
      }
      write()
      frame = requestAnimationFrame(tick)
    }

    const wake = () => {
      // The stop moves on React's next render: stay up long enough to see it.
      if (reducedMotion) {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(place)
        return
      }
      awakeUntil = performance.now() + 150
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const down = (event: PointerEvent) => {
      if (event.button !== 0 || track.closest("[data-disabled]")) return
      held = true
      dragging = false
      startX = event.clientX
      finger = local(event.clientX)
      track.dataset.lensHeld = ""
      wake()
    }
    const move = (event: PointerEvent) => {
      if (!held) return
      finger = local(event.clientX)
      if (Math.abs(event.clientX - startX) > SLOP) dragging = true
      if (reducedMotion) wake()
    }
    const release = (drop: boolean) => {
      if (!held) return
      held = false
      delete track.dataset.lensHeld
      if (dragging && drop && dropRef.current) {
        const all = stops().map(centre)
        const nearest = all.reduce(
          (best, at, i) =>
            Math.abs(at - finger) < Math.abs((all[best] ?? Infinity) - finger) ? i : best,
          0
        )
        dropRef.current(nearest)
      }
      dragging = false
      wake()
    }
    const up = () => release(true)
    const cancel = () => release(false)

    place()
    wakeRef.current = wake
    const observer = new ResizeObserver(place)
    observer.observe(track)
    track.addEventListener("pointerdown", down)
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", cancel)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      delete track.dataset.lensHeld
      track.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", cancel)
    }
  }, [lensRef, fit, follow, reducedMotion])

  const wake = React.useCallback(() => wakeRef.current(), [])
  return { trackRef, wake }
}
