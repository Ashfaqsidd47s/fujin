"use client"

import * as React from "react"
import { CheckIcon, PlusIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  CardBadge,
  CollectionPage,
  gridClassName,
  isSoldOut,
  optionSummary,
  pickProducts,
  stayOnPage,
  useCardCart,
  useTransientFlag,
} from "./shared"

const store = stores.beauty

const products = pickProducts(store, [
  "beauty-golden-hour-face-oil",
  "beauty-night-renewal-serum",
  "beauty-amber-body-oil",
  "beauty-evening-ritual-set",
  "beauty-tinted-lip-balm",
  "beauty-cedar-hand-wash",
  "beauty-neroli-toning-mist",
  "beauty-kaolin-clay-mask",
])

const SIZES =
  "(min-width: 1280px) 296px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 48vw"

function HoverSwapCard({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (product: Product, options: Record<string, string>) => void
}) {
  const [added, flashAdded] = useTransientFlag()
  const soldOut = isSoldOut(product)
  const options = defaultOptions(product)
  const summary = optionSummary(options)
  const [primary, alternate] = product.images

  return (
    <article
      data-slot="product-card"
      className="group/card relative flex flex-col gap-3"
    >
      <div
        data-slot="product-card-media"
        className="relative overflow-hidden rounded-lg bg-muted"
      >
        {primary ? (
          <StoreImage
            image={primary}
            ratio={4 / 5}
            sizes={SIZES}
            className={cn(soldOut && "opacity-70")}
          />
        ) : null}
        {/*
         * The second shot only exists for fine pointers: on touch there is
         * no hover to reveal it. Under reduced motion it swaps without fading.
         */}
        {alternate && !soldOut ? (
          <StoreImage
            image={alternate}
            ratio={4 / 5}
            sizes={SIZES}
            alt=""
            data-slot="product-card-alternate"
            className="ease-out-quint absolute inset-0 hidden opacity-0 transition-opacity duration-400 group-focus-within/card:opacity-100 group-hover/card:opacity-100 motion-reduce:transition-none pointer-fine:block"
          />
        ) : null}

        <CardBadge product={product} className="absolute top-2.5 left-2.5" />

        {soldOut ? null : (
          <button
            type="button"
            data-slot="product-card-quick-add"
            data-added={added ? "" : undefined}
            onClick={() => {
              onAdd(product, options)
              flashAdded()
            }}
            className={cn(
              // Touch: a round button, always visible, in thumb reach at the
              // image's corner. Fine pointer: a full-width bar that rises on
              // hover or keyboard focus.
              "absolute right-2 bottom-2 z-10 inline-flex size-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-background text-sm font-medium text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              "md:inset-x-3 md:bottom-3 md:h-10 md:w-auto md:rounded-md md:px-3",
              "ease-out-quint transition-[opacity,translate,background-color,color] duration-200 hover:bg-primary hover:text-primary-foreground",
              "pointer-fine:opacity-0 pointer-fine:group-focus-within/card:opacity-100 pointer-fine:group-hover/card:opacity-100 pointer-fine:data-added:opacity-100",
              "pointer-fine:motion-safe:translate-y-2 pointer-fine:motion-safe:group-focus-within/card:translate-y-0 pointer-fine:motion-safe:group-hover/card:translate-y-0 pointer-fine:motion-safe:data-added:translate-y-0",
              added && "bg-primary text-primary-foreground hover:bg-primary"
            )}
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
            <span className="max-md:sr-only">
              {added ? "Added" : "Add to bag"}
            </span>
            <span className="sr-only">, {product.title}</span>
            {summary ? (
              <span className="text-xs font-normal opacity-70 max-md:sr-only">
                {summary}
              </span>
            ) : null}
          </button>
        )}
      </div>

      <div data-slot="product-card-info" className="flex flex-col gap-1">
        <h3
          data-slot="product-card-title"
          className="text-sm leading-snug font-medium"
        >
          {/* The stretched link makes the whole card open the product. */}
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring"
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
        <Rating
          value={product.rating.average}
          count={product.rating.count}
          className="text-xs"
        />
      </div>
    </article>
  )
}

function HoverSwapGrid() {
  const cart = useCardCart()

  return (
    <CollectionPage
      store={store}
      title="Skin & body"
      count={products.length}
      bagCount={cart.count}
      announcement={cart.announcement}
      hint="Hover or tab to a card for its second photograph and quick add."
    >
      <ul className={gridClassName}>
        {products.map((product) => (
          <li key={product.id}>
            <HoverSwapCard
              product={product}
              onAdd={(item, options) => cart.addToBag(item, 1, options)}
            />
          </li>
        ))}
      </ul>
    </CollectionPage>
  )
}

export default function Preview() {
  return <HoverSwapGrid />
}
