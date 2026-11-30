"use client"

import * as React from "react"
import { PlusIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { createLine, defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { PreviewCanvas, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"

import {
  CartPanel,
  CartStatus,
  productById,
  useUpsellCart,
  type UpsellCart,
} from "./upsell-cart"

const store = stores.beauty

const initialLines = [
  createLine(productById(store, "beauty-golden-hour-face-oil"), 1, {
    Size: "30 ml",
  }),
  createLine(productById(store, "beauty-night-renewal-serum"), 1, {
    Size: "30 ml",
  }),
]

/* Each suggestion says why it belongs with what is already in the bag. */
const pool = [
  { id: "beauty-rich-night-cream", reason: "Seals in the serum overnight" },
  {
    id: "beauty-neroli-toning-mist",
    reason: "Mist first so the oil spreads further",
  },
  { id: "beauty-tinted-lip-balm", reason: "The last step of the evening" },
  { id: "beauty-bergamot-candle", reason: "For a slower evening routine" },
  { id: "beauty-cedar-hand-wash", reason: "Same cedar note as the oil" },
].map(({ id, reason }) => ({ product: productById(store, id), reason }))

const SHOWN = 3

/** The variant a one-tap add will choose, named so there are no surprises. */
function variantLabel(product: Product) {
  return Object.values(defaultOptions(product)).join(" · ")
}

/*
 * Three suggestions, each added with one tap. An added suggestion leaves
 * the list (it is in the bag now) and the next one in the pool takes its
 * place; removing it from the bag brings it back, because the list is
 * worked out from the bag rather than kept separately.
 */
function OneTapList({ cart }: { cart: UpsellCart }) {
  const reducedMotion = useReducedMotion()
  const listRef = React.useRef<HTMLUListElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const headingId = React.useId()
  const shown = pool
    .filter(({ product }) => product.inventory > 0 && !cart.inCart(product))
    .slice(0, SHOWN)

  const add = (product: Product, index: number) => {
    if (!cart.add(product)) return
    // The pressed button leaves with its row: focus the row that takes its
    // place, else the one above, else the heading.
    requestAnimationFrame(() => {
      const buttons = Array.from(
        listRef.current?.querySelectorAll<HTMLElement>(
          '[data-slot="cart-upsell-add"]:not([data-leaving])'
        ) ?? []
      )
      const target = buttons[index] ?? buttons[index - 1]
      if (target) target.focus()
      else headingRef.current?.focus()
    })
  }

  return (
    <section
      data-slot="cart-upsell"
      aria-labelledby={headingId}
      className="border-t px-5 pt-4 pb-2"
    >
      <h3
        ref={headingRef}
        id={headingId}
        tabIndex={-1}
        className="text-sm font-medium outline-none"
      >
        Complete the evening routine
      </h3>
      <ul ref={listRef} className="mt-1">
        <AnimatePresence initial={false}>
          {shown.map(({ product, reason }, index) => {
            const image = product.images[0]
            return (
              <motion.li
                key={product.id}
                data-slot="cart-upsell-item"
                initial={{ height: 0, opacity: 0 }}
                animate={{
                  height: "auto",
                  opacity: 1,
                  transition: reducedMotion
                    ? { duration: 0 }
                    : {
                        height: { duration: duration.base, ease: ease.out },
                        opacity: {
                          duration: duration.base,
                          ease: ease.out,
                          delay: 0.1,
                        },
                      },
                }}
                exit={{
                  height: 0,
                  opacity: 0,
                  transition: reducedMotion
                    ? { duration: 0 }
                    : {
                        opacity: { duration: duration.fast, ease: ease.in },
                        height: {
                          duration: duration.base,
                          ease: ease.inOut,
                          delay: 0.08,
                        },
                      },
                }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-3 py-2">
                  <div className="w-11 shrink-0 overflow-hidden rounded-md bg-muted">
                    {image ? (
                      <StoreImage image={image} ratio={1} sizes="44px" alt="" />
                    ) : null}
                  </div>
                  {/* One text column, so nothing is cut short on a phone. */}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-5">
                      <span className="font-medium">{product.title}</span>
                      <span className="text-muted-foreground">
                        {" "}
                        · {variantLabel(product)}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground">{reason}</p>
                    <Price
                      price={product.price}
                      compareAtPrice={product.compareAtPrice}
                      className="mt-0.5 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    data-slot="cart-upsell-add"
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring active:scale-97 motion-reduce:active:scale-100"
                    onClick={(event) => {
                      event.currentTarget.dataset.leaving = ""
                      add(product, index)
                    }}
                  >
                    <PlusIcon aria-hidden className="size-4" />
                    Add<span className="sr-only"> {product.title}</span>
                  </button>
                </div>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
      {shown.length === 0 ? (
        <p className="py-3 text-sm text-muted-foreground">
          Your routine is complete.
        </p>
      ) : null}
    </section>
  )
}

export default function Preview() {
  const cart = useUpsellCart(initialLines)

  return (
    <PreviewCanvas className="gap-3 py-5">
      <CartPanel cart={cart}>
        <OneTapList cart={cart} />
      </CartPanel>
      <CartStatus message={cart.status} />
      <PreviewHint>
        Tap Add: the piece moves into the bag and the next suggestion takes its
        place. Remove it to bring it back.
      </PreviewHint>
    </PreviewCanvas>
  )
}
