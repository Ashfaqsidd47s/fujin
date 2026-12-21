"use client"

import * as React from "react"

import { atRest, spring, stepSpring } from "@/registry/fujin/lib/cursor-kit/motion"
import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * Player icons that move like the system ones: play folds into pause, and
 * the skip arrows step along by one.
 */

/* Two four-cornered halves each, on a 24px grid. Rounded by their stroke. */
const PLAY = [
  [7, 5, 13, 8.5, 13, 15.5, 7, 19],
  [13, 8.5, 19, 12, 19, 12, 13, 15.5],
]
const PAUSE = [
  [6.5, 5.5, 8.5, 5.5, 8.5, 18.5, 6.5, 18.5],
  [15.5, 5.5, 17.5, 5.5, 17.5, 18.5, 15.5, 18.5],
]
const FOLD = { stiffness: 420, damping: 27 }

/** The icon as path data: 0 is play, 1 is pause, anything between is a mix. */
export function playPausePath(t: number) {
  return PLAY.map((half, h) => {
    const at = half.map((from, i) => (from + (PAUSE[h]![i]! - from) * t).toFixed(2))
    return `M${at[0]} ${at[1]}L${at[2]} ${at[3]}L${at[4]} ${at[5]}L${at[6]} ${at[7]}Z`
  }).join("")
}

/** Folds the path at `ref` between play and pause. */
export function usePlayPause(playing: boolean) {
  const ref = React.useRef<SVGPathElement>(null)
  const fold = React.useRef(spring(playing ? 1 : 0))
  const reducedMotion = useReducedMotion()

  React.useLayoutEffect(() => {
    const at = fold.current
    const to = playing ? 1 : 0
    const write = () => ref.current?.setAttribute("d", playPausePath(at.value))
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      stepSpring(at, to, FOLD, Math.min(0.05, Math.max(0.001, (now - last) / 1000)))
      last = now
      const done = atRest(at, to, 0.004)
      if (done) Object.assign(at, spring(to))
      write()
      if (!done) frame = requestAnimationFrame(tick)
    }
    if (reducedMotion) {
      Object.assign(at, spring(to))
      write()
    } else if (at.value !== to) {
      frame = requestAnimationFrame(tick)
    } else {
      write()
    }
    return () => cancelAnimationFrame(frame)
  }, [playing, reducedMotion])

  return ref
}

/* Px one arrow steps, on the icon's 24px grid. */
export const SKIP_STEP = 9.5

/**
 * Steps the three arrows inside `ref` along by one: the first grows in, the
 * second moves up, the last shrinks away. It ends as it began, so it can be
 * played again and again.
 */
export function useSkipStep() {
  const ref = React.useRef<SVGGElement>(null)
  const reducedMotion = useReducedMotion()
  const play = React.useCallback(() => {
    if (reducedMotion || !ref.current) return
    const steps = [
      [{ transform: "scale(0)" }, { transform: "scale(1)" }],
      [{ transform: "translateX(0)" }, { transform: `translateX(${SKIP_STEP}px)` }],
      [{ transform: "scale(1)" }, { transform: "scale(0)" }],
    ]
    Array.from(ref.current.children).forEach((arrow, i) => {
      arrow.getAnimations().forEach((animation) => animation.cancel())
      arrow.animate(steps[i]!, { duration: 340, easing: "cubic-bezier(0.3, 1.3, 0.5, 1)" })
    })
  }, [reducedMotion])
  return { ref, play }
}
