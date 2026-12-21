"use client"

import * as React from "react"

import {
  atRest,
  spring,
  stepSpring,
} from "@/registry/fujin/lib/cursor-kit/motion"
import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/* Splitting off is slow and swings over once; melting in is quick. */
const OUT = { stiffness: 25, damping: 7.2 }
const IN = { stiffness: 169, damping: 18.2 }

/**
 * Moves a droplet out of the button and back. Sets `--out` on the node (0: one
 * body, 1: apart) and `--stretch`, how much its speed draws it out.
 */
export function useMelt(ref: React.RefObject<HTMLElement | null>, apart: boolean) {
  const reduced = useReducedMotion()
  const drop = React.useRef<ReturnType<typeof spring>>(null)

  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    const to = apart ? 1 : 0
    if (!drop.current) {
      drop.current = spring()
      drop.current.value = to
    }
    const s = drop.current
    const write = () => {
      node.style.setProperty("--out", s.value.toFixed(4))
      node.style.setProperty("--stretch", Math.min(0.16, Math.abs(s.velocity) * 0.025).toFixed(4))
    }
    if (reduced) {
      s.value = to
      s.velocity = 0
    }
    if (atRest(s, to, 0.001)) {
      s.value = to
      s.velocity = 0
      write()
      return
    }

    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      stepSpring(s, to, apart ? OUT : IN, dt)
      const still = atRest(s, to, 0.001)
      if (still) {
        s.value = to
        s.velocity = 0
      }
      write()
      if (!still) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [ref, apart, reduced])
}

/** The width of a label, kept up to date, for a box that eases to fit it. */
export function useLabelWidth() {
  const ref = React.useRef<HTMLSpanElement>(null)
  const [width, setWidth] = React.useState<number>()

  React.useEffect(() => {
    const label = ref.current
    if (!label) return
    const observer = new ResizeObserver(() => setWidth(label.offsetWidth))
    observer.observe(label)
    return () => observer.disconnect()
  }, [])

  return { ref, width }
}
