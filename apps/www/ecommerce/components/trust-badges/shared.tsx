"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Product, Store } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

/*
 * Shared by the trust-badges variants: a compact buy box for the badges to
 * sit under, since reassurance belongs next to the decision it supports.
 */

/* Links that would open a policy page; the preview stays where it is. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

export function findProduct(store: Store, id: string) {
  const product = store.products.find((candidate) => candidate.id === id)
  if (!product) throw new Error(`No product ${id} in ${store.name}`)
  return product
}

/*
 * True for two seconds after an add. Adding again restarts the clock, so a
 * second press keeps the confirmation up instead of cutting it short.
 */
function useAddedFlag(ms = 2000) {
  const [added, setAdded] = React.useState(false)
  const [token, setToken] = React.useState(0)

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), ms)
    return () => window.clearTimeout(timer)
  }, [added, token, ms])

  const flash = React.useCallback(() => {
    setAdded(true)
    setToken((current) => current + 1)
  }, [])

  return [added, flash] as const
}

/*
 * The product title, price and the add button: enough of a buy box for the
 * trust row to have something to support. The add confirms in place and
 * through a polite status, since the preview has no cart drawer.
 */
export function MiniBuyBox({
  store,
  product,
  quantity = 1,
  controls,
  children,
  className,
}: {
  store: Store
  product: Product
  quantity?: number
  /** Rendered before the add button, e.g. a quantity field. */
  controls?: React.ReactNode
  /** The trust badges, under the button. */
  children: React.ReactNode
  className?: string
}) {
  const [added, flash] = useAddedFlag()
  const [bag, setBag] = React.useState(0)

  return (
    <div
      data-slot="mini-buy-box"
      className={cn("flex w-full flex-col gap-5", className)}
    >
      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          {store.name}
        </p>
        <h1 className="text-2xl leading-tight font-semibold tracking-tight">
          {product.title}
        </h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="text-lg"
          />
          <Rating value={product.rating.average} count={product.rating.count} />
        </div>
      </div>

      <div className="flex gap-3">
        {controls}
        <Button
          data-slot="mini-buy-box-add"
          data-added={added || undefined}
          className="h-12 flex-1 overflow-hidden text-[15px]"
          onClick={() => {
            setBag((current) => current + quantity)
            flash()
          }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={added ? "added" : "add"}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: duration.fast, ease: ease.out }}
              className="inline-flex items-center gap-2"
            >
              {added ? (
                <>
                  <CheckIcon aria-hidden className="size-4" />
                  Added to bag
                </>
              ) : (
                "Add to bag"
              )}
            </motion.span>
          </AnimatePresence>
        </Button>
      </div>
      <p role="status" className="sr-only">
        {bag > 0
          ? `${product.title} added. Your bag has ${bag} ${bag === 1 ? "item" : "items"}.`
          : ""}
      </p>

      {children}
    </div>
  )
}
