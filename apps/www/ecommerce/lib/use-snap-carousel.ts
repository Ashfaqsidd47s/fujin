"use client"

import * as React from "react"

type SnapCarouselState = {
  /** Index of the slide closest to the start edge. */
  index: number
  /** Number of slides (direct children of the scroller). */
  count: number
  canPrev: boolean
  canNext: boolean
}

const initialState: SnapCarouselState = {
  index: 0,
  count: 0,
  canPrev: false,
  canNext: false,
}

/*
 * Behaviour for a CSS scroll-snap carousel. The browser does the scrolling
 * (so touch, trackpad and keyboard all work natively); this only reads the
 * position and offers prev/next/goTo for buttons and dots.
 *
 * Put `ref` on the scroll container. Its direct children are the slides.
 *
 *   <div ref={carousel.ref} className="flex snap-x snap-mandatory overflow-x-auto">
 */
export function useSnapCarousel<T extends HTMLElement = HTMLDivElement>() {
  const ref = React.useRef<T | null>(null)
  // Where the last button-driven scroll is heading. A second press before a
  // smooth scroll has finished pages on from there, not from wherever the
  // scroller happens to be mid-flight (which would land a page short).
  const pendingLeft = React.useRef<number | null>(null)
  const [state, setState] = React.useState(initialState)

  const measure = React.useCallback(() => {
    const scroller = ref.current
    if (!scroller) return
    const slides = Array.from(scroller.children) as HTMLElement[]
    const start = scroller.scrollLeft
    const max = scroller.scrollWidth - scroller.clientWidth
    const origin = slides[0]?.offsetLeft ?? 0

    let index = 0
    let nearest = Number.POSITIVE_INFINITY
    slides.forEach((slide, position) => {
      const distance = Math.abs(slide.offsetLeft - origin - start)
      if (distance < nearest) {
        nearest = distance
        index = position
      }
    })

    const next: SnapCarouselState = {
      index,
      count: slides.length,
      canPrev: start > 1,
      canNext: start < max - 1,
    }
    setState((current) =>
      current.index === next.index &&
      current.count === next.count &&
      current.canPrev === next.canPrev &&
      current.canNext === next.canNext
        ? current
        : next
    )
  }, [])

  React.useEffect(() => {
    const scroller = ref.current
    if (!scroller) return

    let frame = 0
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }

    // Once the scroll settles, or the shopper takes over by hand, the
    // pending target no longer applies.
    const settle = () => {
      pendingLeft.current = null
    }

    schedule()
    scroller.addEventListener("scroll", schedule, { passive: true })
    scroller.addEventListener("scrollend", settle)
    scroller.addEventListener("wheel", settle, { passive: true })
    scroller.addEventListener("touchstart", settle, { passive: true })
    const observer = new ResizeObserver(schedule)
    observer.observe(scroller)
    for (const slide of Array.from(scroller.children)) observer.observe(slide)

    return () => {
      cancelAnimationFrame(frame)
      scroller.removeEventListener("scroll", schedule)
      scroller.removeEventListener("scrollend", settle)
      scroller.removeEventListener("wheel", settle)
      scroller.removeEventListener("touchstart", settle)
      observer.disconnect()
    }
  }, [measure])

  const scrollToLeft = React.useCallback((left: number) => {
    const scroller = ref.current
    if (!scroller) return
    const max = scroller.scrollWidth - scroller.clientWidth
    const target = Math.max(0, Math.min(left, max))
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    pendingLeft.current = reduced ? null : target
    scroller.scrollTo({ left: target, behavior: reduced ? "auto" : "smooth" })
  }, [])

  const goTo = React.useCallback(
    (index: number) => {
      const scroller = ref.current
      if (!scroller) return
      const slides = Array.from(scroller.children) as HTMLElement[]
      const target = slides[Math.max(0, Math.min(index, slides.length - 1))]
      if (!target) return
      const origin = slides[0]?.offsetLeft ?? 0
      scrollToLeft(target.offsetLeft - origin)
    },
    [scrollToLeft]
  )

  /**
   * Scrolls by one viewport of slides, so a 4-up row pages by four. For a
   * carousel that shows one slide at a time, step with `goTo` instead.
   */
  const page = React.useCallback(
    (direction: 1 | -1) => {
      const scroller = ref.current
      if (!scroller) return
      const from = pendingLeft.current ?? scroller.scrollLeft
      scrollToLeft(from + direction * scroller.clientWidth * 0.9)
    },
    [scrollToLeft]
  )

  const prev = React.useCallback(() => page(-1), [page])
  const next = React.useCallback(() => page(1), [page])

  return { ref, ...state, goTo, prev, next }
}
