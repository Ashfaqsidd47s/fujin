"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"

import {
  useGlass,
  type GlassVariant,
} from "@/registry/fujin/lib/glass-button/use-glass"
import { cn } from "@/registry/fujin/lib/utils"

/**
 * The layers every glass surface is made of, back to front: the blurred (or
 * refracted) backdrop, a tint, a lit rim and a shine that follows the pointer.
 */
function GlassLayers({
  filterId,
  liquid,
  imageRef,
  displaceRef,
  variant,
  solid = false,
  blur,
  panel = false,
}: {
  filterId: string
  /** The refraction is live: render the filter and use it. */
  liquid: boolean
  imageRef: React.Ref<SVGFEImageElement>
  displaceRef: React.Ref<SVGFEDisplacementMapElement>
  variant: GlassVariant
  solid?: boolean
  blur: number
  /** A panel lights up on its own hover, not its buttons'. */
  panel?: boolean
}) {
  return (
    <>
      {liquid ? (
        <svg aria-hidden className="pointer-events-none absolute size-0">
          <filter
            id={filterId}
            x="0"
            y="0"
            width="100%"
            height="100%"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              ref={imageRef}
              x="0"
              y="0"
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap
              ref={displaceRef}
              in="SourceGraphic"
              in2="map"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      ) : null}
      <span
        aria-hidden
        data-slot="glass-backdrop"
        style={
          liquid
            ? {
                backdropFilter: `url(#${filterId}) blur(${blur}px) saturate(1.35) brightness(1.04)`,
              }
            : {
                backdropFilter: `blur(${blur * 4}px) saturate(1.25)`,
                WebkitBackdropFilter: `blur(${blur * 4}px) saturate(1.25)`,
              }
        }
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
      />
      <span
        aria-hidden
        data-slot="glass-tint"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] transition-[background-color] duration-300",
          solid
            ? "bg-foreground"
            : panel
              ? // A panel is darker than the buttons on it, as on iOS.
                variant === "liquid"
                ? "bg-background/20"
                : "bg-background/30"
              : variant === "liquid"
              ? "bg-foreground/[0.04]"
              : "bg-foreground/[0.08]"
        )}
      />
      <span
        aria-hidden
        data-slot="glass-rim"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit]",
          // Light catches the top edge and, fainter, the bottom one.
          variant === "liquid"
            ? "shadow-[inset_0_1px_0_0_color-mix(in_oklab,var(--foreground)_55%,transparent),inset_0_-1px_1px_0_color-mix(in_oklab,var(--foreground)_22%,transparent),inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_14%,transparent),inset_0_0_14px_0_color-mix(in_oklab,var(--foreground)_10%,transparent),0_6px_20px_-8px_rgb(0_0_0/0.45)]"
            : "shadow-[inset_0_1px_0_0_color-mix(in_oklab,var(--foreground)_30%,transparent),inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_12%,transparent),0_4px_16px_-8px_rgb(0_0_0/0.4)]"
        )}
      />
      <span
        aria-hidden
        data-slot="glass-shine"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_at_var(--glass-x,50%)_var(--glass-y,-20%),color-mix(in_oklab,var(--foreground)_24%,transparent),transparent_62%)] opacity-0 transition-opacity duration-300",
          panel
            ? "group-hover/glass-panel:opacity-60"
            : "group-hover/glass-button:opacity-100",
          // Liquid glass keeps a standing glint.
          variant === "liquid" && !panel && "opacity-50"
        )}
      />
    </>
  )
}

type GlassButtonProps = Omit<ButtonPrimitive.Props, "className"> & {
  /** Frosted `glass`, or `liquid` glass that bends what is behind it. */
  variant?: GlassVariant
  /** `solid` fills it (the chosen one in a group); `clear` is see-through. */
  tone?: "clear" | "solid"
  size?: "sm" | "md" | "lg"
  /** How hard liquid glass bends its backdrop; 0 turns it off. */
  refraction?: number
  className?: string
}

const SIZES = {
  sm: "h-9 gap-1.5 px-4 text-xs",
  md: "h-12 gap-2 px-6 text-sm",
  lg: "h-14 gap-2.5 px-8 text-base",
}

function GlassButton({
  variant = "glass",
  tone = "clear",
  size = "md",
  refraction,
  className,
  children,
  ...props
}: GlassButtonProps) {
  const { ref, ...glass } = useGlass<HTMLButtonElement>({
    variant,
    refraction,
  })
  const solid = tone === "solid"

  return (
    <ButtonPrimitive
      ref={ref}
      data-slot="glass-button"
      data-variant={variant}
      data-tone={tone}
      className={cn(
        "group/glass-button relative isolate inline-flex shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full font-medium whitespace-nowrap outline-none select-none",
        "transition-[translate,color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        solid ? "text-background" : "text-foreground",
        SIZES[size],
        className
      )}
      {...props}
    >
      <GlassLayers
        filterId={glass.filterId}
        liquid={glass.liquid}
        imageRef={glass.imageRef}
        displaceRef={glass.displaceRef}
        variant={variant}
        solid={solid}
        blur={variant === "liquid" ? 1 : 3}
      />
      <span
        data-slot="glass-button-label"
        className="relative inline-flex items-center gap-[inherit]"
      >
        {children}
      </span>
    </ButtonPrimitive>
  )
}

type GlassPanelProps = React.ComponentProps<"div"> & {
  variant?: GlassVariant
  refraction?: number
}

/** A glass card to hold glass buttons, as on iOS. */
function GlassPanel({
  variant = "glass",
  refraction,
  className,
  children,
  ...props
}: GlassPanelProps) {
  const { ref, ...glass } = useGlass<HTMLDivElement>({
    variant,
    refraction,
    pressable: false,
  })

  return (
    <div
      ref={ref}
      data-slot="glass-panel"
      data-variant={variant}
      className={cn(
        "group/glass-panel relative isolate flex flex-col gap-3 rounded-[2.5rem] p-5 text-foreground",
        className
      )}
      {...props}
    >
      <GlassLayers
        filterId={glass.filterId}
        liquid={glass.liquid}
        imageRef={glass.imageRef}
        displaceRef={glass.displaceRef}
        variant={variant}
        blur={variant === "liquid" ? 2 : 6}
        panel
      />
      {children}
    </div>
  )
}

export { GlassButton, GlassPanel }
export type { GlassButtonProps, GlassPanelProps, GlassVariant }
