"use client"

import * as React from "react"
import { CheckIcon, PlusIcon, ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Product, Store } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/*
 * Shared by the related-products variants: the product page they sit at
 * the bottom of, a bag that announces each add, and the product card.
 */

/* Links that would open another product page; the preview stays put. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

export function findProduct(store: Store, id: string) {
  const product = store.products.find((candidate) => candidate.id === id)
  if (!product) throw new Error(`No product ${id} in ${store.name}`)
  return product
}

export function isSoldOut(product: Product) {
  return product.inventory <= 0 || product.badges.includes("sold-out")
}

/* The demo cart plus one polite sentence per add. */
export function useBag() {
  const { add, count } = useDemoCart()
  const [announcement, setAnnouncement] = React.useState("")

  const addToBag = React.useCallback(
    (product: Product) => {
      const options = defaultOptions(product)
      add(product, 1, options)
      const total = count + 1
      const summary = Object.values(options).join(", ")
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
 * Preview scaffolding: a store header with a live bag count, then a hint,
 * then whatever product page sits above the section.
 */
export function ProductPage({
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
      {hint ? <PreviewHint className="mt-5">{hint}</PreviewHint> : null}
      {children}
      {filler > 0 ? <PageFiller rows={filler} /> : null}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}

/*
 * True for two seconds after `trigger()`. Triggering again restarts the
 * clock, so a second add keeps the confirmation up.
 */
function useTransientFlag(ms = 2000) {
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
 * The card the recommendation variants share. Quick add is always visible
 * (never hover-only) and names the product it adds; the title is the one
 * link, stretched over the card. `onOpen` runs when that link is followed.
 */
export function ProductCard({
  product,
  sizes,
  onAdd,
  onOpen,
  className,
}: {
  product: Product
  sizes: string
  onAdd: (product: Product) => void
  onOpen?: (product: Product) => void
  className?: string
}) {
  const [added, flashAdded] = useTransientFlag()
  const soldOut = isSoldOut(product)
  const [primary, alternate] = product.images
  const options = defaultOptions(product)
  const summary = Object.values(options).join(" · ")

  return (
    <article
      data-slot="product-card"
      className={cn("group/card relative flex flex-col gap-3", className)}
    >
      <div
        data-slot="product-card-media"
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
        {/* The second photograph is a fine-pointer extra, never the only cue. */}
        {alternate && !soldOut ? (
          <StoreImage
            image={alternate}
            ratio={4 / 5}
            sizes={sizes}
            maxWidth={828}
            alt=""
            className="ease-out-quint absolute inset-0 hidden opacity-0 transition-opacity duration-400 group-hover/card:opacity-100 motion-reduce:transition-none pointer-fine:block"
          />
        ) : null}
        {soldOut ? (
          <span className="absolute top-2.5 left-2.5 inline-flex h-6 items-center rounded-full bg-muted px-2.5 text-[0.6875rem] font-medium text-muted-foreground">
            Sold out
          </span>
        ) : (
          <button
            type="button"
            data-slot="product-card-add"
            data-added={added || undefined}
            aria-label={`${added ? "Added" : "Add to bag"}: ${product.title}${summary ? `, ${summary}` : ""}`}
            onClick={() => {
              onAdd(product)
              flashAdded()
            }}
            className="absolute right-2.5 bottom-2.5 z-10 inline-flex h-10 min-w-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-background px-2.5 text-sm font-medium text-foreground shadow-sm ring-1 ring-border transition-colors duration-150 outline-none hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-added:bg-primary data-added:text-primary-foreground"
          >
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
            {added ? <span aria-hidden>Added</span> : null}
          </button>
        )}
      </div>
      <div data-slot="product-card-info" className="flex flex-col gap-1">
        <h3 className="text-sm leading-snug font-medium">
          <a
            href="#"
            onClick={(event) => {
              event.preventDefault()
              onOpen?.(product)
            }}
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
