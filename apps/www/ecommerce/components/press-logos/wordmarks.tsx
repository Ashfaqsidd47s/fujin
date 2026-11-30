import type * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Invented publications, each set as a type-only wordmark. Real mastheads
 * are trademarks and never appear here; a store swaps in its own logos as
 * SVGs with the publication's name as their accessible label.
 *
 * Each mark is sized optically, not by font size alone: a tracked capital
 * mark at 13px weighs about the same on the page as a serif at 24px.
 */
export type Publication = {
  id: string
  name: string
  className: string
}

export const publications: Publication[] = [
  {
    id: "saturday-edit",
    name: "The Saturday Edit",
    className: "font-serif text-[1.625rem] italic leading-none",
  },
  {
    id: "meridian",
    name: "Meridian",
    className:
      "text-[0.8125rem] font-semibold uppercase tracking-[0.32em] leading-none",
  },
  {
    id: "field-and-fold",
    name: "Field & Fold",
    className: "font-serif text-[1.625rem] leading-none tracking-tight",
  },
  {
    id: "kiln",
    name: "kiln.",
    className:
      "text-[1.625rem] font-bold lowercase tracking-tighter leading-none",
  },
  {
    id: "northern-review",
    name: "Northern Review",
    className:
      "font-serif text-[1.375rem] leading-none [font-variant:small-caps] tracking-wide",
  },
  {
    id: "parcel",
    name: "Parcel",
    className:
      "font-mono text-[0.9375rem] font-medium uppercase tracking-[0.25em] leading-none",
  },
  {
    id: "loam",
    name: "Loam",
    className: "text-[1.5rem] font-extrabold tracking-tight leading-none",
  },
  {
    id: "common-room",
    name: "Common Room",
    className: "font-mono text-[0.9375rem] lowercase leading-none",
  },
]

export function publication(id: string) {
  const found = publications.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Unknown publication: ${id}`)
  return found
}

/* The mark is text, so its name is what a screen reader hears. */
export function Wordmark({
  publication,
  className,
  ...props
}: React.ComponentProps<"span"> & { publication: Publication }) {
  return (
    <span
      data-slot="press-logo"
      className={cn(
        "inline-flex items-center whitespace-nowrap select-none",
        publication.className,
        className
      )}
      {...props}
    >
      {publication.name}
    </span>
  )
}
