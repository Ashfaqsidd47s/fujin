"use client"

import * as React from "react"

import { cn } from "@/registry/fujin/lib/utils"
import {
  useCursorSpotlight,
  type CursorSpotlightOptions,
} from "@/registry/fujin/lib/cursor-spotlight/use-cursor-spotlight"

type CursorSpotlightProps = React.ComponentProps<"div"> &
  CursorSpotlightOptions & {
    /** Radius of the light, CSS px. */
    radius?: number
    /** Colour of the light and the pattern. */
    color?: string
    /** 0-2. Strength of the light's glow. */
    intensity?: number
    /** Detail the light reveals when there are no children. */
    pattern?: "grid" | "dots" | "none"
    /** 0-1. How much of the pattern shows outside the light. */
    ambient?: number
  }

const PATTERNS = {
  grid: {
    backgroundImage:
      "linear-gradient(to right, var(--spot-color) 1px, transparent 1px), linear-gradient(to bottom, var(--spot-color) 1px, transparent 1px)",
    backgroundSize: "32px 32px",
    backgroundPosition: "center",
  },
  dots: {
    backgroundImage: "radial-gradient(circle, var(--spot-color) 1.2px, transparent 1.6px)",
    backgroundSize: "22px 22px",
    backgroundPosition: "center",
  },
  none: {},
} satisfies Record<string, React.CSSProperties>

const MASK =
  "radial-gradient(circle calc(var(--spot-radius) * var(--spot-on, 0)) at var(--spot-x, 50%) var(--spot-y, 50%), #000 0%, rgb(0 0 0 / 0.6) 40%, transparent 100%)"

export function CursorSpotlight({
  radius = 260,
  color = "var(--foreground)",
  intensity = 1,
  pattern = "grid",
  ambient = 0.12,
  margin,
  stiffness,
  enabled = true,
  className,
  style,
  children,
  ...props
}: CursorSpotlightProps) {
  const { ref, reducedMotion } = useCursorSpotlight({ margin, stiffness, enabled })
  const detail = children ?? (
    <div className="absolute inset-0 opacity-40" style={PATTERNS[pattern]} />
  )

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="cursor-spotlight"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
        !enabled && "hidden",
        className
      )}
      style={
        {
          "--spot-radius": `${radius}px`,
          "--spot-color": color,
          // With reduced motion there is no light; the detail sits at rest.
          ...(reducedMotion ? { "--spot-on": 0 } : null),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {!children && pattern !== "none" && (
        <div
          data-slot="cursor-spotlight-ambient"
          className="absolute inset-0"
          style={{ ...PATTERNS[pattern], opacity: ambient * 0.4 }}
        />
      )}
      <div
        data-slot="cursor-spotlight-light"
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle calc(var(--spot-radius) * 1.3) at var(--spot-x, 50%) var(--spot-y, 50%), color-mix(in oklab, var(--spot-color) 13%, transparent), color-mix(in oklab, var(--spot-color) 4%, transparent) 45%, transparent 75%)`,
          opacity: `calc(var(--spot-on, 0) * ${Math.max(0, intensity)})`,
        }}
      />
      <div
        data-slot="cursor-spotlight-reveal"
        className="absolute inset-0"
        style={{ maskImage: MASK, WebkitMaskImage: MASK }}
      >
        {detail}
      </div>
    </div>
  )
}
