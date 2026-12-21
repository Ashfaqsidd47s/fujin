"use client"

import { useBend } from "@/registry/fujin/lib/liquid-button/use-liquid"
import { cn } from "@/registry/fujin/lib/utils"

type BentGlassProps = {
  /** How hard the rim bends what is behind it; 0 turns it off. */
  bend?: number
  /** How far in the rim reaches, as a share of the shorter side. */
  rim?: number
  /** CSS filters after the bend. A hair of blur smooths the bent lines. */
  filter?: string
  /** CSS filters where the browser cannot bend: frost instead. */
  frost?: string
  className?: string
}

/** A layer that bends the page behind it at its rim. It fills its parent. */
function BentGlass({
  bend = 1,
  rim,
  filter = "blur(0.3px)",
  frost = "blur(10px) saturate(1.3)",
  className,
}: BentGlassProps) {
  const { ref, filterRef, filterId, live } = useBend<HTMLSpanElement>(bend, rim)
  const backdropFilter = live ? `url(#${filterId}) ${filter}` : frost
  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="bent-glass"
      style={{ backdropFilter, WebkitBackdropFilter: backdropFilter }}
      className={cn("pointer-events-none absolute inset-0 rounded-[inherit]", className)}
    >
      {live ? (
        <svg className="absolute size-0">
          <filter
            ref={filterRef}
            id={filterId}
            x="0"
            y="0"
            width="100%"
            height="100%"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage x="0" y="0" preserveAspectRatio="none" result="map" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      ) : null}
    </span>
  )
}

export { BentGlass }
export type { BentGlassProps }
