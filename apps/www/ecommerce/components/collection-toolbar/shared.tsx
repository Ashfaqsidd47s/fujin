"use client"

import * as React from "react"
import { SearchIcon, ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import type { Badge, Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/*
 * Shared by the collection-toolbar variants: sorting, a small filter model,
 * the page around the grid and the product tile in grid and list form.
 */

export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

export function plural(count: number, word = "product") {
  return `${count} ${count === 1 ? word : `${word}s`}`
}

export function isAvailable(product: Product) {
  return product.inventory > 0 && !product.badges.includes("sold-out")
}

/* ------------------------------------------------------------------------ */
/* Sort                                                                      */
/* ------------------------------------------------------------------------ */

export type SortId =
  "featured" | "best-selling" | "rating" | "price-asc" | "price-desc"

export const sortOptions: { id: SortId; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "best-selling", label: "Best selling" },
  { id: "rating", label: "Highest rated" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
]

export function sortLabel(sort: SortId) {
  return sortOptions.find((option) => option.id === sort)?.label ?? ""
}

/** Featured keeps the merchant's order; the others are stable sorts. */
export function sortProducts(products: Product[], sort: SortId) {
  const list = [...products]
  if (sort === "best-selling")
    list.sort((a, b) => b.rating.count - a.rating.count)
  if (sort === "rating")
    list.sort((a, b) => b.rating.average - a.rating.average)
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price)
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price)
  return list
}

/* ------------------------------------------------------------------------ */
/* Filters                                                                   */
/* ------------------------------------------------------------------------ */

/**
 * One filter a shopper can apply. Filters in the same `group` widen each
 * other (Coffee or Pantry); different groups narrow (Pantry, in stock).
 */
export type FilterDef = {
  id: string
  label: string
  group: string
  test: (product: Product) => boolean
}

export function applyFilters(
  products: Product[],
  defs: FilterDef[],
  active: string[],
  /** Ignore this group, to count what each of its values would give. */
  skipGroup?: string
) {
  const chosen = defs.filter(
    (def) => active.includes(def.id) && def.group !== skipGroup
  )
  const groups = new Map<string, FilterDef[]>()
  for (const def of chosen) {
    groups.set(def.group, [...(groups.get(def.group) ?? []), def])
  }
  return products.filter((product) =>
    [...groups.values()].every((group) =>
      group.some((def) => def.test(product))
    )
  )
}

/** Results a filter would give if it were added to everything else applied. */
export function countFor(
  products: Product[],
  defs: FilterDef[],
  active: string[],
  def: FilterDef
) {
  return applyFilters(products, defs, active, def.group).filter(def.test).length
}

/* ------------------------------------------------------------------------ */
/* Page                                                                      */
/* ------------------------------------------------------------------------ */

/**
 * Preview scaffolding: a plain store header and the collection heading. The
 * live region reads the result count once per change.
 */
export function CollectionPage({
  storeName,
  nav,
  crumb,
  title,
  blurb,
  resultCount,
  hint,
  headingRef,
  children,
  className,
}: {
  storeName: string
  nav: string[]
  crumb: string
  title: string
  blurb?: string
  resultCount: number
  hint?: string
  headingRef?: React.Ref<HTMLHeadingElement>
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("min-h-svh bg-background", className)}>
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
          <span className="font-serif text-xl whitespace-nowrap">
            {storeName}
          </span>
          <div
            aria-hidden
            className="hidden flex-1 justify-center gap-7 text-sm text-muted-foreground lg:flex"
          >
            {nav.map((item) => (
              <span
                key={item}
                className={cn(item === crumb && "text-foreground")}
              >
                {item}
              </span>
            ))}
          </div>
          <div aria-hidden className="flex gap-4 text-muted-foreground">
            <SearchIcon className="size-5" />
            <ShoppingBagIcon className="size-5" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-16 md:px-8 md:pt-8">
        <p className="text-xs text-muted-foreground">
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Home
          </a>
          <span aria-hidden className="px-1.5">
            /
          </span>
          {crumb}
        </p>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-2 font-serif text-3xl outline-none md:text-4xl"
        >
          {title}
        </h1>
        {blurb ? (
          <p className="mt-2 max-w-xl text-sm text-pretty text-muted-foreground">
            {blurb}
          </p>
        ) : null}
        {hint ? (
          <PreviewHint className="mx-0 mt-4 text-left">{hint}</PreviewHint>
        ) : null}
        {children}
      </main>
      <p role="status" className="sr-only">
        {`${plural(resultCount)} shown`}
      </p>
    </div>
  )
}

/** A number that rolls up or down when it changes, like an odometer. */
export function RollingNumber({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  // Which way to roll is derived from the previous value, during render
  // (React's pattern for state that follows a prop), not in an effect.
  const [previous, setPrevious] = React.useState(value)
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const reducedMotion = useReducedMotion()
  if (previous !== value) {
    setPrevious(value)
    setDirection(value > previous ? 1 : -1)
  }

  return (
    <span
      className={cn(
        "relative inline-flex overflow-hidden tabular-nums",
        className
      )}
    >
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <motion.span
          key={value}
          custom={direction}
          variants={{
            enter: (from: 1 | -1) => ({
              y: reducedMotion ? 0 : `${from * 100}%`,
              opacity: 0,
            }),
            center: { y: 0, opacity: 1 },
            exit: (from: 1 | -1) => ({
              y: reducedMotion ? 0 : `${from * -100}%`,
              opacity: 0,
            }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: duration.base, ease: ease.out }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/* ------------------------------------------------------------------------ */
/* Product tile                                                              */
/* ------------------------------------------------------------------------ */

const badgeLabels: Record<Badge, string> = {
  new: "New",
  sale: "Sale",
  bestseller: "Bestseller",
  "low-stock": "Low stock",
  "sold-out": "Sold out",
  preorder: "Pre-order",
  limited: "Limited",
}

/* One badge, the most decisive one, so the photograph stays the loudest. */
function tileBadge(product: Product): Badge | null {
  if (!isAvailable(product)) return "sold-out"
  if (product.badges.includes("sale")) return "sale"
  return product.badges[0] ?? null
}

export function TileBadge({
  product,
  className,
}: {
  product: Product
  className?: string
}) {
  const badge = tileBadge(product)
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

export function ProductTile({
  product,
  sizes,
}: {
  product: Product
  sizes: string
}) {
  const [image] = product.images
  const soldOut = !isAvailable(product)

  return (
    <article data-slot="product-tile" className="group/tile relative">
      <div className="relative overflow-hidden rounded-md bg-muted">
        {image ? (
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes={sizes}
            className={cn(
              "ease-out-quint transition-transform duration-500 motion-reduce:transition-none pointer-fine:group-hover/tile:scale-[1.03]",
              soldOut && "opacity-70"
            )}
          />
        ) : null}
        <TileBadge product={product} className="absolute top-2 left-2" />
      </div>
      <div className="mt-3 flex flex-col gap-1 text-sm">
        <h3 className="leading-snug">
          {/* The link covers the whole tile, so the image is a target too. */}
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.title}
          </a>
        </h3>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-muted-foreground"
        />
      </div>
    </article>
  )
}
