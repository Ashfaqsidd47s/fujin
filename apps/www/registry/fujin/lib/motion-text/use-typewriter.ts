"use client"

import * as React from "react"

import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

export type TypewriterOptions = {
  /** Ms per character typed (it varies a little, like a person). */
  typeSpeed?: number
  /** Ms per character deleted. */
  deleteSpeed?: number
  /** Ms a finished line stays before it's deleted. */
  pause?: number
  /** Ms before the first character. */
  delay?: number
  /** Start over after the last line. Off: the last line stays. */
  loop?: boolean
  /** "view": when first seen. "mount": straight away. */
  trigger?: "view" | "mount"
  enabled?: boolean
}

const BREATH = /[,.!?;:—–]/

/**
 * Types `lines` into the ref's element one character at a time, holds each
 * finished line, deletes it and types the next. A beat longer after
 * punctuation, a little uneven in between. Writes the DOM directly, so React
 * doesn't re-render per character.
 */
export function useTypewriter<T extends HTMLElement>(
  lines: string[],
  {
    typeSpeed = 48,
    deleteSpeed = 22,
    pause = 2200,
    delay = 0,
    loop = true,
    trigger = "view",
    enabled = true,
  }: TypewriterOptions = {}
) {
  const ref = React.useRef<T>(null)
  const reducedMotion = useReducedMotion()
  const key = lines.join("\u0000")

  React.useEffect(() => {
    const element = ref.current
    const list = key.split("\u0000").map((line) => Array.from(line))
    if (!element || !enabled || reducedMotion || !list[0]?.length) return
    let timer = 0
    let line = 0
    let shown = 0
    let deleting = false

    const tick = () => {
      const chars = list[line] ?? []
      if (!deleting) {
        shown += 1
        element.textContent = chars.slice(0, shown).join("")
        if (shown >= chars.length) {
          if (!loop && line === list.length - 1) return
          deleting = true
          timer = window.setTimeout(tick, pause)
          return
        }
        const breath = BREATH.test(chars[shown - 1] ?? "") ? typeSpeed * 5 : 0
        timer = window.setTimeout(tick, typeSpeed * (0.55 + Math.random() * 0.9) + breath)
      } else {
        shown -= 1
        element.textContent = chars.slice(0, shown).join("")
        if (shown <= 0) {
          deleting = false
          line = (line + 1) % list.length
          timer = window.setTimeout(tick, typeSpeed * 7)
          return
        }
        timer = window.setTimeout(tick, deleteSpeed)
      }
    }

    const start = () => {
      element.textContent = ""
      timer = window.setTimeout(tick, delay)
    }
    let observer: IntersectionObserver | undefined
    if (trigger === "mount") start()
    else {
      element.textContent = ""
      observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer?.disconnect()
        start()
      })
      observer.observe(element)
    }

    return () => {
      observer?.disconnect()
      clearTimeout(timer)
      element.textContent = list[0]?.join("") ?? ""
    }
  }, [key, typeSpeed, deleteSpeed, pause, delay, loop, trigger, enabled, reducedMotion])

  return { ref, reducedMotion }
}
