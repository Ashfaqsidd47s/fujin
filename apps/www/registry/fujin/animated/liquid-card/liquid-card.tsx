import type * as React from "react"

import { BentGlass } from "@/registry/fujin/animated/liquid-button/bent-glass"
import { cn } from "@/registry/fujin/lib/utils"

const LAYER = "pointer-events-none absolute inset-0 rounded-[inherit]"

type LiquidCardProps = React.ComponentProps<"div"> & {
  /** How much of the page colour covers the backdrop, 0 to 1. */
  tint?: number
  /** How frosted the face is, px of blur; 0 shows the backdrop sharp. */
  blur?: number
  /** How hard the rim bends what is behind it; 0 turns it off. */
  bend?: number
}

/**
 * A card made of frosted glass. Its face blurs and tints what lies behind so
 * the text reads, and its rim bends it.
 */
function LiquidCard({
  tint = 0.7,
  blur = 3,
  bend = 1,
  className,
  children,
  ...props
}: LiquidCardProps) {
  return (
    <div
      data-slot="liquid-card"
      className={cn("relative isolate rounded-[1.75rem] text-foreground", className)}
      {...props}
    >
      <span
        aria-hidden
        data-slot="liquid-card-glass"
        className={cn(
          LAYER,
          "-z-10 shadow-[0_16px_36px_rgb(0_0_0/0.1),0_26px_56px_rgb(0_0_0/0.1)]"
        )}
      >
        <BentGlass
          bend={bend}
          filter={`blur(${blur}px) saturate(1.5)`}
          frost={`blur(${blur * 3}px) saturate(1.5)`}
        />
        <span className={cn(LAYER, "bg-background")} style={{ opacity: tint }} />
        {/* The edge catches the light. */}
        <span
          className={cn(
            LAYER,
            "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.35),inset_0_1px_2px_rgb(255_255_255/0.6),inset_0_0_14px_rgb(255_255_255/0.35)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.22),inset_0_1px_2px_rgb(255_255_255/0.25)]"
          )}
        />
      </span>
      {children}
    </div>
  )
}

export { LiquidCard }
export type { LiquidCardProps }
