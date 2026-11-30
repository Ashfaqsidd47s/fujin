import type * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import type { Product, Store } from "@/ecommerce/data/types"
import { cn } from "@/lib/utils"

/** A demo product by handle. Throws early if the catalogue changes under us. */
export function findProduct(store: Store, handle: string): Product {
  const product = store.products.find((item) => item.handle === handle)
  if (!product) throw new Error(`No product "${handle}" in ${store.name}`)
  return product
}

/*
 * Preview scaffolding only: a quiet store header so the details are seen on
 * a product page, not floating on their own. It is hidden from assistive
 * technology and holds nothing focusable, so it never pretends to work.
 */
export function PageHeader({
  storeName,
  links,
  brandClassName = "font-serif text-2xl",
}: {
  storeName: string
  links: string[]
  brandClassName?: string
}) {
  return (
    <div
      aria-hidden
      className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-8"
    >
      <span className={brandClassName}>{storeName}</span>
      <span className="hidden gap-7 text-sm lg:flex">
        {links.map((link) => (
          <span key={link}>{link}</span>
        ))}
      </span>
      <span className="flex gap-4 text-muted-foreground">
        <SearchIcon className="hidden size-5 md:block" />
        <UserIcon className="hidden size-5 md:block" />
        <ShoppingBagIcon className="size-5" />
      </span>
    </div>
  )
}

/** A small uppercase label above a heading: product type, section name. */
export function Eyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-xs tracking-[0.14em] text-muted-foreground uppercase",
        className
      )}
      {...props}
    />
  )
}
