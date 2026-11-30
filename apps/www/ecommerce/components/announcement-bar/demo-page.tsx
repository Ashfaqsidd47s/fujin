import type * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"

const links = ["New in", "Clothing", "Shoes", "Accessories", "Journal"]

/*
 * Preview scaffolding only: a plain header and placeholder page, so the bar
 * is seen where it lives, above the header.
 */
export function DemoPage({
  hint,
  children,
}: {
  hint?: string
  children: React.ReactNode
}) {
  return (
    <>
      {children}
      <div
        aria-hidden
        className="flex h-16 items-center justify-between border-b px-4 md:px-8"
      >
        <span className="font-serif text-2xl">Maison Verre</span>
        <div className="hidden gap-7 text-sm md:flex">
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
      {hint ? <PreviewHint className="mt-8">{hint}</PreviewHint> : null}
      <PageFiller rows={2} />
    </>
  )
}
