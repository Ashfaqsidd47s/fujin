"use client"

import * as React from "react"

import {
  growScreen,
  playHop,
  playKeyboardCall,
  playKeyLights,
} from "@/registry/fujin/lib/laptop-film/laptop-motion"

/**
 * Behaviour for `laptop-film`, with no markup.
 *
 * One clock (a ref and a frame loop) says which chapter is on and how far in
 * it is. A chapter is drawn fresh each time it starts (`take` changes, use
 * it as its key), so CSS animations inside it play from the top. It plays
 * while the screen is in view and stops when scrolled away. With reduced
 * motion it waits to be asked.
 *
 * Progress is written straight to the DOM each frame, not through state:
 * `--film-progress` (0 to 1, the current chapter) on the root and the time
 * text in `timeRef`.
 *
 * The Enter key: pressed (or the visitor's own Enter key while the laptop is
 * in view and nothing else has focus), the keys light up outwards from it,
 * the screen grows to fill the window, then `onEnter` runs.
 */

export type UseLaptopFilmOptions = {
  /** Number of chapters. */
  count: number
  /** Ms per chapter. */
  chapterDuration?: number
  /** Start playing when in view. Reduced motion never autoplays. */
  autoPlay?: boolean
  onChapterChange?: (index: number) => void
  /** Runs once the screen has grown to fill the window. Without it, `href` is followed. */
  onEnter?: () => void
  /** Followed after the Enter animation when there is no `onEnter`. */
  href?: string
  /** Let the visitor's own Enter key press it while the laptop is in view. */
  enterKey?: boolean
}

const REDUCE = "(prefers-reduced-motion: reduce)"

function useReducedMotion() {
  return React.useSyncExternalStore(
    (changed) => {
      const query = window.matchMedia(REDUCE)
      query.addEventListener("change", changed)
      return () => query.removeEventListener("change", changed)
    },
    () => window.matchMedia(REDUCE).matches,
    () => false
  )
}

/** "0:07" */
export const filmClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`

/** The keys light up, then the screen grows, then it is held a moment. */
const HOLD_MS = 260
/** If nothing has moved on by now, the inside view closes again. */
const CLOSE_AFTER_MS = 1600

export function useLaptopFilm({
  count,
  chapterDuration = 6000,
  autoPlay = true,
  onChapterChange,
  onEnter,
  href,
  enterKey = true,
}: UseLaptopFilmOptions) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const screenRef = React.useRef<HTMLDivElement>(null)
  const timeRef = React.useRef<HTMLSpanElement>(null)
  const deckRef = React.useRef<HTMLDivElement>(null)
  const insideRef = React.useRef<HTMLDivElement>(null)

  const reducedMotion = useReducedMotion()
  const [chapter, setChapter] = React.useState(0)
  const [take, setTake] = React.useState(0)
  /** What the visitor chose with the buttons: null until they press one. */
  const [choice, setChoice] = React.useState<"play" | "pause" | null>(null)
  const [inView, setInView] = React.useState(false)
  const [down, setDown] = React.useState(false)

  const playing =
    inView && (choice === "play" || (choice === null && autoPlay && !reducedMotion))
  const total = (count * chapterDuration) / 1000
  const now = React.useRef({ chapter: 0, ms: 0 })

  const changeRef = React.useRef(onChapterChange)
  const enterRef = React.useRef({ onEnter, href })
  React.useEffect(() => {
    changeRef.current = onChapterChange
    enterRef.current = { onEnter, href }
  })

  const paint = React.useCallback(() => {
    const { chapter: c, ms } = now.current
    rootRef.current?.style.setProperty(
      "--film-progress",
      (ms / chapterDuration).toFixed(4)
    )
    if (timeRef.current) {
      timeRef.current.textContent = `${filmClock((c * chapterDuration + ms) / 1000)} / ${filmClock(total)}`
    }
  }, [chapterDuration, total])

  const goTo = React.useCallback(
    (index: number) => {
      now.current = { chapter: index, ms: 0 }
      setChapter(index)
      setTake((t) => t + 1)
      changeRef.current?.(index)
      paint()
    },
    [paint]
  )

  React.useEffect(() => {
    const el = screenRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(!!entry?.isIntersecting),
      { threshold: 0.45 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // The clock.
  React.useEffect(() => {
    if (!playing) return
    let last = performance.now()
    let frame = 0
    const tick = (t: number) => {
      now.current.ms += Math.min(100, t - last)
      last = t
      if (now.current.ms >= chapterDuration) {
        goTo((now.current.chapter + 1) % count)
      } else {
        paint()
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, goTo, paint, chapterDuration, count])

  // Now and then the keys call to Enter, while it is in view.
  React.useEffect(() => {
    const el = deckRef.current
    if (!el || !inView || down || reducedMotion) return
    return playKeyboardCall(el)
  }, [inView, down, reducedMotion])

  // Something on the table was bumped (a spilled cup): the laptop jumps.
  React.useEffect(() => {
    const el = rootRef.current
    if (!el || reducedMotion) return
    const hop = () =>
      playHop(Array.from(el.querySelectorAll('[data-hop]')))
    el.addEventListener("fujin:bump", hop)
    return () => el.removeEventListener("fujin:bump", hop)
  }, [reducedMotion])

  const busy = React.useRef(false)
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  const close = React.useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    busy.current = false
    const inside = insideRef.current
    if (inside?.matches(":popover-open")) inside.hidePopover()
    setDown(false)
  }, [])
  React.useEffect(() => close, [close])

  const finish = React.useCallback(() => {
    const { onEnter: run, href: to } = enterRef.current
    if (run) run()
    else if (to) window.location.assign(to)
  }, [])

  const enter = React.useCallback(async () => {
    if (busy.current) return
    const deck = deckRef.current
    const screen = screenRef.current
    const inside = insideRef.current
    if (reducedMotion || !deck || !screen || !inside?.showPopover) {
      finish()
      return
    }
    busy.current = true
    setDown(true)
    await playKeyLights(deck)
    if (!busy.current) return
    inside.showPopover()
    await growScreen(inside, screen.getBoundingClientRect())
    if (!busy.current) return
    timers.current.push(
      setTimeout(() => {
        finish()
        // Still here (a client-side route, or no route at all): close it again.
        timers.current.push(setTimeout(close, CLOSE_AFTER_MS))
      }, HOLD_MS)
    )
  }, [reducedMotion, finish, close])

  // The visitor's own Enter key.
  React.useEffect(() => {
    if (!inView || !enterKey) return
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key !== "Enter" ||
        event.repeat ||
        event.defaultPrevented ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
      ) {
        return
      }
      const active = document.activeElement
      if (
        (active && active !== document.body) ||
        document.querySelector('dialog[open], [aria-modal="true"]')
      ) {
        return
      }
      event.preventDefault()
      void enter()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [inView, enterKey, enter])

  /** On the Enter key itself. Modified clicks on a link keep their meaning (new tab and so on). */
  const onEnterClick = (event: React.MouseEvent) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    void enter()
  }

  return {
    rootRef,
    screenRef,
    timeRef,
    deckRef,
    insideRef,
    chapter,
    take,
    playing,
    /** Paused by the visitor, not just out of view. */
    paused: choice === "pause",
    inView,
    down,
    total,
    reducedMotion,
    toggle: () => setChoice(playing ? "pause" : "play"),
    /** Jumps to a chapter and plays it. */
    pick: (index: number) => {
      goTo(index)
      setChoice("play")
    },
    restart: () => {
      goTo(0)
      setChoice("play")
    },
    enter,
    onEnterClick,
    close,
  }
}
