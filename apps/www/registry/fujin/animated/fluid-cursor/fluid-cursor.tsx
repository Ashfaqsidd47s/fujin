"use client"

import * as React from "react"

import { cn } from "@/registry/fujin/lib/utils"
import {
  useFluidCursor,
  type FluidCursorOptions,
} from "@/registry/fujin/lib/fluid-cursor/use-fluid-cursor"

type FluidCursorProps = Omit<React.ComponentProps<"canvas">, "color"> &
  Partial<FluidCursorOptions> & {
    /** Off: draws nothing and runs no loop. */
    enabled?: boolean
  }

export function FluidCursor({
  color = "var(--foreground)",
  intensity = 1,
  speed = 1,
  fade = 0.9,
  curl = 22,
  splat = 1,
  enabled = true,
  className,
  ...props
}: FluidCursorProps) {
  const { canvasRef, supported } = useFluidCursor(
    { color, intensity, speed, fade, curl, splat },
    { enabled }
  )
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-slot="fluid-cursor"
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
