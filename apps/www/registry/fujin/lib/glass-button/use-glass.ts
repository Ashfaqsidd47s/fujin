"use client"

import * as React from "react"

import {
  displacementMap,
  supportsLiquidGlass,
} from "@/registry/fujin/lib/glass-button/liquid-glass"

export type GlassVariant = "glass" | "liquid"

const REDUCED = "(prefers-reduced-motion: reduce)"
const noop = () => () => {}

function subscribeMotion(notify: () => void) {
  const query = window.matchMedia(REDUCED)
  query.addEventListener("change", notify)
  return () => query.removeEventListener("change", notify)
}

export interface UseGlassOptions {
  variant?: GlassVariant
  /** How hard the liquid rim bends what is behind it; 0 turns it off. */
  refraction?: number
  /** Press physics: buttons squish and wobble; panels stay put. */
  pressable?: boolean
}

/**
 * Behaviour for a glass surface. Tracks the pointer for the shine
 * (`--glass-x`, `--glass-y` on the element), plays the press, and for
 * `liquid` keeps the refraction map sized to the element.
 *
 * Render `filterId` as an SVG filter whose `feImage` takes `imageRef` and
 * whose `feDisplacementMap` takes `displaceRef`, then use `backdropFilter`
 * on the backdrop layer.
 */
export function useGlass<T extends HTMLElement>({
  variant = "glass",
  refraction = 1,
  pressable = true,
}: UseGlassOptions = {}) {
  const reduced = React.useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(REDUCED).matches,
    () => false
  )
  const supported = React.useSyncExternalStore(
    noop,
    supportsLiquidGlass,
    () => false
  )
  const liquid = variant === "liquid" && supported && refraction > 0
  const filterId = `glass${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const imageRef = React.useRef<SVGFEImageElement | null>(null)
  const displaceRef = React.useRef<SVGFEDisplacementMapElement | null>(null)

  const ref = React.useCallback(
    (node: T | null) => {
      if (!node) return
      let frame = 0
      let pressed: { x: number; y: number } | null = null
      let press: Animation | null = null

      // The shine follows the pointer, once a frame.
      const point = (e: PointerEvent) => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          const box = node.getBoundingClientRect()
          const x = ((e.clientX - box.left) / box.width) * 100
          const y = ((e.clientY - box.top) / box.height) * 100
          node.style.setProperty("--glass-x", `${x.toFixed(1)}%`)
          node.style.setProperty("--glass-y", `${y.toFixed(1)}%`)
          // Liquid glass leans after a held finger, like a drop of water.
          if (pressed && variant === "liquid" && !reduced) {
            const dx = (e.clientX - pressed.x) * 0.12
            const dy = (e.clientY - pressed.y) * 0.12
            const reach = Math.hypot(dx, dy)
            const k = reach > 6 ? 6 / reach : 1
            node.style.translate = `${(dx * k).toFixed(1)}px ${(dy * k).toFixed(1)}px`
          }
        })
      }
      const leave = () => {
        node.style.removeProperty("--glass-x")
        node.style.removeProperty("--glass-y")
      }
      const down = (e: PointerEvent) => {
        if (!pressable || e.button !== 0) return
        pressed = { x: e.clientX, y: e.clientY }
        if (reduced) return
        // Keep the moves coming once the finger slides past the edge.
        if (variant === "liquid") node.setPointerCapture?.(e.pointerId)
        press?.cancel()
        // Glass gives a little; liquid glass swells under the finger.
        press = node.animate(
          [
            { transform: "scale(1)" },
            {
              transform:
                variant === "liquid" ? "scale(1.06, 1.08)" : "scale(0.96)",
            },
          ],
          {
            duration: variant === "liquid" ? 220 : 120,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "forwards",
          }
        )
      }
      const up = () => {
        if (!pressed) return
        pressed = null
        node.style.translate = ""
        if (reduced) return
        const from = press ? getComputedStyle(node).transform : "none"
        press?.cancel()
        // Back with a wobble: a jelly for liquid, a small bounce for glass.
        press = node.animate(
          variant === "liquid"
            ? [
                { transform: from === "none" ? "scale(1.06, 1.08)" : from },
                { offset: 0.3, transform: "scale(0.97, 0.95)" },
                { offset: 0.55, transform: "scale(1.02, 1.03)" },
                { offset: 0.8, transform: "scale(0.995, 0.99)" },
                { transform: "scale(1)" },
              ]
            : [
                { transform: from === "none" ? "scale(0.96)" : from },
                { offset: 0.55, transform: "scale(1.015)" },
                { transform: "scale(1)" },
              ],
          {
            duration: variant === "liquid" ? 620 : 380,
            easing: "ease-out",
          }
        )
      }

      node.addEventListener("pointermove", point)
      node.addEventListener("pointerleave", leave)
      node.addEventListener("pointerdown", down)
      window.addEventListener("pointerup", up)
      window.addEventListener("pointercancel", up)

      // The refraction map has to match the element's size and corners.
      let observer: ResizeObserver | null = null
      if (liquid) {
        const resize = () => {
          const image = imageRef.current
          const displace = displaceRef.current
          if (!image || !displace) return
          const w = node.offsetWidth
          const h = node.offsetHeight
          const radius = parseFloat(getComputedStyle(node).borderTopLeftRadius)
          // The rim, about a third of a pill's height; no wider on big panels.
          const bezel = Math.min(Math.min(w, h) * 0.32, 26)
          image.setAttribute("href", displacementMap(w, h, radius || 0, bezel))
          image.setAttribute("width", String(w))
          image.setAttribute("height", String(h))
          displace.setAttribute("scale", String(bezel * 1.6 * refraction))
        }
        resize()
        observer = new ResizeObserver(resize)
        observer.observe(node)
      }

      return () => {
        cancelAnimationFrame(frame)
        press?.cancel()
        observer?.disconnect()
        node.removeEventListener("pointermove", point)
        node.removeEventListener("pointerleave", leave)
        node.removeEventListener("pointerdown", down)
        window.removeEventListener("pointerup", up)
        window.removeEventListener("pointercancel", up)
      }
    },
    [variant, liquid, refraction, pressable, reduced]
  )

  return {
    ref,
    filterId,
    imageRef,
    displaceRef,
    /** True when the refraction is live (liquid, on Chromium). */
    liquid,
    reducedMotion: reduced,
  }
}
