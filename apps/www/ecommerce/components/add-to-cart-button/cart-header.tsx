"use client"

import type * as React from "react"
import { ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

type CartHeaderProps = {
  storeName: string
  count: number
  /** Shown beside the icon when given, as grocery stores do. */
  subtotal?: number
  /** Read out politely after each add. */
  announcement?: string
  /** The icon a flying thumbnail aims for. */
  iconRef?: React.Ref<HTMLSpanElement>
  brandClassName?: string
}

/*
 * Preview scaffolding: a slim header whose bag shows the live count. The
 * icon nudges and the badge pops whenever the count changes, so every
 * variant's add lands somewhere visible. Neither moves on first render.
 */
export function CartHeader({
  storeName,
  count,
  subtotal,
  announcement,
  iconRef,
  brandClassName = "font-serif text-2xl",
}: CartHeaderProps) {
  return (
    <header
      data-slot="cart-header"
      className="flex h-14 items-center justify-between border-b bg-background px-4 md:px-8"
    >
      <span className={brandClassName}>{storeName}</span>
      <div className="flex items-center gap-2.5 text-sm">
        {subtotal !== undefined ? (
          <span aria-hidden className="font-medium tabular-nums">
            {formatMoney(subtotal)}
          </span>
        ) : null}
        <span
          ref={iconRef}
          data-slot="cart-header-icon"
          className="relative flex size-10 items-center justify-center"
        >
          <motion.span
            // Re-mounts per count, so the nudge replays on every change.
            key={count}
            initial={{ scale: 1 }}
            animate={count > 0 ? { scale: [1, 1.18, 1] } : { scale: 1 }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="flex"
          >
            <ShoppingBagIcon aria-hidden className="size-5" />
          </motion.span>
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
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </header>
  )
}
