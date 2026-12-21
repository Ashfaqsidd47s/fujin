"use client"

import type * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"

import { BentGlass } from "@/registry/fujin/animated/liquid-button/bent-glass"
import { useGel } from "@/registry/fujin/lib/liquid-button/use-liquid"
import { cn } from "@/registry/fujin/lib/utils"

const SIZES = {
  sm: "h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5",
  md: "h-10 gap-2 px-5 text-sm [&_svg]:size-4",
  lg: "h-12 gap-2 px-6 text-[15px] [&_svg]:size-4.5",
  xl: "h-16 gap-2.5 px-8 text-lg [&_svg]:size-5",
}

const LAYER = "pointer-events-none absolute inset-0 rounded-[inherit]"

/** What the glass is made of, back to front. Lay it in an `isolate` parent. */
function LiquidGlass({ tint = 0.25, bend = 1 }: { tint?: number; bend?: number }) {
  return (
    <span
      aria-hidden
      data-gel-skin=""
      data-slot="liquid-button-glass"
      className={cn(LAYER, "-z-10")}
    >
      <BentGlass bend={bend} />
      <span className={cn(LAYER, "bg-background")} style={{ opacity: tint }} />
      {/* A press lets light in where it lands. */}
      <span
        style={{ opacity: "var(--gel-light, 0)" }}
        className={cn(
          LAYER,
          "bg-[radial-gradient(circle_at_var(--gel-x,50%)_var(--gel-y,50%),color-mix(in_oklab,var(--foreground)_18%,transparent),transparent_70%)]"
        )}
      />
      {/* The edge catches the light at both ends and is thin along the sides. */}
      <span
        className={cn(
          LAYER,
          "p-px [--rim:38%] dark:[--rim:52%]",
          "bg-[linear-gradient(97deg,color-mix(in_oklab,var(--foreground)_var(--rim),transparent),color-mix(in_oklab,var(--foreground)_14%,transparent)_24%,color-mix(in_oklab,var(--foreground)_12%,transparent)_76%,color-mix(in_oklab,var(--foreground)_var(--rim),transparent))]",
          "[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]"
        )}
      />
      <span
        className={cn(
          LAYER,
          "shadow-[0_10px_24px_-12px_color-mix(in_oklab,black_45%,transparent),0_2px_6px_-3px_color-mix(in_oklab,black_25%,transparent)]"
        )}
      />
    </span>
  )
}

type LiquidButtonProps = Omit<ButtonPrimitive.Props, "className"> & {
  /** 32, 40, 48 or 64px tall. */
  size?: keyof typeof SIZES
  icon?: React.ReactNode
  iconPosition?: "start" | "end"
  /** How much of the page colour covers the backdrop, 0 to 1. */
  tint?: number
  /** How hard the rim bends what is behind it; 0 turns it off. */
  bend?: number
  /** Hold and drag away: it follows a little, stretches and swings back. */
  pull?: boolean
  className?: string
}

/**
 * A button made of clear glass. The page behind it bends at the rim; it
 * swells under the pointer and swings back like gel when it is let go.
 */
function LiquidButton({
  size = "md",
  icon,
  iconPosition = "end",
  tint = 0.25,
  bend = 1,
  pull = true,
  className,
  children,
  ...props
}: LiquidButtonProps) {
  const gelRef = useGel<HTMLButtonElement>(pull)
  return (
    <ButtonPrimitive
      ref={gelRef}
      data-slot="liquid-button"
      className={cn(
        "relative isolate inline-flex w-fit shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full font-semibold whitespace-nowrap text-foreground select-none",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
        SIZES[size],
        className
      )}
      {...props}
    >
      <LiquidGlass tint={tint} bend={bend} />
      {iconPosition === "start" ? icon : null}
      {children}
      {iconPosition === "end" ? icon : null}
    </ButtonPrimitive>
  )
}

export { LiquidButton, LiquidGlass }
export type { LiquidButtonProps }
