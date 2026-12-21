"use client"

import * as React from "react"

import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"
import {
  displacementMap,
  supportsLiquidGlass,
} from "@/registry/fujin/lib/glass-button/liquid-glass"
import { gel } from "@/registry/fujin/lib/liquid-button/gel"

const noop = () => () => {}

/*
 * How far the rim reaches in against its own width. Above 1 the glass is
 * thick enough to show a line near its edge twice: straight, where it is, and
 * again hugging the rim.
 */
const DEPTH = 1.5

/**
 * The bent rim. Put `ref` on the glass and `filterRef` on a filter with
 * `filterId`. `share` is how far in the rim reaches, against the shorter side.
 */
export function useBend<T extends HTMLElement>(bend: number, share = 0.17) {
  const supported = React.useSyncExternalStore(noop, supportsLiquidGlass, () => false)
  const live = supported && bend > 0
  const filterId = `liquid${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const ref = React.useRef<T>(null)
  const filterRef = React.useRef<SVGFilterElement>(null)

  React.useEffect(() => {
    const glass = ref.current
    const filter = filterRef.current
    if (!live || !glass || !filter) return
    const draw = () => {
      const w = glass.offsetWidth
      const h = glass.offsetHeight
      if (!w || !h) return
      const radius = parseFloat(getComputedStyle(glass).borderTopLeftRadius) || 0
      const rim = Math.min(24, Math.max(6, Math.min(w, h) * share))
      const image = filter.querySelector("feImage")
      image?.setAttribute("href", displacementMap(w, h, radius, rim))
      image?.setAttribute("width", String(w))
      image?.setAttribute("height", String(h))
      filter
        .querySelector("feDisplacementMap")
        ?.setAttribute("scale", String(2 * DEPTH * rim * bend))
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(glass)
    return () => observer.disconnect()
  }, [live, bend, share])

  return { ref, filterRef, filterId, live }
}

/** The press: a ref that makes a button swell, pull and swing back. */
export function useGel<T extends HTMLElement>(pull: boolean) {
  const reduced = useReducedMotion()
  return React.useCallback(
    (node: T | null) => {
      if (node && !reduced) return gel(node, { pull })
    },
    [pull, reduced]
  )
}
