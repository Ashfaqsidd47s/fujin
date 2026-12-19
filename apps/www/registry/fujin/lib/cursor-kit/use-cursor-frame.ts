"use client"

import * as React from "react"

import { createLoop, type Frame } from "@/registry/fujin/lib/cursor-kit/loop"
import {
  localPointer,
  trackPointer,
  type LocalPointer,
} from "@/registry/fujin/lib/cursor-kit/pointer"
import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * The DOM effects' loop: calls `tick` every frame with the cursor in the
 * element's coordinates, while the element is on screen. `tick` writes
 * styles straight to the DOM (transforms, CSS variables) and returns
 * `false` once its springs are at rest; the loop then sleeps until the
 * cursor moves. No React state changes while the mouse moves.
 */

export type DomFrame = Frame & {
  pointer: LocalPointer
  rect: DOMRect
}

export type UseCursorFrameOptions<T extends HTMLElement = HTMLElement> = {
  enabled?: boolean
  /** CSS px around the element that still counts as over it. */
  margin?: number
  /** React to touch (default: no, a finger is scrolling). */
  touch?: boolean
  /** Measure this element instead of the one ticking (e.g. an untransformed wrapper). */
  measure?: React.RefObject<HTMLElement | null>
  /** Undo what `tick` wrote, when the effect turns off, motion is reduced or it unmounts. */
  reset?: (element: T) => void
}

export function useCursorFrame<T extends HTMLElement>(
  tick: (frame: DomFrame, element: T) => boolean | void,
  { enabled = true, margin = 0, touch = false, measure, reset }: UseCursorFrameOptions<T> = {}
) {
  const ref = React.useRef<T>(null)
  const tickRef = React.useRef(tick)
  const resetRef = React.useRef(reset)
  const reducedMotion = useReducedMotion()

  React.useEffect(() => {
    tickRef.current = tick
    resetRef.current = reset
  })

  React.useEffect(() => {
    const element = ref.current
    if (!element || !enabled || reducedMotion) return
    const [pointer, release] = trackPointer(() => {
      if (!loop.running) loop.start()
    })
    const loop = createLoop(element, (frame) => {
      const rect = (measure?.current ?? element).getBoundingClientRect()
      const local = localPointer(pointer, rect, margin)
      if (local.kind === "touch" && !touch) local.inside = false
      const busy = tickRef.current({ ...frame, pointer: local, rect }, element)
      // At rest: sleep until the pointer moves or presses again.
      if (busy === false) loop.stop()
    })
    loop.start()
    return () => {
      loop.destroy()
      release()
      resetRef.current?.(element)
    }
  }, [enabled, reducedMotion, margin, touch, measure])

  return { ref, reducedMotion }
}
