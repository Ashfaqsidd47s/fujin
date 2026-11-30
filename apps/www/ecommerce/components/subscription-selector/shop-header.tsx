"use client"

import { ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { spring } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

type ShopHeaderProps = {
  storeName: string
  links: string[]
  /** Items in the bag. */
  count: number
  /** Read out politely after each add. */
  announcement?: string
  brandClassName?: string
}

/*
 * Preview scaffolding: a slim store header whose bag shows the live count,
 * so every add lands somewhere visible. The badge pops when the count
 * changes and stays still on first render.
 */
export function ShopHeader({
  storeName,
  links,
  count,
  announcement,
  brandClassName = "font-serif text-2xl",
}: ShopHeaderProps) {
  return (
    <header
      data-slot="shop-header"
      className="flex h-14 shrink-0 items-center justify-between gap-4 border-b bg-background px-4 md:px-8"
    >
      <span className={brandClassName}>{storeName}</span>
      <nav
        aria-hidden
        className="hidden gap-7 text-sm text-muted-foreground lg:flex"
      >
        {links.map((link) => (
          <span key={link}>{link}</span>
        ))}
      </nav>
      <span
        data-slot="shop-header-bag"
        className="relative flex size-10 items-center justify-center"
      >
        <ShoppingBagIcon aria-hidden className="size-5" />
        <AnimatePresence initial={false}>
          {count > 0 ? (
            <motion.span
              key={count}
              aria-hidden
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              transition={spring.snappy}
              className={cn(
                "absolute top-0 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground tabular-nums"
              )}
            >
              {count}
            </motion.span>
          ) : null}
        </AnimatePresence>
        <span className="sr-only">
          Bag, {count} {count === 1 ? "item" : "items"}
        </span>
      </span>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </header>
  )
}
