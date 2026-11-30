"use client"

import * as React from "react"
import { CheckIcon, PlusIcon, ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Badge, Product, Store } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/*
 * Shared by the featured-collection variants: the page the shelf sits on,
 * a cart that announces each add, and the product tile most variants use.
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

/* Links that would open a product or collection page; the preview stays. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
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
 * hears what went in without leaving the shelf.
 */
export function useShelfCart() {
  const { add, count } = useDemoCart()
  const [announcement, setAnnouncement] = React.useState("")

  const addToBag = React.useCallback(
    (product: Product, options = defaultOptions(product)) => {
      add(product, 1, options)
      const summary = Object.values(options).join(", ")
      const total = count + 1
      setAnnouncement(
        `${product.title}${summary ? `, ${summary},` : ""} added to your bag. ${total} ${total === 1 ? "item" : "items"} in your bag.`
      )
    },
    [add, count]
  )

  return { count, addToBag, announcement }
}

function BagCount({ count }: { count: number }) {
  return (
    <span
      data-slot="demo-bag"
      role="img"
      aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
      className="flex items-center gap-2 text-sm"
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
 * Preview scaffolding: a store header with a live bag count above the shelf
 * and a placeholder page below it, so the section is seen part way down a
 * home page.
 */
export function ShelfPage({
  store,
  bagCount,
  announcement,
  hint,
  filler = 1,
  children,
}: {
  store: Store
  bagCount: number
  announcement: string
  hint?: string
  filler?: number
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-8">
          <span className="font-serif text-xl tracking-tight md:text-2xl">
            {store.name}
          </span>
          <BagCount count={bagCount} />
        </div>
      </header>
      {hint ? <PreviewHint className="mt-6">{hint}</PreviewHint> : null}
      {children}
      <PageFiller rows={filler} />
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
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

/* One badge per tile; the most decisive state wins. */
export function TileBadge({
  product,
  className,
}: {
  product: Product
  className?: string
}) {
  const badge: Badge | null = isSoldOut(product)
    ? "sold-out"
    : product.badges.includes("sale")
      ? "sale"
      : (product.badges[0] ?? null)
  if (!badge) return null
  return (
    <span
      data-slot="product-tile-badge"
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

/* Plus, then a tick for two seconds after adding. */
export function AddIcon({ added }: { added: boolean }) {
  return (
    <span aria-hidden className="relative size-4 shrink-0">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={added ? "added" : "add"}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ duration: duration.fast, ease: ease.out }}
          className="absolute inset-0"
        >
          {added ? (
            <CheckIcon className="size-4" />
          ) : (
            <PlusIcon className="size-4" />
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/*
 * The product tile the shelves share. Quick add is always visible (a round
 * button on the photograph's corner, within thumb reach), never hover-only;
 * the second photograph is a fine-pointer extra.
 */
export function ProductTile({
  product,
  sizes,
  onAdd,
  showBadge = true,
  className,
}: {
  product: Product
  sizes: string
  onAdd: (product: Product) => void
  showBadge?: boolean
  className?: string
}) {
  const [added, flashAdded] = useTransientFlag()
  const soldOut = isSoldOut(product)
  const [primary, alternate] = product.images
  const options = defaultOptions(product)
  const summary = Object.values(options).join(" · ")

  return (
    <article
      data-slot="product-tile"
      className={cn("group/tile relative flex flex-col gap-3", className)}
    >
      <div
        data-slot="product-tile-media"
        className="relative overflow-hidden rounded-lg bg-muted"
      >
        {primary ? (
          <StoreImage
            image={primary}
            ratio={4 / 5}
            sizes={sizes}
            maxWidth={828}
            className={cn(soldOut && "opacity-70")}
          />
        ) : null}
        {alternate && !soldOut ? (
          <StoreImage
            image={alternate}
            ratio={4 / 5}
            sizes={sizes}
            maxWidth={828}
            alt=""
            className="ease-out-quint absolute inset-0 hidden opacity-0 transition-opacity duration-400 group-hover/tile:opacity-100 motion-reduce:transition-none pointer-fine:block"
          />
        ) : null}
        {showBadge || soldOut ? (
          <TileBadge product={product} className="absolute top-2.5 left-2.5" />
        ) : null}
        {soldOut ? null : (
          <button
            type="button"
            data-slot="product-tile-add"
            data-added={added || undefined}
            // One explicit name: the product and the option it will add.
            aria-label={`${added ? "Added" : "Add to bag"}: ${product.title}${summary ? `, ${summary}` : ""}`}
            onClick={() => {
              onAdd(product)
              flashAdded()
            }}
            className={cn(
              // The hairline ring keeps the button's edge visible on dark
              // photographs in dark mode.
              "absolute right-2.5 bottom-2.5 z-10 inline-flex h-10 min-w-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-background px-2.5 text-sm font-medium text-foreground shadow-sm ring-1 ring-border outline-none",
              "transition-colors duration-150 hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              "data-added:bg-primary data-added:text-primary-foreground"
            )}
          >
            <AddIcon added={added} />
            {/* The word appears beside the icon only once something was added. */}
            {added ? <span aria-hidden>Added</span> : null}
          </button>
        )}
      </div>

      <div data-slot="product-tile-info" className="flex flex-col gap-1">
        <h3 className="text-sm leading-snug font-medium">
          {/* The stretched link makes the whole tile open the product. */}
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-background"
          >
            {product.title}
          </a>
        </h3>
        <p className="line-clamp-1 text-xs text-muted-foreground">
          {product.type}
        </p>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className={cn("text-sm", soldOut && "text-muted-foreground")}
        />
      </div>
    </article>
  )
}
