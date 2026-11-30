"use client"

import * as React from "react"

/*
 * Prev/next paging for a scroll-snap rail that survives fast clicking.
 * `scrollBy` measures from wherever a smooth scroll has got to, so two quick
 * clicks would land one page short. This remembers where the last click was
 * heading and pages on from there until the scroll settles.
 */
export function useRailPaging<T extends HTMLElement>(
  ref: React.RefObject<T | null>
) {
  const target = React.useRef<number | null>(null)
  const settle = React.useRef(0)

  React.useEffect(() => {
    const scroller = ref.current
    if (!scroller) return
    const clear = () => {
      target.current = null
    }
    scroller.addEventListener("scrollend", clear)
    // A swipe or wheel takes over from any pending button target.
    scroller.addEventListener("pointerdown", clear)
    scroller.addEventListener("wheel", clear, { passive: true })
    return () => {
      scroller.removeEventListener("scrollend", clear)
      scroller.removeEventListener("pointerdown", clear)
      scroller.removeEventListener("wheel", clear)
      window.clearTimeout(settle.current)
    }
  }, [ref])

  return React.useCallback(
    (direction: 1 | -1) => {
      const scroller = ref.current
      if (!scroller) return
      const max = scroller.scrollWidth - scroller.clientWidth
      const from = target.current ?? scroller.scrollLeft
      const to = Math.max(
        0,
        Math.min(max, from + direction * scroller.clientWidth * 0.9)
      )
      target.current = to
      // Browsers without `scrollend` still let go of the target.
      window.clearTimeout(settle.current)
      settle.current = window.setTimeout(() => {
        target.current = null
      }, 800)
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      scroller.scrollTo({ left: to, behavior: reduced ? "auto" : "smooth" })
    },
    [ref]
  )
}
