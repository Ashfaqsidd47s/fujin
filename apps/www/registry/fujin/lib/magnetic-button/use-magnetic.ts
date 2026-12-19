"use client"

import * as React from "react"

import { atRest, spring, stepSpring } from "@/registry/fujin/lib/cursor-kit/motion"
import { useCursorFrame } from "@/registry/fujin/lib/cursor-kit/use-cursor-frame"

/*
 * Magnetic pull. When the cursor comes within `radius` px of the element,
 * the element leans toward it by `strength` of the distance, and anything
 * marked `data-magnetic-inner` inside leans a little further, for depth.
 * The offset rides an underdamped spring, so it snaps back with a small,
 * natural bounce when the cursor leaves. The wrapper is measured, the target
 * moves: its hit area never runs away from the cursor.
 */

export type MagneticOptions = {
  /** 0-1: share of the cursor's offset the element follows. */
  strength?: number
  /** Px around the element where the pull starts. */
  radius?: number
  /** How much further inner content moves (0 = with the element). */
  inner?: number
  enabled?: boolean
}

export function useMagnetic({
  strength = 0.35,
  radius = 60,
  inner = 0.4,
  enabled = true,
}: MagneticOptions = {}) {
  const measureRef = React.useRef<HTMLElement>(null)
  const motion = React.useRef({ x: spring(), y: spring() })

  const frame = useCursorFrame<HTMLElement>(
    ({ dt, pointer, rect }, target) => {
      const m = motion.current
      const near = pointer.inside
      const tx = near ? (pointer.x - rect.width / 2) * strength : 0
      const ty = near ? (pointer.y - rect.height / 2) * strength : 0
      const config = near
        ? { stiffness: 260, damping: 22 }
        : { stiffness: 180, damping: 12 }
      stepSpring(m.x, tx, config, dt)
      stepSpring(m.y, ty, config, dt)
      target.style.transform = `translate3d(${m.x.value.toFixed(2)}px, ${m.y.value.toFixed(2)}px, 0)`
      target.querySelectorAll<HTMLElement>("[data-magnetic-inner]").forEach((element) => {
        element.style.transform = `translate3d(${(m.x.value * inner).toFixed(2)}px, ${(m.y.value * inner).toFixed(2)}px, 0)`
      })
      return !(atRest(m.x, tx, 0.02) && atRest(m.y, ty, 0.02))
    },
    {
      enabled,
      margin: radius,
      measure: measureRef,
      // Back in place when it turns off.
      reset(target) {
        target.style.transform = ""
        target.querySelectorAll<HTMLElement>("[data-magnetic-inner]").forEach((element) => {
          element.style.transform = ""
        })
        motion.current = { x: spring(), y: spring() }
      },
    }
  )

  return { measureRef, targetRef: frame.ref, reducedMotion: frame.reducedMotion }
}
