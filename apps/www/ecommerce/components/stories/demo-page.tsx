import type * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import type { Store } from "@/ecommerce/data/types"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"

/*
 * Preview scaffolding only: a plain store header above the stories and a
 * placeholder page below, so they are seen where they live.
 */
export function DemoPage({
  store,
  links,
  hint,
  children,
}: {
  store: Store
  links: string[]
  hint?: string
  children: React.ReactNode
}) {
  return (
    <>
      <div
        aria-hidden
        className="flex h-14 shrink-0 items-center justify-between border-b bg-background px-4 md:px-8"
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
          <ShoppingBagIcon className="size-5" />
        </div>
      </div>
      {children}
      {hint ? <PreviewHint className="mt-6">{hint}</PreviewHint> : null}
      <PageFiller rows={2} />
    </>
  )
}
