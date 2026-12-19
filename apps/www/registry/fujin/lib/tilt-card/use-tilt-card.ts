"use client"

import * as React from "react"

import { atRest, clamp, spring, stepSpring } from "@/registry/fujin/lib/cursor-kit/motion"
import { useCursorFrame } from "@/registry/fujin/lib/cursor-kit/use-cursor-frame"

/*
 * A card that turns toward the cursor in 3D. The untransformed wrapper is
 * measured (so the hit area never shifts); the surface rotates on springs
 * and lifts slightly. A glare follows the cursor across it and the shadow
 * slides the other way, as if lit from above. Children marked
 * `data-depth="<px>"` float at that depth inside the card.
 */

export type TiltCardOptions = {
  /** Most degrees of turn at the card's edge. */
  maxTilt?: number
  /** Scale while hovered. */
  scale?: number
  /** Light that follows the cursor. */
  glare?: boolean
  enabled?: boolean
}

export function useTiltCard({
  maxTilt = 8,
  scale = 1.02,
  glare = true,
  enabled = true,
}: TiltCardOptions = {}) {
  const wrapperRef = React.useRef<HTMLDivElement>(null)
  const motion = React.useRef({ rx: spring(), ry: spring(), s: spring(1), g: spring() })

  const frame = useCursorFrame<HTMLDivElement>(
    ({ dt, pointer, rect }, surface) => {
      const m = motion.current
      const over = pointer.inside
      const nx = over ? clamp((pointer.x / rect.width) * 2 - 1, -1, 1) : 0
      const ny = over ? clamp((pointer.y / rect.height) * 2 - 1, -1, 1) : 0
      const turn = { stiffness: 150, damping: 17 }
      stepSpring(m.rx, -ny * maxTilt, turn, dt)
      stepSpring(m.ry, nx * maxTilt, turn, dt)
      stepSpring(m.s, over ? scale : 1, { stiffness: 220, damping: 24 }, dt)
      stepSpring(m.g, over && glare ? 1 : 0, { stiffness: 120, damping: 22 }, dt)
      surface.style.transform = `rotateX(${m.rx.value.toFixed(3)}deg) rotateY(${m.ry.value.toFixed(3)}deg) scale(${m.s.value.toFixed(4)})`
      surface.style.setProperty("--tilt-glare-x", `${(((nx + 1) / 2) * 100).toFixed(1)}%`)
      surface.style.setProperty("--tilt-glare-y", `${(((ny + 1) / 2) * 100).toFixed(1)}%`)
      surface.style.setProperty("--tilt-glare", Math.max(0, m.g.value).toFixed(3))
      // Lit from above: the shadow slides away from the raised edge.
      surface.style.setProperty("--tilt-shadow-x", `${(-m.ry.value * 1.2).toFixed(2)}px`)
      surface.style.setProperty("--tilt-shadow-y", `${(10 + m.rx.value * 1.2).toFixed(2)}px`)
      return !(
        atRest(m.rx, -ny * maxTilt, 0.01) &&
        atRest(m.ry, nx * maxTilt, 0.01) &&
        atRest(m.s, over ? scale : 1, 0.0005) &&
        atRest(m.g, over && glare ? 1 : 0, 0.002)
      )
    },
    {
      enabled,
      measure: wrapperRef,
      // Flat again when it turns off.
      reset(surface) {
        surface.style.transform = ""
        surface.style.setProperty("--tilt-glare", "0")
        motion.current = { rx: spring(), ry: spring(), s: spring(1), g: spring() }
      },
    }
  )

  // Float children marked data-depth at their depth (set once, not per frame).
  React.useEffect(() => {
    const surface = frame.ref.current
    if (!surface) return
    surface.querySelectorAll<HTMLElement>("[data-depth]").forEach((element) => {
      element.style.transform = `translateZ(${Number(element.dataset.depth) || 0}px)`
    })
  })

  return { wrapperRef, surfaceRef: frame.ref, reducedMotion: frame.reducedMotion }
}
