import type * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Call-to-action links for slides. They would leave the preview, so they
 * cancel navigation. `onImage` styles sit on a photograph (white and black
 * are allowed there); the plain styles follow the theme tokens.
 */
const variants = {
  solid:
    "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring focus-visible:ring-offset-background",
  outline:
    "border border-border bg-background text-foreground hover:bg-accent focus-visible:ring-ring focus-visible:ring-offset-background",
  "solid-on-image":
    "bg-white text-neutral-950 hover:bg-white/85 focus-visible:ring-white focus-visible:ring-offset-neutral-950",
  "outline-on-image":
    "border border-white/70 text-white hover:border-white hover:bg-white/10 focus-visible:ring-white focus-visible:ring-offset-neutral-950",
} as const

export function SlideLink({
  variant = "solid",
  className,
  onClick,
  ...props
}: React.ComponentProps<"a"> & { variant?: keyof typeof variants }) {
  return (
    <a
      data-slot="slideshow-link"
      href="#"
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-md px-6 text-sm font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        variants[variant],
        className
      )}
      onClick={(event) => {
        event.preventDefault()
        onClick?.(event)
      }}
      {...props}
    />
  )
}
