import type * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import type { Store } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"

/*
 * Preview scaffolding only: a plain store header and a placeholder page, so
 * the promises are seen where they usually sit, between the hero and the
 * first product shelf. The header is decorative and hidden from assistive
 * tech.
 */
export function DemoPage({
  store,
  hint,
  children,
}: {
  store: Store
  hint?: string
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
      {children}
      {hint ? <PreviewHint className="mt-6">{hint}</PreviewHint> : null}
      <PageFiller rows={1} />
    </div>
  )
}
