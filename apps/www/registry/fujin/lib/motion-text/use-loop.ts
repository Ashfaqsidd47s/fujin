"use client"

import * as React from "react"

import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/**
 * Plays `keyframes` on the ref's element forever (Web Animations), and
 * stops with reduced motion. For shines, orbits and other ambient loops
 * that need no CSS keyframes in your stylesheet.
 */
export function useLoop<T extends Element>(
  keyframes: Keyframe[],
  { duration = 3000, easing = "linear", delay = 0, enabled = true } = {}
) {
  const ref = React.useRef<T>(null)
  const reducedMotion = useReducedMotion()
  const frames = JSON.stringify(keyframes)

  React.useEffect(() => {
    const element = ref.current
    if (!element || !enabled || reducedMotion) return
    const animation = element.animate(JSON.parse(frames) as Keyframe[], {
      duration,
      easing,
      delay,
      iterations: Infinity,
    })
    return () => animation.cancel()
  }, [frames, duration, easing, delay, enabled, reducedMotion])

  return { ref, reducedMotion }
}
