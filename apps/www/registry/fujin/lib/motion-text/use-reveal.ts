"use client"

import * as React from "react"

import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

export type RevealOptions = {
  /** "view": the first time it scrolls into view. "mount": straight away. */
  trigger?: "view" | "mount"
  /** Ms before the first piece. */
  delay?: number
  /** Ms between pieces. */
  stagger?: number
  /** Ms each piece takes. */
  duration?: number
  /** Px of blur each piece starts with. 0 for none. */
  blur?: number
  enabled?: boolean
}

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"

/**
 * Reveals the `[data-piece]` elements inside the ref, in order: each fades
 * in, rises and sharpens. Pieces are hidden before the first paint, so
 * nothing flashes; with reduced motion they simply show.
 */
export function useReveal<T extends HTMLElement>({
  trigger = "view",
  delay = 0,
  stagger = 40,
  duration = 800,
  blur = 8,
  enabled = true,
}: RevealOptions = {}) {
  const ref = React.useRef<T>(null)
  const reducedMotion = useReducedMotion()

  React.useLayoutEffect(() => {
    const root = ref.current
    if (!root || !enabled || reducedMotion) return
    const pieces = Array.from(root.querySelectorAll<HTMLElement>("[data-piece]"))
    const animations: Animation[] = []
    for (const piece of pieces) piece.style.opacity = "0"

    const play = () => {
      pieces.forEach((piece, i) => {
        piece.style.opacity = ""
        animations.push(
          piece.animate(
            [
              { opacity: 0, transform: "translateY(0.4em)", filter: `blur(${blur}px)` },
              { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
            ],
            { duration, delay: delay + i * stagger, easing: EASE, fill: "backwards" }
          )
        )
      })
    }

    let observer: IntersectionObserver | undefined
    if (trigger === "mount") play()
    else {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return
          observer?.disconnect()
          play()
        },
        { threshold: 0.2 }
      )
      observer.observe(root)
    }

    return () => {
      observer?.disconnect()
      for (const animation of animations) animation.cancel()
      for (const piece of pieces) piece.style.opacity = ""
    }
  }, [trigger, delay, stagger, duration, blur, enabled, reducedMotion])

  return { ref, reducedMotion }
}
