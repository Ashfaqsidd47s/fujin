"use client"

import * as React from "react"

import { atRest, spring, stepSpring } from "@/registry/fujin/lib/cursor-kit/motion"
import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * Jelly physics for one element: two springs, width and height. Pressing
 * squashes it (wider, shorter); letting go springs it back past its size
 * and it wobbles to rest. Hovering gives it a small wobble too. Space and
 * Enter press it like a pointer does. The loop only runs while it moves.
 */

export type JellyOptions = {
  /** 0-2: how far it squashes and wobbles. */
  intensity?: number
  enabled?: boolean
}

/* Underdamped on purpose: the overshoot is the jelly. */
const WOBBLE = { stiffness: 320, damping: 8 }
const HOLD = { stiffness: 420, damping: 26 }

export function useJelly<T extends HTMLElement>({
  intensity = 1,
  enabled = true,
}: JellyOptions = {}) {
  const ref = React.useRef<T>(null)
  const reducedMotion = useReducedMotion()

  React.useEffect(() => {
    const element = ref.current
    if (!element || !enabled || reducedMotion) return

    const sx = spring(1)
    const sy = spring(1)
    let pressed = false
    let frame = 0
    let last = 0

    const write = () => {
      element.style.scale = `${sx.value.toFixed(4)} ${sy.value.toFixed(4)}`
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const k = intensity
      const config = pressed ? HOLD : WOBBLE
      stepSpring(sx, pressed ? 1 + 0.1 * k : 1, config, dt)
      stepSpring(sy, pressed ? 1 - 0.14 * k : 1, config, dt)
      write()
      if (!pressed && atRest(sx, 1, 0.002) && atRest(sy, 1, 0.002)) {
        sx.value = sy.value = 1
        element.style.scale = ""
        frame = 0
        return
      }
      frame = requestAnimationFrame(tick)
    }

    const wake = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const press = () => {
      if (pressed) return
      pressed = true
      wake()
    }
    const release = () => {
      if (!pressed) return
      pressed = false
      // Fling it past its size: tall and thin first, then it settles.
      sy.velocity += 4.5 * intensity
      sx.velocity -= 3 * intensity
      wake()
    }
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || pressed) return
      sx.velocity += 1.4 * intensity
      sy.velocity -= 1.4 * intensity
      wake()
    }
    const down = (event: PointerEvent) => {
      if (event.button === 0) press()
    }
    const keyDown = (event: KeyboardEvent) => {
      if ((event.key === " " || event.key === "Enter") && !event.repeat) press()
    }
    const keyUp = (event: KeyboardEvent) => {
      if (event.key === " " || event.key === "Enter") release()
    }

    element.addEventListener("pointerenter", enter)
    element.addEventListener("pointerdown", down)
    window.addEventListener("pointerup", release)
    window.addEventListener("pointercancel", release)
    element.addEventListener("keydown", keyDown)
    element.addEventListener("keyup", keyUp)
    element.addEventListener("blur", release)
    return () => {
      cancelAnimationFrame(frame)
      element.style.scale = ""
      element.removeEventListener("pointerenter", enter)
      element.removeEventListener("pointerdown", down)
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
      element.removeEventListener("keydown", keyDown)
      element.removeEventListener("keyup", keyUp)
      element.removeEventListener("blur", release)
    }
  }, [enabled, reducedMotion, intensity])

  return { ref, reducedMotion }
}
