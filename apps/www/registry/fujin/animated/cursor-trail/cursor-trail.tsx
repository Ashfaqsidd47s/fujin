"use client"

import * as React from "react"

import { cn } from "@/registry/fujin/lib/utils"
import {
  useCursorTrail,
  type CursorTrailOptions,
} from "@/registry/fujin/lib/cursor-trail/use-cursor-trail"

type CursorTrailProps = Omit<React.ComponentProps<"canvas">, "color"> &
  Partial<CursorTrailOptions> & {
    /** Off: draws nothing and runs no loop. */
    enabled?: boolean
    /** Over the whole window, above the page, instead of filling its parent. */
    fixed?: boolean
  }

export function CursorTrail({
  color = "var(--foreground)",
  intensity = 1,
  speed = 1,
  length = 26,
  size = 5,
  glow = true,
  sparks = true,
  fixed = false,
  enabled = true,
  className,
  ...props
}: CursorTrailProps) {
  const { canvasRef, supported } = useCursorTrail(
    { color, intensity, speed, length, size, glow, sparks },
    { enabled }
  )
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-slot="cursor-trail"
      className={cn(
        "pointer-events-none size-full",
        fixed ? "fixed inset-0 z-50" : "absolute inset-0 -z-10",
        (!enabled || !supported) && "hidden",
        className
      )}
      {...props}
    />
  )
}
