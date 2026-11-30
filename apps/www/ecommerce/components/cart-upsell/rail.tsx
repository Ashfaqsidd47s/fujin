"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { PreviewCanvas, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  CartPanel,
  CartStatus,
  productById,
  useUpsellCart,
  type UpsellCart,
} from "./upsell-cart"

const store = stores.food

const initialLines = [
  createLine(productById(store, "food-huila-pink-bourbon"), 1, {
    Size: "250 g",
    Grind: "Filter",
  }),
  createLine(productById(store, "food-ceramic-cone-dripper"), 1, {
    Colour: "Porcelain white",
    Set: "Dripper only",
  }),
]

const recommendations = [
  "food-raw-wildflower-honey",
  "food-dark-milk-bar",
  "food-buckwheat-granola",
  "food-smoked-juniper-black-tea",
  "food-uji-ceremonial-matcha",
  "food-early-harvest-olive-oil",
]
  .map((id) => productById(store, id))
  // A recommendation the shopper cannot buy is noise.
  .filter((product) => product.inventory > 0)

/** Shows a tick for a moment after an add, then offers another. */
function AddButton({ product, cart }: { product: Product; cart: UpsellCart }) {
  const [justAdded, setJustAdded] = React.useState(false)

  React.useEffect(() => {
    if (!justAdded) return
    const timer = window.setTimeout(() => setJustAdded(false), 1600)
    return () => window.clearTimeout(timer)
  }, [justAdded])

  return (
    <button
      type="button"
      data-slot="cart-recommendation-add"
      className={cn(
        "relative inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        justAdded
          ? "border-primary bg-primary text-primary-foreground"
          : "hover:bg-accent"
      )}
      onClick={() => {
        if (cart.add(product)) setJustAdded(true)
      }}
    >
      <span className="sr-only">Add {product.title} to your bag</span>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={justAdded ? "added" : "add"}
          aria-hidden
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ duration: duration.fast, ease: ease.out }}
        >
          {justAdded ? (
            <CheckIcon className="size-4" />
          ) : (
            <PlusIcon className="size-4" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

/*
 * A small rail of landscape mini cards: photo, name, price and a round add
 * button. A card is always cut off by the edge, and that says "scroll".
 * The browser does the scrolling (touch, trackpad, keys); the arrows page
 * by one view for everyone else.
 */
function UpsellRail({ cart }: { cart: UpsellCart }) {
  const { ref, canPrev, canNext, prev, next } =
    useSnapCarousel<HTMLUListElement>()
  const headingId = React.useId()
  const arrowClassName =
    "inline-flex size-8 cursor-pointer items-center justify-center rounded-full border transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"

  return (
    <section
      data-slot="cart-upsell"
      aria-labelledby={headingId}
      className="border-t py-4"
    >
      <div className="flex items-center justify-between gap-3 px-5">
        <h3 id={headingId} className="text-sm font-medium">
          For the morning ritual
        </h3>
        <div className="flex gap-1.5">
          <button
            type="button"
            aria-label="Previous suggestions"
            className={arrowClassName}
            disabled={!canPrev}
            onClick={prev}
          >
            <ChevronLeftIcon aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next suggestions"
            className={arrowClassName}
            disabled={!canNext}
            onClick={next}
          >
            <ChevronRightIcon aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      <ul
        ref={ref}
        data-slot="cart-upsell-rail"
        className="mt-3 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-2.5 overflow-x-auto px-5 pb-1 [&::-webkit-scrollbar]:hidden"
      >
        {recommendations.map((product) => {
          const image = product.images[0]
          return (
            <li
              key={product.id}
              data-slot="cart-recommendation"
              className="flex w-56 shrink-0 snap-start items-center gap-3 rounded-lg border p-2 pr-2.5"
            >
              <div className="w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                {image ? (
                  <StoreImage image={image} ratio={1} sizes="56px" alt="" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm leading-5 font-medium">
                  {product.title}
                </p>
                <Price
                  price={product.price}
                  compareAtPrice={product.compareAtPrice}
                  className="text-xs text-muted-foreground"
                />
              </div>
              <AddButton product={product} cart={cart} />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function Preview() {
  const cart = useUpsellCart(initialLines)

  return (
    <PreviewCanvas className="gap-3 py-5">
      <CartPanel cart={cart}>
        <UpsellRail cart={cart} />
      </CartPanel>
      <CartStatus message={cart.status} />
      <PreviewHint>
        Scroll the rail or use its arrows, and add something: it lands in the
        lines above.
      </PreviewHint>
    </PreviewCanvas>
  )
}
