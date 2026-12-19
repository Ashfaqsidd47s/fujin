"use client"

import * as React from "react"

import { cn } from "@/registry/fujin/lib/utils"
import {
  useMagneticDotGrid,
  type MagneticDotGridOptions,
} from "@/registry/fujin/lib/magnetic-dot-grid/use-magnetic-dot-grid"

type MagneticDotGridProps = Omit<React.ComponentProps<"canvas">, "color"> &
  Partial<MagneticDotGridOptions> & {
    /** Off: draws nothing and runs no loop. */
    enabled?: boolean
  }

export function MagneticDotGrid({
  color = "var(--foreground)",
  intensity = 1,
  speed = 1,
  spacing = 24,
  radius = 160,
  mode = "attract",
  size = 1.2,
  scale = 2.4,
  enabled = true,
  className,
  ...props
}: MagneticDotGridProps) {
  const { canvasRef, supported } = useMagneticDotGrid(
    { color, intensity, speed, spacing, radius, mode, size, scale },
    { enabled }
  )
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-slot="magnetic-dot-grid"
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
