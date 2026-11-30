"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"

import type { Story } from "./data"

/** How long a still slide stays up while playing. */
export const IMAGE_SLIDE_MS = 5000

/** Whether the document is visible; playback holds in background tabs. */
export function usePageVisible() {
  return React.useSyncExternalStore(
    (notify) => {
      document.addEventListener("visibilitychange", notify)
      return () => document.removeEventListener("visibilitychange", notify)
    },
    () => document.visibilityState === "visible",
    () => true
  )
}

type Position = { story: number; slide: number }

/*
 * Where a set of stories is and whether it is moving.
 *
 * Playing is the default, except under reduced motion, where nothing
 * advances until the shopper presses play themselves. Holding (a long press
 * on the stage), a hidden tab or the caller's `active: false` pause it
 * without changing the shopper's choice.
 *
 * Changes the shopper makes are flagged `announce`, so a live region can
 * read them out; the timer's own advances are not announced.
 */
export function useStoryPlayer({
  stories,
  active = true,
  initialStory = 0,
  onFinish,
}: {
  stories: Story[]
  active?: boolean
  initialStory?: number
  /** Called when the last slide of the last story ends or is skipped. */
  onFinish?: () => void
}) {
  const reducedMotion = useReducedMotion()
  const visible = usePageVisible()
  const [position, setPosition] = React.useState<Position>({
    story: initialStory,
    slide: 0,
  })
  // Bumped to restart the current slide's timer without moving.
  const [restart, setRestart] = React.useState(0)
  const [choice, setChoice] = React.useState<"playing" | "paused" | null>(null)
  const [held, setHeld] = React.useState(false)
  const [announce, setAnnounce] = React.useState(false)

  const playing =
    (choice ?? (reducedMotion ? "paused" : "playing")) === "playing"
  const running = active && playing && !held && visible

  const story = stories[position.story]
  const slide = story?.slides[position.slide]

  const step = (delta: 1 | -1, user: boolean) => {
    setAnnounce(user)
    if (!story) return
    if (delta === 1) {
      if (position.slide + 1 < story.slides.length) {
        setPosition({ story: position.story, slide: position.slide + 1 })
      } else if (position.story + 1 < stories.length) {
        setPosition({ story: position.story + 1, slide: 0 })
      } else {
        onFinish?.()
      }
      return
    }
    if (position.slide > 0) {
      setPosition({ story: position.story, slide: position.slide - 1 })
    } else if (position.story > 0) {
      setPosition({ story: position.story - 1, slide: 0 })
    } else {
      setRestart((current) => current + 1)
    }
  }

  const goToStory = (index: number, user = true) => {
    setAnnounce(user)
    if (index < 0) {
      setPosition({ story: 0, slide: 0 })
      setRestart((current) => current + 1)
    } else if (index >= stories.length) {
      onFinish?.()
    } else {
      setPosition({ story: index, slide: 0 })
      setRestart((current) => current + 1)
    }
  }

  return {
    position,
    story,
    slide,
    /** Changes whenever the current slide (re)starts. */
    slideKey: `${position.story}-${position.slide}-${restart}`,
    playing,
    held,
    running,
    announce,
    next: () => step(1, true),
    prev: () => step(-1, true),
    /** The timer's advance: not a shopper's action, so not announced. */
    advance: () => step(1, false),
    nextStory: () => goToStory(position.story + 1),
    prevStory: () => goToStory(position.story - 1),
    goToStory,
    togglePlaying: () => setChoice(playing ? "paused" : "playing"),
    setHeld,
  }
}

/*
 * Drives the progress bar of the current slide and advances when it fills.
 *
 * A still slide is timed by a Web Animation on the bar itself: pausing the
 * animation pauses the story at exactly that point, and its `finish` event
 * moves on. A video slide is timed by the video: the bar follows
 * `currentTime` and the story moves on when the clip ends.
 *
 * Put `fillRef` on the current slide's bar fill and `videoRef` on the
 * current video, if there is one.
 */
export function useSlideTimer({
  slideKey,
  kind,
  running,
  onComplete,
}: {
  slideKey: string
  kind: "image" | "video" | undefined
  running: boolean
  onComplete: () => void
}) {
  const fillRef = React.useRef<HTMLSpanElement | null>(null)
  const videoRef = React.useRef<HTMLVideoElement | null>(null)
  const animationRef = React.useRef<Animation | null>(null)
  const completeRef = React.useRef(onComplete)

  React.useEffect(() => {
    completeRef.current = onComplete
  })

  React.useEffect(() => {
    if (kind !== "image") return
    const fill = fillRef.current
    if (!fill) return
    // `scale`, not `transform`: the resting state is a Tailwind `scale-x-*`
    // class, and the animation must replace it rather than multiply it.
    const animation = fill.animate([{ scale: "0 1" }, { scale: "1 1" }], {
      duration: IMAGE_SLIDE_MS,
      easing: "linear",
      fill: "forwards",
    })
    animation.pause()
    animation.onfinish = () => completeRef.current()
    animationRef.current = animation
    return () => {
      animation.onfinish = null
      animation.cancel()
      animationRef.current = null
    }
  }, [slideKey, kind])

  React.useEffect(() => {
    if (kind !== "video") return
    const video = videoRef.current
    const fill = fillRef.current
    if (!video) return
    video.currentTime = 0
    let frame = 0
    const tick = () => {
      if (fill && video.duration) {
        fill.style.scale = `${Math.min(1, video.currentTime / video.duration)} 1`
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const ended = () => completeRef.current()
    video.addEventListener("ended", ended)
    return () => {
      cancelAnimationFrame(frame)
      video.removeEventListener("ended", ended)
      if (fill) fill.style.scale = ""
    }
  }, [slideKey, kind])

  React.useEffect(() => {
    if (kind === "image") {
      const animation = animationRef.current
      if (!animation) return
      if (running) animation.play()
      else animation.pause()
      return
    }
    const video = videoRef.current
    if (!video) return
    // Autoplay can be refused (data saver, policy); the poster stays up and
    // the shopper can still step on.
    if (running) void video.play().catch(() => undefined)
    else video.pause()
  }, [running, slideKey, kind])

  return { fillRef, videoRef }
}

/*
 * Press and hold pauses; a short press is a tap and goes through to the tap
 * zone underneath. The click that ends a hold is swallowed, so letting go
 * does not also skip a slide.
 */
export function useHoldToPause(setHeld: (held: boolean) => void) {
  const pressedAt = React.useRef<number | null>(null)
  const swallowClick = React.useRef(false)

  const release = (event: React.PointerEvent) => {
    if (pressedAt.current === null) return
    swallowClick.current = event.timeStamp - pressedAt.current > 250
    pressedAt.current = null
    setHeld(false)
  }

  return {
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button !== 0) return
      pressedAt.current = event.timeStamp
      swallowClick.current = false
      setHeld(true)
    },
    onPointerUp: release,
    onPointerCancel: release,
    onPointerLeave: release,
    onClickCapture: (event: React.MouseEvent) => {
      if (!swallowClick.current) return
      swallowClick.current = false
      event.preventDefault()
      event.stopPropagation()
    },
    // A long press on touch would otherwise open the image menu.
    onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
  }
}
