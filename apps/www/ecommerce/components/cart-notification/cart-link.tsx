"use client"

import type * as React from "react"
import { ShoppingBagIcon } from "lucide-react"
import { motion } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

/*
 * The header bag as a link: with a notification instead of a drawer, the
 * bag icon goes to the cart page. In the preview it stays put.
 */
export function CartLink({
  count,
  className,
  ...props
}: React.ComponentProps<"a"> & { count: number }) {
  return (
    <a
      href="#"
      data-slot="cart-link"
      aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
      onClick={(event) => event.preventDefault()}
      className={cn(
        "relative inline-flex size-11 items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      {...props}
    >
      <ShoppingBagIcon aria-hidden className="size-5" />
      {count > 0 ? (
        // Remounts on every change, so the new count pops in.
        <motion.span
          key={count}
          aria-hidden
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: duration.base, ease: ease.out }}
          className="absolute top-1 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] leading-none font-semibold text-primary-foreground tabular-nums"
        >
          {count}
        </motion.span>
      ) : null}
    </a>
  )
}
