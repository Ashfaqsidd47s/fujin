"use client"

import * as React from "react"
import { ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Badge, Product, Store } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

/*
 * Shared by every product-card variant: the store page the grid sits on, the
 * badges, the "added" flag and the cart that announces what was added.
 */

export function pickProducts(store: Store, ids: string[]) {
  return ids.flatMap((id) => {
    const product = store.products.find((candidate) => candidate.id === id)
    return product ? [product] : []
  })
}

export function isSoldOut(product: Product) {
  return product.inventory <= 0 || product.badges.includes("sold-out")
}

/** "30 ml" or "Camel · M": the chosen options, for labels and announcements. */
export function optionSummary(options: Record<string, string>) {
  return Object.values(options).join(" · ")
}

/* Links that would open a product page; the preview stays where it is. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

const badgeLabels: Record<Badge, string> = {
  new: "New",
  sale: "Sale",
  bestseller: "Bestseller",
  "low-stock": "Low stock",
  "sold-out": "Sold out",
  preorder: "Pre-order",
  limited: "Limited",
}

/*
 * One badge per card. Two or three stacked pills compete with the
 * photograph; the most decisive state wins: sold out, then sale, then the rest.
 */
export function primaryBadge(product: Product): Badge | null {
  if (isSoldOut(product)) return "sold-out"
  if (product.badges.includes("sale")) return "sale"
  return product.badges[0] ?? null
}

export function CardBadge({
  product,
  className,
}: {
  product: Product
  className?: string
}) {
  const badge = primaryBadge(product)
  if (!badge) return null
  return (
    <span
      data-slot="product-card-badge"
      data-badge={badge}
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2.5 text-[0.6875rem] font-medium tracking-wide",
        badge === "sale"
          ? "bg-destructive text-destructive-foreground"
          : badge === "sold-out"
            ? "bg-muted text-muted-foreground"
            : "bg-background text-foreground",
        className
      )}
    >
      {badgeLabels[badge]}
    </span>
  )
}

/*
 * True for `ms` after `trigger()`. Triggering again restarts the clock, so a
 * second quick add keeps the confirmation up instead of cutting it short.
 */
export function useTransientFlag(ms = 2000) {
  const [active, setActive] = React.useState(false)
  const [token, setToken] = React.useState(0)

  React.useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(() => setActive(false), ms)
    return () => window.clearTimeout(timer)
  }, [active, token, ms])

  const trigger = React.useCallback(() => {
    setActive(true)
    setToken((current) => current + 1)
  }, [])

  return [active, trigger] as const
}

/*
 * The demo cart plus one polite announcement per add, so a screen reader
 * hears what went in and the new total without leaving the card.
 */
export function useCardCart() {
  const cart = useDemoCart()
  const [announcement, setAnnouncement] = React.useState("")
  const { add, count } = cart

  const addToBag = React.useCallback(
    (product: Product, quantity = 1, options = defaultOptions(product)) => {
      add(product, quantity, options)
      const summary = optionSummary(options)
      const total = count + quantity
      setAnnouncement(
        `${quantity > 1 ? `${quantity} × ` : ""}${product.title}${summary ? `, ${summary},` : ""} added to your bag. ${total} ${total === 1 ? "item" : "items"} in your bag.`
      )
    },
    [add, count]
  )

  return { count, addToBag, announcement }
}

/* The bag in the header: the count rolls up when something is added. */
function BagCount({ count }: { count: number }) {
  return (
    <span
      data-slot="demo-bag"
      className="flex items-center gap-2 text-sm"
      aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
      role="img"
    >
      <ShoppingBagIcon aria-hidden className="size-5" />
      <span
        aria-hidden
        className="relative inline-flex h-5 min-w-5 items-center justify-center overflow-hidden rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground tabular-nums"
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={count}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: duration.base, ease: ease.out }}
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  )
}

/*
 * Preview scaffolding: a plain store header with a live bag count, and a
 * collection heading, so the grid is seen where it lives.
 */
export function CollectionPage({
  store,
  title,
  count,
  bagCount,
  announcement,
  hint,
  children,
}: {
  store: Store
  title: string
  count: number
  bagCount: number
  announcement: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-8">
          <span className="font-serif text-xl">{store.name}</span>
          <BagCount count={bagCount} />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pt-8 pb-16 md:px-8 md:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h1 className="font-serif text-2xl md:text-3xl">{title}</h1>
          <p className="text-sm text-muted-foreground">{count} products</p>
        </div>
        {hint ? (
          <PreviewHint className="mx-0 mt-4 text-left">{hint}</PreviewHint>
        ) : null}
        <div className="mt-6 md:mt-8">{children}</div>
      </main>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}

export const gridClassName =
  "grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10"
