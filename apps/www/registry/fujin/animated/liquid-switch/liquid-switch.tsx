"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { LiquidLens } from "@/registry/fujin/animated/liquid-lens/liquid-lens"
import { useLens } from "@/registry/fujin/lib/liquid-lens/use-lens"
import { cn } from "@/registry/fujin/lib/utils"

/* `--h`: the track's height. The knob and the lens are drawn from it. */
const SIZES = {
  sm: "[--h:1.375rem]",
  md: "[--h:1.75rem]",
  lg: "[--h:2.25rem]",
}
const REST = [0.645, 0.645] as const
/* The width the knob and its margins take, in track heights. */
const KNOB = 1.5

type LiquidSwitchProps = Omit<
  SwitchPrimitive.Root.Props,
  "className" | "children" | "onCheckedChange"
> & {
  onCheckedChange?: (checked: boolean) => void
  /** Beside the switch, and its name. Without it, set `aria-label`. */
  label?: React.ReactNode
  /** A second, quieter line. */
  description?: React.ReactNode
  labelSide?: "left" | "right"
  /** Track height: 22, 28 or 36px. */
  size?: keyof typeof SIZES
  /** The track while it is on, e.g. `bg-green-500`. */
  onClassName?: string
  /** How hard the knob bends the track; 0 turns it off. */
  bend?: number
  /** Classes for the row of switch and label. */
  className?: string
}

/**
 * An on/off switch whose white knob swells into a clear lens while it
 * crosses the track. Tap it, drag the knob, or press Space.
 */
function LiquidSwitch({
  checked: value,
  defaultChecked = false,
  onCheckedChange,
  label,
  description,
  labelSide = "right",
  size = "md",
  onClassName = "bg-primary",
  bend = 1,
  disabled,
  className,
  ...props
}: LiquidSwitchProps) {
  const id = React.useId()
  const [inner, setInner] = React.useState(defaultChecked)
  const checked = value ?? inner
  const change = (next: boolean) => {
    if (next === checked) return
    setInner(next)
    onCheckedChange?.(next)
  }
  const place = checked ? 1 : 0
  const lensRef = useLens<HTMLSpanElement>(place, {
    toggle: {
      travel: (node) => node.offsetWidth - node.offsetHeight * KNOB,
      onDrop: change,
    },
  })

  return (
    <label
      data-slot="liquid-switch"
      className={cn(
        "inline-flex cursor-pointer items-center gap-3 select-none has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50",
        labelSide === "left" && "flex-row-reverse",
        SIZES[size],
        className
      )}
    >
      <SwitchPrimitive.Root
        ref={lensRef}
        checked={checked}
        onCheckedChange={change}
        disabled={disabled}
        aria-labelledby={label ? `${id}label` : undefined}
        aria-describedby={description ? `${id}more` : undefined}
        data-slot="liquid-switch-track"
        className="relative isolate inline-flex h-(--h) w-[calc(var(--h)*2.283)] shrink-0 touch-pan-y rounded-full bg-foreground/45 outline-offset-2 outline-ring [--rest:calc(var(--h)*1.5)] before:absolute before:-inset-y-1 before:inset-x-0 focus-visible:outline-2 dark:bg-foreground/35"
        {...props}
      >
        <span
          aria-hidden
          data-slot="liquid-switch-on"
          style={{ opacity: `var(--at, ${place})` }}
          className={cn("absolute inset-0 rounded-full", onClassName)}
        />
        <LiquidLens
          place={place}
          rest={REST}
          bend={bend}
          className="h-[calc(var(--h)*1.3175)] w-[calc(var(--h)*2.0925)]"
        />
      </SwitchPrimitive.Root>
      {label ? (
        <span className="flex flex-col">
          <span id={`${id}label`} className="text-sm leading-tight font-medium">
            {label}
          </span>
          {description ? (
            <span id={`${id}more`} className="text-xs leading-snug text-muted-foreground">
              {description}
            </span>
          ) : null}
        </span>
      ) : null}
    </label>
  )
}

export { LiquidSwitch }
export type { LiquidSwitchProps }
