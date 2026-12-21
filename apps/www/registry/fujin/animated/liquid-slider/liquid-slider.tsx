"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { LiquidLens } from "@/registry/fujin/animated/liquid-lens/liquid-lens"
import { useLens } from "@/registry/fujin/lib/liquid-lens/use-lens"
import { cn } from "@/registry/fujin/lib/utils"

/* `--t`: the track's height. The pill and the lens are drawn from it. */
const SIZES = {
  sm: "[--t:0.5rem] [&_svg]:size-3.5",
  md: "[--t:0.75rem] [&_svg]:size-4",
  lg: "[--t:1.125rem] [&_svg]:size-5",
  xl: "[--t:1.625rem] [&_svg]:size-7",
}
const REST = [0.54, 0.57] as const

type LiquidSliderProps = Omit<
  SliderPrimitive.Root.Props<number>,
  "className" | "children" | "orientation" | "thumbAlignment" | "onValueChange"
> & {
  /** Names the slider, and is written above it. */
  label: string
  /** Leaves the label to screen readers. */
  hideLabel?: boolean
  onValueChange?: (value: number) => void
  /** Writes the value beside the label. */
  showValue?: boolean
  /** The value as words, e.g. `(value) => value + " %"`. */
  formatValue?: (value: number) => string
  /** Icons at the low and high ends. Decorative. */
  startIcon?: React.ReactNode
  endIcon?: React.ReactNode
  /** Track height: 8, 12, 18 or 26px. The glass grows with it. */
  size?: keyof typeof SIZES
  /** The filled part of the track, e.g. `bg-orange-500`. */
  fillClassName?: string
  /** How hard the lens bends the track; 0 turns it off. */
  bend?: number
  className?: string
}

/**
 * A slider with a glass thumb: a white pill at rest that opens into a wide
 * clear lens while you hold it, and bends the track under it.
 */
function LiquidSlider({
  label,
  hideLabel = false,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  showValue = true,
  formatValue = String,
  startIcon,
  endIcon,
  size = "md",
  fillClassName = "bg-primary",
  bend = 1,
  className,
  ...props
}: LiquidSliderProps) {
  const id = React.useId()
  const [inner, setInner] = React.useState(defaultValue ?? min)
  const current = value ?? inner
  const place = max > min ? Math.min(1, Math.max(0, (current - min) / (max - min))) : 0
  const lensRef = useLens<HTMLDivElement>(place)

  return (
    <SliderPrimitive.Root
      data-slot="liquid-slider"
      value={current}
      onValueChange={(next) => {
        setInner(next)
        onValueChange?.(next)
      }}
      min={min}
      max={max}
      thumbAlignment="edge"
      className={cn(
        "flex w-full flex-col gap-2 text-sm font-medium data-disabled:opacity-50",
        SIZES[size],
        className
      )}
      {...props}
    >
      {hideLabel && !showValue ? null : (
        <span className="flex items-center justify-between px-1">
          <span id={id} className={cn(hideLabel && "sr-only")}>
            {label}
          </span>
          {showValue ? (
            <span aria-hidden data-slot="liquid-slider-value" className="text-muted-foreground tabular-nums">
              {formatValue(current)}
            </span>
          ) : null}
        </span>
      )}
      <span className="flex items-center gap-4 text-muted-foreground [&_svg]:shrink-0">
        {startIcon ? <span aria-hidden>{startIcon}</span> : null}
        <SliderPrimitive.Control
          ref={lensRef}
          data-slot="liquid-slider-control"
          className="relative flex h-[max(calc(var(--t)*2.125+0.5rem),1.5rem)] min-w-0 grow cursor-grab touch-none items-center rounded-full outline-offset-2 outline-ring select-none [--rest:calc(var(--t)*4.125)] active:cursor-grabbing has-focus-visible:outline-2 data-disabled:cursor-not-allowed"
        >
          <SliderPrimitive.Track className="h-(--t) w-full">
            <span
              aria-hidden
              data-slot="liquid-slider-track"
              className="absolute inset-0 my-auto h-(--t) overflow-hidden rounded-full bg-foreground/18"
            >
              <span
                data-slot="liquid-slider-fill"
                style={{
                  width: `calc(var(--rest) / 2 + var(--at, ${place}) * (100% - var(--rest)))`,
                }}
                className={cn("absolute inset-y-0 left-0", fillClassName)}
              />
            </span>
            <LiquidLens
              place={place}
              rest={REST}
              bend={bend}
              className="h-[calc(var(--t)*3.75)] w-[calc(var(--t)*7.66)]"
            />
            <SliderPrimitive.Thumb
              aria-label={hideLabel && !showValue ? label : undefined}
              aria-labelledby={hideLabel && !showValue ? undefined : id}
              getAriaValueText={(_, now) => formatValue(now)}
              data-slot="liquid-slider-thumb"
              className="h-[calc(var(--t)*2.125)] w-(--rest) rounded-full"
            />
          </SliderPrimitive.Track>
        </SliderPrimitive.Control>
        {endIcon ? <span aria-hidden>{endIcon}</span> : null}
      </span>
    </SliderPrimitive.Root>
  )
}

export { LiquidSlider }
export type { LiquidSliderProps }
