"use client"

import * as React from "react"

import {
  displacementMap,
  supportsLiquidGlass,
} from "@/registry/fujin/lib/glass-button/liquid-glass"

const noop = () => () => {}

/* Blue bends more than red, so the rim splits colour like real glass. */
const SPREAD = [1, 1.06, 1.12]

/*
 * Peak shift against the bezel. The map falls off as a square, so at 1 the
 * image would fold over itself at the rim and smear.
 */
const BEND = 0.72

/**
 * A glass lens as an SVG backdrop filter. Put `ref` on the lens, and render
 * a filter with `filterId` whose `feImage` takes `imageRef` and whose three
 * `feDisplacementMap`s (red, green, blue) carry `data-channel`. The map is
 * redrawn when the lens changes size. `live` is false where the browser
 * can't run SVG filters on a backdrop (Safari, Firefox).
 */
export function useLensFilter<T extends HTMLElement>(refraction = 1) {
  const supported = React.useSyncExternalStore(noop, supportsLiquidGlass, () => false)
  const live = supported && refraction > 0
  const filterId = `lens${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const ref = React.useRef<T>(null)
  const filterRef = React.useRef<SVGFilterElement>(null)

  React.useEffect(() => {
    const lens = ref.current
    const filter = filterRef.current
    if (!live || !lens || !filter) return
    const draw = () => {
      const w = lens.offsetWidth
      const h = lens.offsetHeight
      if (!w || !h) return
      const radius = parseFloat(getComputedStyle(lens).borderTopLeftRadius) || 0
      const bezel = Math.min(Math.min(w, h) * 0.42, 22)
      const image = filter.querySelector("feImage")
      image?.setAttribute("href", displacementMap(w, h, radius, bezel))
      image?.setAttribute("width", String(w))
      image?.setAttribute("height", String(h))
      filter.querySelectorAll("feDisplacementMap").forEach((channel, i) => {
        channel.setAttribute("scale", String(bezel * BEND * refraction * (SPREAD[i] ?? 1)))
      })
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(lens)
    return () => observer.disconnect()
  }, [live, refraction])

  return { ref, filterRef, filterId, live }
}
