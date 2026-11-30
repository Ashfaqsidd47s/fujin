"use client"

import type { ProductOption } from "@/ecommerce/data/types"
import { cn } from "@/lib/utils"

type OptionGroupProps = {
  option: ProductOption
  value: string
  onValueChange: (value: string) => void
  /** Unique per product on the page, so radio groups never merge. */
  name: string
  /** Swatches for colours, pills for everything else. Defaults by data. */
  display?: "swatch" | "pill"
  /** Word used for unavailable values, read out and shown on hover. */
  unavailableLabel?: string
  /** Smaller pills and swatches, for compact cards and sheets. */
  size?: "default" | "sm"
  className?: string
}

/*
 * Native radios, visually replaced. That gives arrow-key movement, one tab
 * stop per group and correct announcements for free. Unavailable values stay
 * selectable on purpose: a shopper who wants that size should land on it and
 * be offered the next step (a restock alert), not find it greyed out and inert.
 */
export function OptionGroup({
  option,
  value,
  onValueChange,
  name,
  display,
  unavailableLabel = "sold out",
  size = "default",
  className,
}: OptionGroupProps) {
  const mode =
    display ??
    (option.values.every((candidate) => candidate.color) ? "swatch" : "pill")
  const selected = option.values.find((candidate) => candidate.label === value)

  return (
    <fieldset data-slot="option-group" className={cn("min-w-0", className)}>
      <legend className="mb-2.5 flex w-full items-baseline gap-1.5 text-sm">
        <span className="font-medium">{option.name}:</span>
        <span className="text-muted-foreground">
          {value}
          {selected?.available === false ? ` (${unavailableLabel})` : null}
        </span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {option.values.map((candidate) => {
          const unavailable = candidate.available === false
          const checked = candidate.label === value
          return (
            <label
              key={candidate.label}
              data-slot="option-group-value"
              data-checked={checked || undefined}
              data-unavailable={unavailable || undefined}
              title={
                unavailable
                  ? `${candidate.label}, ${unavailableLabel}`
                  : candidate.label
              }
              className="relative cursor-pointer"
            >
              <input
                type="radio"
                name={name}
                value={candidate.label}
                checked={checked}
                onChange={() => onValueChange(candidate.label)}
                className="peer sr-only"
              />
              {mode === "swatch" ? (
                <span
                  aria-hidden
                  className={cn(
                    "relative flex items-center justify-center rounded-full border border-border ring-offset-2 ring-offset-background transition-shadow duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                    size === "sm" ? "size-8" : "size-10",
                    checked
                      ? "ring-2 ring-foreground"
                      : "hover:ring-1 hover:ring-muted-foreground"
                  )}
                >
                  <span
                    className={cn(
                      // The inner ring keeps black and white swatches
                      // visible against a background of the same colour.
                      "rounded-full ring-1 ring-foreground/10 ring-inset",
                      size === "sm" ? "size-6" : "size-8",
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
                    "relative flex items-center justify-center overflow-hidden rounded-md border px-3 text-sm whitespace-nowrap transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                    size === "sm" ? "h-9 min-w-11" : "h-11 min-w-12",
                    checked
                      ? "border-foreground bg-foreground text-background"
                      : "border-input hover:border-foreground",
                    unavailable && !checked && "text-muted-foreground"
                  )}
                >
                  {candidate.label}
                  {unavailable ? (
                    <span
                      className={cn(
                        "pointer-events-none absolute inset-0 m-auto h-px w-[140%] rotate-[-20deg]",
                        checked ? "bg-background/60" : "bg-muted-foreground/60"
                      )}
                    />
                  ) : null}
                </span>
              )}
              <span className="sr-only">
                {candidate.label}
                {unavailable ? `, ${unavailableLabel}` : null}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
