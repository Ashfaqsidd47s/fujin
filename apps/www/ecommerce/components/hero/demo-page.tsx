import type * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import type { Store } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

/*
 * Preview scaffolding only: a plain store header above the hero and a
 * placeholder page below it, so the hero is seen as the first screen of a
 * home page. The header is decorative (hidden from assistive tech); a hero
 * that adds to the cart passes `cartCount` so the badge visibly changes.
 */
export function DemoPage({
  store,
  links,
  cartCount = 0,
  hint,
  children,
}: {
  store: Store
  links: string[]
  cartCount?: number
  hint?: string
  children: React.ReactNode
}) {
  return (
    <>
      <div
        aria-hidden
        className="relative z-20 flex h-14 shrink-0 items-center justify-between border-b bg-background px-4 md:px-8"
      >
        <span className="font-serif text-xl tracking-tight md:text-2xl">
          {store.name}
        </span>
        <div className="hidden gap-7 text-sm lg:flex">
          {links.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </div>
        <div className="flex items-center gap-4 text-muted-foreground">
          <SearchIcon className="size-5" />
          <UserIcon className="hidden size-5 sm:block" />
          <span className="relative">
            <ShoppingBagIcon className="size-5" />
            <span
              key={cartCount}
              className={cn(
                "absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-primary text-[0.625rem] font-medium text-primary-foreground tabular-nums",
                cartCount === 0 && "invisible",
                // A short bump each time the count changes (the key remounts it).
                "motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-50"
              )}
            >
              {cartCount}
            </span>
          </span>
        </div>
      </div>
      {children}
      {hint ? <PreviewHint className="mt-8">{hint}</PreviewHint> : null}
      <PageFiller rows={2} />
    </>
  )
}

/** The hero's box: the first screen below the header, within sane limits. */
export const heroHeightClassName =
  "h-[calc(100svh-3.5rem)] min-h-[34rem] max-h-[56rem]"
