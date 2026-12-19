"use client"

import * as React from "react"

import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * A colour wash: a new layer of colour that grows as a circle from a point
 * until it covers its host, then the layers under it are dropped. Washes can
 * overlap; each lands on top of the last.
 */

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"

export function useJellyWash<T extends HTMLElement>({ duration = 950 } = {}) {
  const ref = React.useRef<T>(null)

  const wash = React.useCallback(
    (color: string, x: number, y: number) => {
      const host = ref.current
      if (!host) return
      const { width, height } = host.getBoundingClientRect()
      const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 2
      const layer = document.createElement("div")
      layer.setAttribute("aria-hidden", "true")
      layer.dataset.slot = "jelly-wash-layer"
      layer.style.position = "absolute"
      layer.style.inset = "0"
      layer.style.background = color
      host.appendChild(layer)
      const animation = layer.animate(
        [
          { clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(${reach}px at ${x}px ${y}px)` },
        ],
        { duration, easing: EASE, fill: "forwards" }
      )
      animation.finished
        .then(() => {
          // Covered: everything under this layer is hidden now.
          while (layer.previousElementSibling) layer.previousElementSibling.remove()
          layer.style.clipPath = "none"
          animation.cancel()
        })
        .catch(() => {})
    },
    [duration]
  )

  return { ref, wash }
}

/*
 * Plays a soft rise-in on the element whenever `key` changes (not on mount):
 * it lifts out of a blur, the way a new flavour name lands.
 */
export function useSwapIn<T extends HTMLElement>(key: unknown, { duration = 900 } = {}) {
  const ref = React.useRef<T>(null)
  const shown = React.useRef(key)
  const reducedMotion = useReducedMotion()

  React.useEffect(() => {
    if (shown.current === key) return
    shown.current = key
    const element = ref.current
    if (!element || reducedMotion) return
    const animation = element.animate(
      [
        { opacity: 0, transform: "translateY(22%) scale(0.97)", filter: "blur(14px)" },
        { opacity: 1, transform: "none", filter: "blur(0px)" },
      ],
      { duration, easing: EASE }
    )
    return () => animation.cancel()
  }, [key, duration, reducedMotion])

  return ref
}

/*
 * A jelly wobble on the element whenever `key` changes (not on mount):
 * squashed wide, stretched tall, then settling, like a poked gummy.
 */
export function useJiggle<T extends HTMLElement>(key: unknown, { duration = 800 } = {}) {
  const ref = React.useRef<T>(null)
  const shown = React.useRef(key)
  const reducedMotion = useReducedMotion()

  React.useEffect(() => {
    if (shown.current === key) return
    shown.current = key
    const element = ref.current
    if (!element || reducedMotion) return
    const animation = element.animate(
      [
        { scale: "1 1" },
        { scale: "1.1 0.88", offset: 0.18 },
        { scale: "0.94 1.07", offset: 0.4 },
        { scale: "1.03 0.97", offset: 0.62 },
        { scale: "0.99 1.01", offset: 0.82 },
        { scale: "1 1" },
      ],
      { duration, easing: "ease-out" }
    )
    return () => animation.cancel()
  }, [key, duration, reducedMotion])

  return ref
}
