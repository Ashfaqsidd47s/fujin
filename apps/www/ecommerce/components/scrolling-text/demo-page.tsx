import type * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import type { Store } from "@/ecommerce/data/types"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"

/*
 * Preview scaffolding only: a plain store header, an optional hint and grey
 * page around the band, so the band is seen where it lives, between sections.
 */
export function DemoPage({
  store,
  links,
  hint,
  rowsBefore = 0,
  rowsAfter = 2,
  children,
}: {
  store: Store
  links: string[]
  hint?: string
  rowsBefore?: number
  rowsAfter?: number
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <div
        aria-hidden
        className="flex h-14 items-center justify-between border-b px-4 md:px-8"
      >
        <span className="font-serif text-xl">{store.name}</span>
        <div className="hidden gap-7 text-sm text-muted-foreground lg:flex">
          {links.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </div>
        <div className="flex gap-4 text-muted-foreground">
          <SearchIcon className="size-5" />
          <UserIcon className="size-5" />
          <ShoppingBagIcon className="size-5" />
        </div>
      </div>
      {hint ? (
        <div className="px-4 py-6">
          <PreviewHint>{hint}</PreviewHint>
        </div>
      ) : null}
      {rowsBefore > 0 ? <PageFiller rows={rowsBefore} /> : null}
      {children}
      <PageFiller rows={rowsAfter} />
    </div>
  )
}
