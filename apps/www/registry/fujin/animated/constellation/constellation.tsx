"use client"

import * as React from "react"

import { cn } from "@/registry/fujin/lib/utils"
import {
  useConstellation,
  type ConstellationOptions,
} from "@/registry/fujin/lib/constellation/use-constellation"

type ConstellationProps = Omit<React.ComponentProps<"canvas">, "color"> &
  Partial<ConstellationOptions> & {
    /** Off: draws nothing and runs no loop. */
    enabled?: boolean
  }

export function Constellation({
  color = "var(--foreground)",
  intensity = 1,
  speed = 1,
  radius = 180,
  linkDistance = 110,
  density = 1,
  size = 1.3,
  enabled = true,
  className,
  ...props
}: ConstellationProps) {
  const { canvasRef, supported } = useConstellation(
    { color, intensity, speed, radius, linkDistance, density, size },
    { enabled }
  )
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-slot="constellation"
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
