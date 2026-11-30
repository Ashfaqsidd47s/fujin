"use client"

import type * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import type { Store } from "@/ecommerce/data/types"
import { PageFiller } from "@/ecommerce/ui/preview"

/*
 * Preview scaffolding only: a plain store header above the tiles and
 * placeholder content below them, so the section is seen inside a page.
 */
export function DemoPage({
  store,
  links,
  below,
  children,
}: {
  store: Store
  links: string[]
  /** Hints shown between the section and the rest of the page. */
  below?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <header
        aria-hidden
        className="flex h-14 items-center justify-between border-b px-4 md:px-8"
      >
        <span className="font-serif text-xl tracking-tight">{store.name}</span>
        <span className="hidden gap-7 text-sm lg:flex">
          {links.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </span>
        <span className="flex items-center gap-4 text-muted-foreground">
          <SearchIcon className="size-5" />
          <UserIcon className="hidden size-5 sm:block" />
          <ShoppingBagIcon className="size-5" />
        </span>
      </header>
      <main>
        {children}
        {below}
        <PageFiller rows={2} />
      </main>
    </div>
  )
}

/* Links that would leave the preview stay on the page. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}
