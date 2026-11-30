"use client"

import * as React from "react"
import { ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { getReviews } from "@/ecommerce/data"
import type { Product, Store } from "@/ecommerce/data/types"
import { spring } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/*
 * Preview scaffolding for the sticky bars: a whole product page with a
 * header, a gallery and buy box, the story below and a footer, so there is
 * something real to scroll past and something to hide before.
 */

export function findProduct(store: Store, handle: string): Product {
  const product = store.products.find((item) => item.handle === handle)
  if (!product) throw new Error(`No product "${handle}" in ${store.name}`)
  return product
}

/** "Ivory · M" from the chosen options, in the product's option order. */
export function variantTitle(
  product: Product,
  options: Record<string, string>
) {
  return product.options
    .map((option) => options[option.name])
    .filter(Boolean)
    .join(" · ")
}

export function isAvailable(product: Product, options: Record<string, string>) {
  return !product.options.some((option) =>
    option.values.some(
      (value) =>
        value.label === options[option.name] && value.available === false
    )
  )
}

/**
 * Whether the sticky bar should show: only once the main button has left
 * the viewport through the top, and not while the footer is coming into
 * view. Two IntersectionObservers, no scroll listener (as Horizon does).
 */
export function useStickyBar(
  buttonRef: React.RefObject<HTMLElement | null>,
  endRef: React.RefObject<HTMLElement | null>,
  { topOffset = 0 }: { topOffset?: number } = {}
) {
  const [pastButton, setPastButton] = React.useState(false)
  const [nearEnd, setNearEnd] = React.useState(false)

  React.useEffect(() => {
    const button = buttonRef.current
    const end = endRef.current
    if (!button || !end) return

    // The observed area runs from the top edge (less any sticky header) to
    // far below the screen, so the button only stops intersecting once it
    // is above the top. That also makes a jump from the footer straight
    // back to the top (Home key, back-to-top link) cross the boundary and
    // fire; a viewport-sized area would see "hidden" before and after.
    const buttonObserver = new IntersectionObserver(
      ([entry]) => setPastButton(entry ? !entry.isIntersecting : false),
      { rootMargin: `${-topOffset}px 0px 100000px 0px` }
    )
    // Starts hiding a little before the footer itself is on screen.
    const endObserver = new IntersectionObserver(
      ([entry]) => setNearEnd(entry?.isIntersecting ?? false),
      { rootMargin: "0px 0px 160px 0px" }
    )
    buttonObserver.observe(button)
    endObserver.observe(end)
    return () => {
      buttonObserver.disconnect()
      endObserver.disconnect()
    }
  }, [buttonRef, endRef, topOffset])

  return pastButton && !nearEnd
}

type PageHeaderProps = {
  store: Store
  count: number
  announcement?: string
  links: string[]
  sticky?: boolean
  brandClassName?: string
}

export function PageHeader({
  store,
  count,
  announcement,
  links,
  sticky = false,
  brandClassName = "font-serif text-2xl",
}: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      className={cn(
        "z-30 flex h-14 items-center justify-between border-b bg-background px-4 md:px-8",
        sticky && "sticky top-0"
      )}
    >
      <span className={brandClassName}>{store.name}</span>
      <nav
        aria-hidden
        className="hidden gap-7 text-sm text-muted-foreground lg:flex"
      >
        {links.map((link) => (
          <span key={link}>{link}</span>
        ))}
      </nav>
      <span className="relative flex size-10 items-center justify-center">
        <ShoppingBagIcon aria-hidden className="size-5" />
        <AnimatePresence initial={false}>
          {count > 0 ? (
            <motion.span
              key={count}
              aria-hidden
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              transition={spring.snappy}
              className="absolute top-0 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground tabular-nums"
            >
              {count}
            </motion.span>
          ) : null}
        </AnimatePresence>
        <span data-slot="page-header-count" className="sr-only">
          Bag, {count} {count === 1 ? "item" : "items"}
        </span>
      </span>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </header>
  )
}

/** Gallery (stacked on desktop, so the page scrolls) beside the buy box. */
export function ProductHero({
  product,
  ratio = 4 / 5,
  children,
}: {
  product: Product
  /** Crop for the gallery images; landscape shots read better wide. */
  ratio?: number
  children: React.ReactNode
}) {
  return (
    <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-6 md:grid-cols-[1.2fr_1fr] md:gap-12 md:px-8 md:pt-10">
      <div className="flex gap-3 overflow-x-auto md:flex-col md:overflow-visible">
        {product.images.map((image, index) => (
          <div
            key={image.src}
            className="w-[85%] shrink-0 overflow-hidden rounded-lg md:w-full"
          >
            <StoreImage
              image={image}
              ratio={ratio}
              sizes="(min-width: 768px) 55vw, 85vw"
              priority={index === 0}
            />
          </div>
        ))}
      </div>
      <div className="md:sticky md:top-20 md:self-start">{children}</div>
    </section>
  )
}

export function BuyBoxHeading({ product }: { product: Product }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
        {product.type}
      </p>
      <h1 className="font-serif text-3xl leading-tight md:text-4xl">
        {product.title}
      </h1>
      <Rating value={product.rating.average} count={product.rating.count} />
      <Price
        price={product.price}
        compareAtPrice={product.compareAtPrice}
        showSaving
        className="mt-2 text-xl"
      />
    </div>
  )
}

/** Everything below the fold: details, reviews and related products. */
export function ProductStory({
  store,
  product,
}: {
  store: Store
  product: Product
}) {
  const reviews = getReviews(store.id).slice(0, 3)
  const related = store.products
    .filter((item) => item.id !== product.id && item.inventory > 0)
    .slice(0, 4)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-16 md:px-8">
      <section className="grid gap-8 md:grid-cols-2">
        <h2 className="font-serif text-3xl">The details</h2>
        <div className="flex flex-col gap-4 text-muted-foreground">
          <p className="text-foreground">{product.description}</p>
          <ul className="flex list-disc flex-col gap-1.5 pl-5">
            {product.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="font-serif text-3xl">From our customers</h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="flex flex-col gap-3 rounded-lg border p-5 text-sm"
            >
              <Rating value={review.rating} />
              <p className="font-medium">{review.title}</p>
              <p className="text-muted-foreground">{review.body}</p>
              <p className="mt-auto text-xs text-muted-foreground">
                {review.author.name} · {review.purchased}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="font-serif text-3xl">You may also like</h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {related.map((item) => {
            const image = item.images[0]
            return (
              <li key={item.id} className="flex flex-col gap-2 text-sm">
                {image ? (
                  <div className="overflow-hidden rounded-lg">
                    <StoreImage
                      image={image}
                      ratio={4 / 5}
                      sizes="(min-width: 768px) 25vw, 50vw"
                    />
                  </div>
                ) : null}
                <p className="font-medium">{item.title}</p>
                <Price
                  price={item.price}
                  compareAtPrice={item.compareAtPrice}
                  className="text-muted-foreground"
                />
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

export function PageFooter({
  store,
  ref,
}: {
  store: Store
  ref?: React.Ref<HTMLElement>
}) {
  const columns = [
    ["Shop", ["New in", "Best sellers", "Gift cards"]],
    ["Help", ["Delivery", "Returns", "Contact"]],
    ["About", ["Our story", "Journal", "Stockists"]],
  ] as const

  return (
    <footer ref={ref} data-slot="page-footer" className="border-t bg-muted/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4 md:px-8">
        <div className="flex flex-col gap-2">
          <span className="font-serif text-2xl">{store.name}</span>
          <p className="text-sm text-muted-foreground">{store.tagline}</p>
        </div>
        {columns.map(([title, links]) => (
          <div key={title} className="flex flex-col gap-2 text-sm">
            <p className="font-medium">{title}</p>
            {links.map((link) => (
              <span key={link} className="text-muted-foreground">
                {link}
              </span>
            ))}
          </div>
        ))}
      </div>
    </footer>
  )
}
