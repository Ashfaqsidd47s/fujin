"use client"

import * as React from "react"

import { cn } from "@/registry/fujin/lib/utils"
import {
  useParticleRepulsion,
  type ParticleRepulsionOptions,
} from "@/registry/fujin/lib/particle-repulsion/use-particle-repulsion"

type ParticleRepulsionProps = Omit<React.ComponentProps<"canvas">, "color"> &
  Partial<ParticleRepulsionOptions> & {
    /** Off: draws nothing and runs no loop. */
    enabled?: boolean
  }

export function ParticleRepulsion({
  color = "var(--foreground)",
  intensity = 1,
  speed = 1,
  radius = 140,
  density = 1,
  size = 1.1,
  enabled = true,
  className,
  ...props
}: ParticleRepulsionProps) {
  const { canvasRef, supported } = useParticleRepulsion(
    { color, intensity, speed, radius, density, size },
    { enabled }
  )
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-slot="particle-repulsion"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 size-full",
        (!enabled || !supported) && "hidden",
        className
      )}
      {...props}
    />
  )
}
