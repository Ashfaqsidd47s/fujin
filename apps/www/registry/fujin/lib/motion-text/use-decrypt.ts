"use client"

import * as React from "react"

import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>"

export type DecryptOptions = {
  /** "view": when first seen. "mount": straight away. "hover": each time it's pointed at (and on view). */
  trigger?: "view" | "mount" | "hover"
  /** Ms per character resolved. */
  speed?: number
  /** Ms before it starts. */
  delay?: number
  /** Characters to scramble with. */
  glyphs?: string
  enabled?: boolean
}

/**
 * Writes `text` into the ref's element as scrambled glyphs that resolve,
 * left to right, into the real characters. Spaces and punctuation stay put.
 * Writes the DOM directly, so React doesn't re-render per frame.
 */
export function useDecrypt<T extends HTMLElement>(
  text: string,
  { trigger = "view", speed = 32, delay = 0, glyphs = GLYPHS, enabled = true }: DecryptOptions = {}
) {
  const ref = React.useRef<T>(null)
  const reducedMotion = useReducedMotion()

  React.useEffect(() => {
    const element = ref.current
    if (!element || !enabled || reducedMotion) return
    let frame = 0
    let timer = 0
    const scramble = (resolved: number) =>
      Array.from(text)
        .map((char, i) =>
          i < resolved || !/[\p{L}\p{N}]/u.test(char)
            ? char
            : glyphs[Math.floor(Math.random() * glyphs.length)]
        )
        .join("")

    const run = () => {
      cancelAnimationFrame(frame)
      const start = performance.now()
      const step = (now: number) => {
        const resolved = Math.floor((now - start) / speed)
        element.textContent = scramble(resolved)
        if (resolved < text.length) frame = requestAnimationFrame(step)
        else element.textContent = text
      }
      frame = requestAnimationFrame(step)
    }
    const later = () => {
      element.textContent = scramble(0)
      timer = window.setTimeout(run, delay)
    }

    let observer: IntersectionObserver | undefined
    if (trigger === "mount") later()
    else {
      element.textContent = scramble(0)
      observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer?.disconnect()
        later()
      })
      observer.observe(element)
    }
    const hover = trigger === "hover" ? run : undefined
    if (hover) element.addEventListener("pointerenter", hover)

    return () => {
      observer?.disconnect()
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      if (hover) element.removeEventListener("pointerenter", hover)
      element.textContent = text
    }
  }, [text, trigger, speed, delay, glyphs, enabled, reducedMotion])

  return { ref, reducedMotion }
}
