"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { cn } from "@/lib/utils"

/*
 * Preview scaffolding: a short buy box so each gallery sits in a real
 * product-page layout. Its options are shown as text on purpose; picking
 * variants is the variant-picker component's job, not the gallery's.
 */
export function BuyBoxStub({
  product,
  className,
  headingLevel = "h1",
}: {
  product: Product
  className?: string
  headingLevel?: "h1" | "h2"
}) {
  const [added, setAdded] = React.useState(false)
  const options = defaultOptions(product)
  const Heading = headingLevel

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2400)
    return () => window.clearTimeout(timer)
  }, [added])

  return (
    <div data-slot="buy-box-stub" className={cn("flex flex-col", className)}>
      <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
        {product.vendor}
      </p>
      <Heading className="mt-2 font-serif text-3xl leading-tight text-balance md:text-4xl">
        {product.title}
      </Heading>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          showSaving
          className="text-lg"
        />
        <Rating
          value={product.rating.average}
          count={product.rating.count}
          className="text-xs"
        />
      </div>
      <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
        {product.blurb}
      </p>
      {Object.keys(options).length > 0 ? (
        <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {Object.entries(options).map(([name, value]) => (
            <div key={name} className="flex gap-1.5">
              <dt className="text-muted-foreground">{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <button
        type="button"
        className="relative mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center overflow-hidden rounded-md bg-primary text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        onClick={() => setAdded(true)}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={added ? "added" : "add"}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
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
      </button>
      <span role="status" className="sr-only">
        {added ? `${product.title} added to bag` : null}
      </span>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Free delivery over $150. Returns are free for 30 days.
      </p>
    </div>
  )
}
