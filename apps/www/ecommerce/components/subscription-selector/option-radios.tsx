"use client"

import type { ProductOption } from "@/ecommerce/data/types"
import { cn } from "@/lib/utils"

type OptionRadiosProps = {
  option: ProductOption
  value: string
  onValueChange: (value: string) => void
  /** Unique on the page, so radio groups never merge. */
  name: string
  className?: string
}

/*
 * Native radios, visually replaced: one tab stop, arrow keys to move, and
 * the chosen value printed in the legend so nobody has to decode a swatch.
 * Colour options render as swatches, everything else as pills.
 */
export function OptionRadios({
  option,
  value,
  onValueChange,
  name,
  className,
}: OptionRadiosProps) {
  const swatches = option.values.every((candidate) => candidate.color)

  return (
    <fieldset data-slot="option-radios" className={cn("min-w-0", className)}>
      <legend className="mb-2.5 flex gap-1.5 text-sm">
        <span className="font-medium">{option.name}:</span>
        <span className="text-muted-foreground">{value}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {option.values.map((candidate) => {
          const checked = candidate.label === value
          const unavailable = candidate.available === false
          return (
            <label
              key={candidate.label}
              data-slot="option-radios-value"
              data-checked={checked || undefined}
              title={candidate.label}
              className={cn(
                "relative",
                unavailable ? "cursor-not-allowed" : "cursor-pointer"
              )}
            >
              <input
                type="radio"
                name={name}
                value={candidate.label}
                checked={checked}
                disabled={unavailable}
                onChange={() => onValueChange(candidate.label)}
                className="peer sr-only"
              />
              {swatches ? (
                <span
                  aria-hidden
                  className={cn(
                    "relative flex size-10 items-center justify-center rounded-full border ring-offset-2 ring-offset-background transition-shadow duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                    checked
                      ? "ring-2 ring-foreground"
                      : !unavailable &&
                          "hover:ring-1 hover:ring-muted-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "size-8 rounded-full ring-1 ring-foreground/10 ring-inset",
                      unavailable && "opacity-50"
                    )}
                    style={{ backgroundColor: candidate.color }}
                  />
                  {unavailable ? (
                    <span className="absolute h-px w-[130%] -rotate-45 bg-foreground/70" />
                  ) : null}
                </span>
              ) : (
                <span
                  aria-hidden
                  className={cn(
                    "flex h-10 min-w-12 items-center justify-center rounded-md border px-3 text-sm whitespace-nowrap transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                    checked
                      ? "border-foreground bg-foreground text-background"
                      : "border-input hover:border-foreground",
                    unavailable && "text-muted-foreground line-through"
                  )}
                >
                  {candidate.label}
                </span>
              )}
              <span className="sr-only">
                {candidate.label}
                {unavailable ? ", sold out" : null}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
