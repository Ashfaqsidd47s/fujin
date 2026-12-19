"use client"

import * as React from "react"

import { atRest, spring, stepSpring } from "@/registry/fujin/lib/cursor-kit/motion"
import { useCursorFrame } from "@/registry/fujin/lib/cursor-kit/use-cursor-frame"

/*
 * A soft light that follows the cursor. The position rides a gentle spring,
 * so the light trails the cursor like a lamp being swung, and its strength
 * fades in and out as the cursor enters and leaves. Everything is written
 * to CSS variables on the root (--spot-x, --spot-y in px, --spot-on 0-1);
 * the markup draws the light and the reveal mask from them.
 */

export type CursorSpotlightOptions = {
  /** Px around the root that still lights it. */
  margin?: number
  /** Lower: the light lags more. */
  stiffness?: number
  enabled?: boolean
}

export function useCursorSpotlight({
  margin = 0,
  stiffness = 160,
  enabled = true,
}: CursorSpotlightOptions = {}) {
  const motion = React.useRef({ x: spring(), y: spring(), on: spring(), placed: false })

  return useCursorFrame<HTMLDivElement>(
    ({ dt, pointer }, element) => {
      const m = motion.current
      const follow = { stiffness, damping: 2 * Math.sqrt(stiffness) * 0.85 }
      const target = pointer.inside ? 1 : 0
      if (!m.placed || m.on.value < 0.01) {
        // Appear where the cursor is; never sweep in from a corner.
        m.x.value = pointer.x
        m.y.value = pointer.y
        m.placed = true
      }
      stepSpring(m.x, pointer.x, follow, dt)
      stepSpring(m.y, pointer.y, follow, dt)
      stepSpring(m.on, target, { stiffness: 90, damping: 19 }, dt)
      const shown = Math.min(1, Math.max(0, m.on.value))
      element.style.setProperty("--spot-x", `${m.x.value.toFixed(1)}px`)
      element.style.setProperty("--spot-y", `${m.y.value.toFixed(1)}px`)
      element.style.setProperty("--spot-on", shown.toFixed(3))
      return !(
        atRest(m.on, target, 0.002) &&
        atRest(m.x, pointer.x, 0.3) &&
        atRest(m.y, pointer.y, 0.3)
      )
    },
    { enabled, margin }
  )
}
