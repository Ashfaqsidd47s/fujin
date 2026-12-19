"use client"

import * as React from "react"

import { cn } from "@/registry/fujin/lib/utils"
import {
  useRippleCursor,
  type RippleCursorOptions,
} from "@/registry/fujin/lib/ripple-cursor/use-ripple-cursor"

type RippleCursorProps = Omit<React.ComponentProps<"canvas">, "color"> &
  Partial<RippleCursorOptions> & {
    /** Off: draws nothing and runs no loop. */
    enabled?: boolean
  }

export function RippleCursor({
  color = "var(--foreground)",
  intensity = 1,
  speed = 1,
  backdrop = "grid",
  damping = 0.985,
  drop = 1,
  src,
  enabled = true,
  className,
  ...props
}: RippleCursorProps) {
  const { canvasRef, supported } = useRippleCursor(
    { color, intensity, speed, backdrop, damping, drop, src },
    { enabled }
  )
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-slot="ripple-cursor"
      className={cn(
        "pointer-events-none size-full",
        "absolute inset-0 -z-10",
        (!enabled || !supported) && "hidden",
        className
      )}
      {...props}
    />
  )
}
