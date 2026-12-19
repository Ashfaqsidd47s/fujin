"use client"

import * as React from "react"

/**
 * Behaviour for `video-background`, with no markup:
 *
 * - Plays muted, looped and inline, so browsers allow it to autoplay.
 * - Pauses while it is off screen and plays again when it comes back, so a
 *   background nobody sees costs no battery.
 * - With reduced motion it waits on its first frame (or the poster) until the
 *   visitor presses play.
 * - `toggle` pauses and plays it for good, whatever the above says.
 * - Parallax: the video drifts toward the mouse or pen over its parent, eased
 *   every frame, and settles back when the pointer leaves. Written to
 *   `--video-x` / `--video-y` (-1 to 1) on the root; never on touch or with
 *   reduced motion.
 * - Fades in once its first frame is ready, unless a poster is already
 *   showing. If the video cannot play, `failed` turns true.
 */

export type UseVideoBackgroundOptions = {
  /** A poster is shown until the video can play, so there is no fade. */
  hasPoster?: boolean
  /** Pause while off screen. */
  pauseOffscreen?: boolean
  /** Drift toward the pointer. */
  parallax?: boolean
}

type Choice = "auto" | "play" | "pause"

const REDUCE = "(prefers-reduced-motion: reduce)"
const EASE = 0.08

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

export function useVideoBackground({
  hasPoster = false,
  pauseOffscreen = true,
  parallax = true,
}: UseVideoBackgroundOptions = {}) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const reducedMotion = useReducedMotion()
  const [failed, setFailed] = React.useState(false)
  const [onScreen, setOnScreen] = React.useState(true)
  const [choice, setChoice] = React.useState<Choice>("auto")
  const [playing, setPlaying] = React.useState(false)

  React.useEffect(() => {
    const video = videoRef.current
    if (!video || !pauseOffscreen) return
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(!!entry?.isIntersecting)
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [pauseOffscreen])

  // Failure. When every <source> fails, the error fires on the last <source>,
  // not on the video, and it does not bubble: listen in the capture phase.
  // It can also fail before hydration, with no listener attached yet: then
  // run source selection again.
  React.useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const onError = (event: Event) => {
      const last = video.querySelector("source:last-of-type")
      if (event.target === video || event.target === last) setFailed(true)
    }
    const sync = () => setPlaying(!video.paused)
    video.addEventListener("error", onError, true)
    video.addEventListener("play", sync)
    video.addEventListener("pause", sync)
    if (
      video.error ||
      (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE &&
        video.readyState === HTMLMediaElement.HAVE_NOTHING)
    ) {
      video.load()
    }
    sync()
    return () => {
      video.removeEventListener("error", onError, true)
      video.removeEventListener("play", sync)
      video.removeEventListener("pause", sync)
    }
  }, [])

  // Plays only when it should.
  const shouldPlay =
    choice === "pause"
      ? false
      : choice === "play"
        ? onScreen
        : onScreen && !reducedMotion
  React.useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (shouldPlay) {
      // Autoplay can still be refused (data saver, low power): it then stays on its first frame.
      void video.play().catch(() => {})
    } else {
      video.pause()
      if (reducedMotion && choice === "auto") video.currentTime = 0
    }
  }, [shouldPlay, reducedMotion, choice])

  // Parallax, eased toward the pointer every frame while it moves.
  React.useEffect(() => {
    const root = rootRef.current
    const host = root?.parentElement
    if (!root || !host || !parallax || reducedMotion) return
    let x = 0
    let y = 0
    let toX = 0
    let toY = 0
    let frame = 0
    const step = () => {
      x += (toX - x) * EASE
      y += (toY - y) * EASE
      root.style.setProperty("--video-x", x.toFixed(4))
      root.style.setProperty("--video-y", y.toFixed(4))
      frame =
        Math.abs(toX - x) + Math.abs(toY - y) > 0.001
          ? requestAnimationFrame(step)
          : 0
    }
    const aim = (nextX: number, nextY: number) => {
      toX = nextX
      toY = nextY
      if (!frame) frame = requestAnimationFrame(step)
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      const box = host.getBoundingClientRect()
      aim(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        ((event.clientY - box.top) / box.height) * 2 - 1
      )
    }
    const onLeave = () => aim(0, 0)
    host.addEventListener("pointermove", onMove)
    host.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      host.removeEventListener("pointermove", onMove)
      host.removeEventListener("pointerleave", onLeave)
      root.style.removeProperty("--video-x")
      root.style.removeProperty("--video-y")
    }
  }, [parallax, reducedMotion])

  const faded = React.useRef(false)
  const onLoadedData = () => {
    const video = videoRef.current
    if (!video || faded.current || hasPoster || reducedMotion) return
    faded.current = true
    if (typeof video.animate === "function") {
      video.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 1200,
        easing: "ease-out",
      })
    }
  }

  return {
    rootRef,
    videoRef,
    reducedMotion,
    failed,
    playing,
    /** Pause or play for good. */
    toggle: () => setChoice(playing ? "pause" : "play"),
    videoHandlers: { onLoadedData },
  }
}
