import type * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import type { Store } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"

/*
 * Preview scaffolding only: a plain store header above the section and a
 * placeholder page below it, so the collection list is seen where it lives,
 * part way down a home page. The header is decorative and hidden from
 * assistive tech.
 */
export function DemoPage({
  store,
  hint,
  filler = 2,
  children,
}: {
  store: Store
  hint?: string
  filler?: number
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <div
        aria-hidden
        className="flex h-14 items-center justify-between border-b px-4 md:px-8"
      >
        <span className="font-serif text-xl tracking-tight md:text-2xl">
          {store.name}
        </span>
        <div className="hidden gap-7 text-sm lg:flex">
          {store.collections.slice(0, 5).map((collection) => (
            <span key={collection.handle}>{collection.title}</span>
          ))}
        </div>
        <div className="flex items-center gap-4 text-muted-foreground">
          <SearchIcon className="size-5" />
          <UserIcon className="hidden size-5 sm:block" />
          <ShoppingBagIcon className="size-5" />
        </div>
      </div>
      {hint ? <PreviewHint className="mt-6">{hint}</PreviewHint> : null}
      {children}
      <PageFiller rows={filler} />
    </div>
  )
}

/* Links that would open a collection page; the preview stays where it is. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

/** "24 styles", "1 piece": the count with a noun that agrees with it. */
export function countLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}
