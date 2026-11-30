"use client"

import * as React from "react"
import { motion } from "motion/react"

import { spring } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

type UnitSwitchProps<Value extends string> = {
  /** Read out as the group's name, e.g. "Units". */
  label: string
  options: readonly { value: Value; label: string }[]
  value: Value
  onValueChange: (value: Value) => void
  className?: string
}

/*
 * A two-way segmented switch built from native radios: one tab stop, arrow
 * keys to change, and the group's name and choice read out correctly. The
 * light thumb slides between the options on a snappy spring.
 */
export function UnitSwitch<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: UnitSwitchProps<Value>) {
  const name = React.useId()

  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-slot="unit-switch"
      className={cn(
        "inline-flex shrink-0 rounded-full border bg-muted p-0.5 text-sm",
        className
      )}
    >
      {options.map((option) => {
        const checked = option.value === value
        return (
          <label
            key={option.value}
            className="relative flex h-8 min-w-12 cursor-pointer items-center justify-center px-3"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              onChange={() => onValueChange(option.value)}
              className="peer sr-only"
            />
            {checked ? (
              <motion.span
                layoutId={`${name}-thumb`}
                transition={spring.snappy}
                aria-hidden
                className="absolute inset-0 rounded-full bg-background shadow-sm dark:bg-input/60"
              />
            ) : null}
            <span
              aria-hidden
              className="absolute inset-0 rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-ring"
            />
            <span
              className={cn(
                "relative font-medium transition-colors duration-150",
                checked ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {option.label}
            </span>
          </label>
        )
      })}
    </div>
  )
}
