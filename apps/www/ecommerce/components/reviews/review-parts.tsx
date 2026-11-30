import type * as React from "react"
import { BadgeCheckIcon } from "lucide-react"

import type { Review } from "@/ecommerce/data"
import type { Person } from "@/ecommerce/data/types"
import { cn } from "@/lib/utils"

/*
 * Small pieces shared by the reviews variants: dates, author lines and the
 * verified mark. Each variant composes its own card from these.
 */

// Fixed locale and time zone, so the server and the browser print the same
// date and hydration never disagrees.
const dateFormat = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

export function formatReviewDate(iso: string) {
  return dateFormat.format(new Date(`${iso}T12:00:00Z`))
}

/** "Verified buyer · Lisbon" -> "Lisbon". */
export function cityOf(person: Person) {
  const parts = person.detail.split(" · ")
  return parts[parts.length - 1] ?? ""
}

export function initialsOf(person: Person) {
  return person.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .replace(/\W/g, "")
    .slice(0, 2)
    .toUpperCase()
}

export function averageOf(reviews: Review[]) {
  if (reviews.length === 0) return 0
  return (
    reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
  )
}

/* Product reviews are signed with initials: most shoppers never upload a face. */
export function ReviewAvatar({
  person,
  className,
}: {
  person: Person
  className?: string
}) {
  return (
    <span
      data-slot="review-avatar"
      aria-hidden
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground",
        className
      )}
    >
      {initialsOf(person)}
    </span>
  )
}

/*
 * Shown only when the review is tied to an order. The words are always
 * there, so the tick is never the only cue.
 */
export function VerifiedMark({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="review-verified"
      className={cn(
        "inline-flex items-center gap-1 text-xs text-muted-foreground",
        className
      )}
      {...props}
    >
      <BadgeCheckIcon aria-hidden className="size-3.5 text-foreground" />
      Verified buyer
    </span>
  )
}

/* Links that would leave the preview stay where they are. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}
