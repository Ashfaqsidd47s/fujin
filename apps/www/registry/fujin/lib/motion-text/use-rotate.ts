"use client"

import * as React from "react"

import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/* A soft, settling ease: quick to start, long to land. */
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"
const LEAVE = "cubic-bezier(0.7, 0, 0.84, 0)"

/** Ms the box takes to ease to a new word's width. Match it in CSS. */
export const ROTATE_WIDTH_MS = 700

/**
 * Steps through `count` words every `interval` ms. Returns the current and
 * the previous index, and refs for the box, the incoming and the outgoing
 * word. The old letters lift away and blur out; the new ones rise in from a
 * blur, overlapping them, while the box eases to the new width so the words
 * around it glide rather than jump. With `delay`, the first word flows in
 * the same way after that many ms, and the cycle starts after it.
 */
export function useRotate({
  count,
  interval = 2600,
  stagger = 30,
  delay,
  enabled = true,
}: {
  count: number
  interval?: number
  stagger?: number
  /** Ms before the first word flows in. Leave out to show it at once. */
  delay?: number
  enabled?: boolean
}) {
  const reducedMotion = useReducedMotion()
  const [step, setStep] = React.useState({ index: 0, previous: -1 })
  const boxRef = React.useRef<HTMLSpanElement>(null)
  const inRef = React.useRef<HTMLSpanElement>(null)
  const outRef = React.useRef<HTMLSpanElement>(null)
  const moving = enabled && !reducedMotion
  const running = moving && count > 1

  React.useEffect(() => {
    if (!running) return
    let timer = 0
    const start = window.setTimeout(() => {
      timer = window.setInterval(
        () => setStep(({ index }) => ({ index: (index + 1) % count, previous: index })),
        interval
      )
    }, delay ?? 0)
    return () => {
      clearTimeout(start)
      clearInterval(timer)
    }
  }, [running, count, interval, delay])

  React.useLayoutEffect(() => {
    const box = boxRef.current
    const incoming = inRef.current
    if (!box || !incoming) return
    box.style.width = `${incoming.offsetWidth}px`
    const first = step.previous < 0
    if (!moving || (first && delay === undefined)) return

    const animations: Animation[] = []
    const letters = (el: HTMLElement | null) =>
      el ? Array.from(el.querySelectorAll<HTMLElement>("[data-letter]")) : []
    letters(outRef.current).forEach((letter, i) => {
      animations.push(
        letter.animate(
          [
            { transform: "translateY(0)", opacity: 1, filter: "blur(0px)" },
            { transform: "translateY(-55%)", opacity: 0, filter: "blur(6px)" },
          ],
          { duration: 380, delay: i * (stagger * 0.6), easing: LEAVE, fill: "forwards" }
        )
      )
    })
    letters(incoming).forEach((letter, i) => {
      animations.push(
        letter.animate(
          [
            { transform: "translateY(60%)", opacity: 0, filter: "blur(8px)" },
            { transform: "translateY(0)", opacity: 1, filter: "blur(0px)" },
          ],
          {
            duration: 750,
            delay: (first ? (delay ?? 0) : 140) + i * stagger,
            easing: EASE,
            fill: "backwards",
          }
        )
      )
    })
    return () => {
      for (const animation of animations) animation.cancel()
    }
  }, [step, moving, stagger, delay])

  return { ...step, boxRef, inRef, outRef, reducedMotion }
}
