"use client"

import * as React from "react"

import { useLoop } from "@/registry/fujin/lib/motion-text/use-loop"
import { cn } from "@/registry/fujin/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

type OrbitButtonProps = React.ComponentProps<typeof Button> & {
  /** Any CSS colour for the beam. */
  orbitColor?: string
  /** Seconds per lap. */
  speed?: number
  /** A faint halo that follows the beam. */
  glow?: boolean
  /** Classes for the wrapper that carries the beam. */
  wrapperClassName?: string
  /** Off: the beam holds still. */
  enabled?: boolean
}

/**
 * A Fujin `Button` with one thin beam of light running round its 1px edge,
 * like a comet with a fading tail. The button keeps its own focus ring.
 * Give it an opaque background (every variant but `ghost` and `link` has
 * one). Put `group-hover/orbit:` classes on children for hover touches.
 */
function OrbitButton({
  orbitColor = "var(--chart-1)",
  speed = 4,
  glow = false,
  wrapperClassName,
  enabled = true,
  className,
  ...props
}: OrbitButtonProps) {
  const turn = [{ rotate: "0deg" }, { rotate: "360deg" }]
  const loop = { duration: speed * 1000, enabled }
  const { ref } = useLoop<HTMLSpanElement>(turn, loop)
  const { ref: haloRef } = useLoop<HTMLSpanElement>(turn, loop)
  // A short arc: transparent, a fading tail, a bright head, then nothing.
  const beam = `conic-gradient(from 0deg, transparent 0deg, transparent 250deg, color-mix(in oklab, ${orbitColor} 35%, transparent) 320deg, ${orbitColor} 356deg, transparent 360deg)`
  const disc = "absolute top-1/2 left-1/2 aspect-square w-[max(220%,12rem)] -translate-1/2"

  return (
    <span
      data-slot="orbit-button"
      className={cn("group/orbit relative isolate inline-flex rounded-full", wrapperClassName)}
    >
      {glow ? (
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-0.5 -z-10 overflow-hidden rounded-[inherit] opacity-50 blur-[6px]"
        >
          <span ref={haloRef} className={disc} style={{ backgroundImage: beam }} />
        </span>
      ) : null}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-px -z-10 overflow-hidden rounded-[inherit] bg-foreground/12"
      >
        <span ref={ref} className={disc} style={{ backgroundImage: beam }} />
      </span>
      <Button
        data-slot="orbit-button-button"
        className={cn(
          "rounded-full shadow-[inset_0_1px_0_0_color-mix(in_oklab,white_18%,transparent)]",
          className
        )}
        {...props}
      />
    </span>
  )
}

export { OrbitButton }
export type { OrbitButtonProps }
