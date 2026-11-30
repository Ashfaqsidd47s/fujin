"use client"

import * as React from "react"
import { ShoppingBagIcon } from "lucide-react"
import { motion } from "motion/react"

import type { Product, Store } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

/*
 * Preview scaffolding: a plain product page with a header cart button and a
 * working "Add to cart", so a cart surface is seen opening from where it
 * really opens. Not part of the cart components themselves.
 */

type CartIconButtonProps = React.ComponentProps<"button"> & { count: number }

/** Header bag button. The count pops in when it changes. */
export function CartIconButton({
  count,
  className,
  ...props
}: CartIconButtonProps) {
  return (
    <button
      type="button"
      data-slot="cart-icon-button"
      aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
      className={cn(
        "relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      {...props}
    >
      <ShoppingBagIcon aria-hidden className="size-5" />
      {count > 0 ? (
        <motion.span
          key={count}
          aria-hidden
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: duration.base, ease: ease.out }}
          className="absolute top-1 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] leading-none font-semibold text-primary-foreground tabular-nums"
        >
          {count}
        </motion.span>
      ) : null}
    </button>
  )
}

export function ProductPage({
  store,
  product,
  cartControl,
  onAdd,
  hint,
}: {
  store: Store
  product: Product
  /** The header cart control: a sheet, popover or plain trigger. */
  cartControl: React.ReactNode
  onAdd: (product: Product, options: Record<string, string>) => void
  hint?: string
}) {
  const [selected, setSelected] = React.useState(() => defaultOptions(product))
  const choices = product.options.filter((option) => option.values.length > 1)
  const image = product.images[0]
  const formId = React.useId()

  return (
    <div data-slot="demo-product-page" className="min-h-svh">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 md:px-8">
          <span className="font-serif text-xl md:text-2xl">{store.name}</span>
          <div
            aria-hidden
            className="hidden flex-1 justify-center gap-7 text-sm text-muted-foreground lg:flex"
          >
            {store.collections.slice(0, 5).map((collection) => (
              <span key={collection.handle}>{collection.title}</span>
            ))}
          </div>
          <div className="-mr-2">{cartControl}</div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12 md:px-8 md:py-8">
        <div className="aspect-4/3 overflow-hidden rounded-lg bg-muted md:aspect-4/5">
          {image ? (
            <StoreImage
              image={image}
              sizes="(min-width: 768px) 45vw, 100vw"
              priority
            />
          ) : null}
        </div>

        <form
          id={formId}
          className="flex flex-col gap-5 md:py-4"
          onSubmit={(event) => {
            event.preventDefault()
            onAdd(product, selected)
          }}
        >
          <div className="flex flex-col gap-2">
            <p className="text-xs tracking-widest text-muted-foreground uppercase">
              {product.type}
            </p>
            <h1 className="font-serif text-[1.75rem] leading-tight md:text-4xl">
              {product.title}
            </h1>
            <Price
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              className="text-lg"
            />
          </div>
          <p className="max-w-prose text-sm leading-6 text-muted-foreground">
            {product.blurb}
          </p>

          {choices.map((option) => (
            <fieldset key={option.name}>
              <legend className="mb-2.5 text-sm font-medium">
                {option.name}
                <span className="font-normal text-muted-foreground">
                  {" "}
                  · {selected[option.name]}
                </span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {option.values.map((value) => {
                  const unavailable = value.available === false
                  return (
                    <label key={value.label} className="relative">
                      <input
                        type="radio"
                        name={`${formId}-${option.name}`}
                        value={value.label}
                        checked={selected[option.name] === value.label}
                        disabled={unavailable}
                        onChange={() =>
                          setSelected((current) => ({
                            ...current,
                            [option.name]: value.label,
                          }))
                        }
                        className="peer sr-only"
                      />
                      <span className="inline-flex h-10 min-w-12 cursor-pointer items-center justify-center rounded-md border px-3 text-sm transition-colors peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background peer-disabled:cursor-not-allowed peer-disabled:text-muted-foreground peer-disabled:line-through hover:border-foreground/50">
                        {value.label}
                        {unavailable ? (
                          <span className="sr-only"> (sold out)</span>
                        ) : null}
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
          ))}

          {/* On phones the button stays within thumb reach while scrolling. */}
          <div className="sticky bottom-0 z-10 -mx-4 border-t bg-background px-4 py-3 md:static md:mx-0 md:border-0 md:p-0">
            <Button
              type="submit"
              size="lg"
              className="h-12 w-full text-base md:max-w-sm"
            >
              Add to cart · {formatMoney(product.price)}
            </Button>
          </div>
          {hint ? (
            <PreviewHint className="mx-0 text-left md:max-w-sm">
              {hint}
            </PreviewHint>
          ) : null}
        </form>
      </div>
    </div>
  )
}
