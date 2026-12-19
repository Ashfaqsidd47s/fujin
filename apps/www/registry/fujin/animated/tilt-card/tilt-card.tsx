"use client"

import * as React from "react"

import { cn } from "@/registry/fujin/lib/utils"
import {
  useTiltCard,
  type TiltCardOptions,
} from "@/registry/fujin/lib/tilt-card/use-tilt-card"

type TiltCardProps = React.ComponentProps<"div"> &
  TiltCardOptions & {
    /** Classes for the untransformed outer wrapper (size and placement). */
    wrapperClassName?: string
  }

/**
 * A card that turns toward the cursor in 3D, with a glare that follows it
 * and a shadow that slides away. Children with `data-depth="24"` float 24px
 * above the card.
 */
export function TiltCard({
  maxTilt,
  scale,
  glare = true,
  enabled,
  wrapperClassName,
  className,
  children,
  ...props
}: TiltCardProps) {
  const { wrapperRef, surfaceRef } = useTiltCard({ maxTilt, scale, glare, enabled })
  return (
    <div
      ref={wrapperRef}
      data-slot="tilt-card"
      className={cn("[perspective:900px]", wrapperClassName)}
    >
      <div
        ref={surfaceRef}
        data-slot="tilt-card-surface"
        className={cn(
          "relative rounded-xl border bg-card text-card-foreground will-change-transform [transform-style:preserve-3d]",
          "shadow-[var(--tilt-shadow-x,0px)_var(--tilt-shadow-y,10px)_32px_-14px_color-mix(in_oklab,var(--foreground)_28%,transparent)]",
          className
        )}
        {...props}
      >
        {children}
        {glare && (
          <div
            aria-hidden="true"
            data-slot="tilt-card-glare"
            className="pointer-events-none absolute inset-0 rounded-[inherit] [--tilt-glare-color:var(--background)] dark:[--tilt-glare-color:var(--foreground)]"
            style={{
              opacity: "calc(var(--tilt-glare, 0) * 0.55)",
              background:
                "radial-gradient(circle at var(--tilt-glare-x, 50%) var(--tilt-glare-y, 50%), color-mix(in oklab, var(--tilt-glare-color) 22%, transparent), transparent 62%)",
            }}
          />
        )}
      </div>
    </div>
  )
}
