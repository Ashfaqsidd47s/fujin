"use client"

import type * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import type { Product, Store } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { currencyLabel, formatIn, languages, type Market } from "./markets"

/** Every link in a preview stays on the page. */
export function stay(event: React.MouseEvent) {
  event.preventDefault()
}

export const linkClassName =
  "rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"

/*
 * `Price` from the shared UI formats US dollars only, so the market previews
 * carry their own: the same reading order for screen readers ("Sale price
 * €88, regular price €110"), in the chosen currency and language.
 */
export function MarketPrice({
  product,
  market,
  language,
  className,
}: {
  product: Product
  market: Market
  language: string
  className?: string
}) {
  const onSale =
    product.compareAtPrice !== undefined &&
    product.compareAtPrice > product.price

  return (
    <span
      data-slot="market-price"
      className={cn(
        "relative inline-flex flex-wrap items-baseline gap-x-2 tabular-nums",
        className
      )}
    >
      {/* The figures cross-fade when the currency changes, so the eye
          catches that every price on the page moved together. */}
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={`${market.code}-${language}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: duration.fast, ease: ease.out }}
          className="inline-flex flex-wrap items-baseline gap-x-2"
        >
          {onSale ? <span className="sr-only">Sale price</span> : null}
          <span className={cn(onSale && "text-destructive")}>
            {formatIn(product.price, market, language)}
          </span>
          {onSale && product.compareAtPrice ? (
            <>
              <span className="sr-only">Regular price</span>
              <s className="text-muted-foreground">
                {formatIn(product.compareAtPrice, market, language)}
              </s>
            </>
          ) : null}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** One sentence that names the market, for status lines and live regions. */
export function marketSentence(market: Market, language: string) {
  const name = languages[language]?.label ?? "English"
  return `Shopping in ${market.country}, prices in ${currencyLabel(market)}, in ${name}`
}

/*
 * Preview scaffolding: a plain store header, so the selector is seen where
 * it lives. `children` fills the utility slot on the right.
 */
export function StoreHeader({
  store,
  links,
  children,
}: {
  store: Store
  links: string[]
  children?: React.ReactNode
}) {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 md:px-8">
        <a
          href="#"
          onClick={stay}
          className="rounded-sm font-serif text-2xl leading-none whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {store.name}
          <span className="sr-only">, home</span>
        </a>
        <nav aria-label="Main" className="hidden flex-1 lg:block">
          <ul className="flex gap-6 text-sm">
            {links.map((link) => (
              <li key={link}>
                <a href="#" onClick={stay} className={linkClassName}>
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {children}
        </div>
      </div>
    </header>
  )
}

/*
 * Four products whose prices follow the chosen market, so a change of
 * country visibly does something. `compact` is a "Recently viewed" strip of
 * small thumbnails, for pages where the shelf is not the point.
 */
export function PriceShelf({
  store,
  market,
  language,
  title,
  compact = false,
  className,
}: {
  store: Store
  market: Market
  language: string
  title: string
  compact?: boolean
  className?: string
}) {
  const products = store.products.slice(0, 4)

  return (
    <section
      aria-label={title}
      className={cn("mx-auto w-full max-w-6xl px-4 md:px-8", className)}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className={cn("font-serif", compact ? "text-2xl" : "text-3xl")}>
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">
          Prices in {currencyLabel(market)}
        </p>
      </div>
      <ul
        className={cn(
          "mt-5 grid",
          compact
            ? "gap-3 sm:grid-cols-2 lg:grid-cols-4"
            : "grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4"
        )}
      >
        {products.map((product) => (
          <li key={product.id}>
            <a
              href="#"
              onClick={stay}
              className={cn(
                "group flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
                compact ? "items-center gap-3" : "flex-col gap-2"
              )}
            >
              <span
                className={cn(
                  "block shrink-0 overflow-hidden rounded-md",
                  compact && "w-16"
                )}
              >
                {product.images[0] ? (
                  <StoreImage
                    image={product.images[0]}
                    ratio={compact ? 4 / 5 : 1}
                    sizes={compact ? "64px" : "(min-width: 768px) 260px, 50vw"}
                    maxWidth={640}
                  />
                ) : null}
              </span>
              <span
                className={cn(
                  "flex min-w-0 flex-col gap-1",
                  !compact && "contents"
                )}
              >
                <span className="text-sm leading-snug group-hover:underline group-hover:underline-offset-4">
                  {product.title}
                </span>
                <MarketPrice
                  product={product}
                  market={market}
                  language={language}
                  className="text-sm"
                />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
