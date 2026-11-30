import type * as React from "react"
import { StarIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type RatingProps = React.ComponentProps<"span"> & {
  /** 0–5. Fractions fill the star partially. */
  value: number
  /** Review count, shown as "(128)". */
  count?: number
}

/* Five stars with a clipped overlay, so 4.6 really looks like 4.6. */
function Rating({ value, count, className, ...props }: RatingProps) {
  const clamped = Math.max(0, Math.min(5, value))
  const label =
    count === undefined
      ? `Rated ${clamped.toFixed(1)} out of 5`
      : `Rated ${clamped.toFixed(1)} out of 5 from ${count.toLocaleString("en-US")} reviews`

  return (
    <span
      data-slot="rating"
      role="img"
      aria-label={label}
      className={cn("inline-flex items-center gap-1.5 text-sm", className)}
      {...props}
    >
      <span aria-hidden className="relative inline-flex">
        <span className="flex text-muted-foreground/30">
          {Array.from({ length: 5 }, (_, index) => (
            <StarIcon key={index} className="size-[1em] fill-current" />
          ))}
        </span>
        <span
          className="absolute inset-y-0 left-0 flex overflow-hidden text-foreground"
          style={{ width: `${(clamped / 5) * 100}%` }}
        >
          {Array.from({ length: 5 }, (_, index) => (
            <StarIcon
              key={index}
              className="size-[1em] shrink-0 fill-current"
            />
          ))}
        </span>
      </span>
      {count === undefined ? null : (
        <span aria-hidden className="text-muted-foreground tabular-nums">
          ({count.toLocaleString("en-US")})
        </span>
      )}
    </span>
  )
}

export { Rating, type RatingProps }
