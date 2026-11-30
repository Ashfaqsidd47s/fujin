"use client"

import * as React from "react"
import { CheckIcon, SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Product, Store } from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

/** A demo product by handle. Throws early if the catalogue changes under us. */
export function findProduct(store: Store, handle: string): Product {
  const product = store.products.find((item) => item.handle === handle)
  if (!product) throw new Error(`No product "${handle}" in ${store.name}`)
  return product
}

export function sizeOption(product: Product, name = "Size") {
  const option = product.options.find((candidate) => candidate.name === name)
  if (!option) throw new Error(`${product.title} has no ${name} option`)
  return option
}

/** The first available value, which is what a product page selects on load. */
export function firstAvailable(product: Product, name = "Size") {
  const option = sizeOption(product, name)
  return (
    option.values.find((value) => value.available !== false)?.label ??
    option.values[0]?.label ??
    ""
  )
}

/** Small text link that opens the size guide: same look in every variant. */
export const guideTriggerClassName =
  "inline-flex min-h-6 cursor-pointer items-center gap-1.5 rounded-sm text-sm underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring"

type AddStatus = "idle" | "adding" | "added"

/*
 * The add round trip for the preview: a short wait stands in for the
 * network, then a tick for a moment. A second press while busy does nothing.
 */
function useAdd(onAdded: () => void) {
  const [status, setStatus] = React.useState<AddStatus>("idle")
  const timers = React.useRef<number[]>([])

  React.useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const add = () => {
    if (status === "adding") return
    setStatus("adding")
    timers.current.push(
      window.setTimeout(() => {
        onAdded()
        setStatus("added")
        timers.current.push(window.setTimeout(() => setStatus("idle"), 1800))
      }, 500)
    )
  }

  return { status, add }
}

type SizeGuidePageProps = {
  store: Store
  product: Product
  links: string[]
  /** Name of the option the guide is for: "Size", "Waist"... */
  optionName?: string
  size: string
  onSizeChange: (size: string) => void
  /** The "Size guide" trigger and its overlay. */
  guide: React.ReactNode
  /** A line under the sizes, e.g. the fit finder's recommendation. */
  note?: React.ReactNode
  imageClassName?: string
}

/*
 * Preview scaffolding with working parts: a product page whose size radios,
 * add button and bag count all work, so the size guide can be seen where it
 * lives, next to the sizes it explains, and its choices can land in them.
 */
export function SizeGuidePage({
  store,
  product,
  links,
  optionName = "Size",
  size,
  onSizeChange,
  guide,
  note,
  imageClassName,
}: SizeGuidePageProps) {
  const [count, setCount] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")
  const labelId = React.useId()
  const option = sizeOption(product, optionName)
  const chosen = option.values.find((value) => value.label === size)
  const soldOut = chosen?.available === false
  const colour = product.options.find((item) => item.name === "Colour")
    ?.values[0]?.label
  const { status, add } = useAdd(() => {
    setCount((current) => current + 1)
    setAnnouncement(
      `Added ${product.title}, ${optionName.toLowerCase()} ${size}, to your bag.`
    )
  })
  const image = product.images[0]

  return (
    <>
      <header className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-8">
        <span aria-hidden className="font-serif text-2xl">
          {store.name}
        </span>
        <span aria-hidden className="hidden gap-7 text-sm lg:flex">
          {links.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </span>
        <span className="flex items-center gap-4 text-muted-foreground">
          <SearchIcon aria-hidden className="hidden size-5 md:block" />
          <UserIcon aria-hidden className="hidden size-5 md:block" />
          <span className="relative">
            <ShoppingBagIcon aria-hidden className="size-5" />
            <span className="sr-only">Bag, {count} items</span>
            <AnimatePresence initial={false}>
              {count > 0 ? (
                <motion.span
                  key={count}
                  aria-hidden
                  initial={{ scale: 1.5 }}
                  animate={{ scale: 1 }}
                  transition={spring.snappy}
                  className="absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground tabular-nums"
                >
                  {count}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </span>
        </span>
        <p role="status" className="sr-only">
          {announcement}
        </p>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 md:grid-cols-[1fr_1fr] md:gap-12 md:px-8 md:py-10">
        {image ? (
          <div
            className={cn(
              "aspect-[4/3] overflow-hidden rounded-lg md:sticky md:top-6 md:aspect-[4/5] md:self-start",
              imageClassName
            )}
          >
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="(min-width: 1152px) 540px, (min-width: 768px) 50vw, 100vw"
              priority
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
              {product.type}
            </p>
            <h1 className="font-serif text-3xl leading-tight md:text-4xl">
              {product.title}
            </h1>
            <Rating
              value={product.rating.average}
              count={product.rating.count}
            />
          </div>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="text-xl"
          />
          {colour ? (
            <p className="text-sm">
              <span className="font-medium">Colour:</span>{" "}
              <span className="text-muted-foreground">{colour}</span>
            </p>
          ) : null}

          <div data-slot="size-picker" className="flex flex-col gap-2.5">
            {/*
             * Not a fieldset: its legend would have to come first and hold
             * the guide link too. A labelled radiogroup keeps the link out of
             * the group's name.
             */}
            <div className="flex items-center justify-between gap-4">
              <p id={labelId} className="text-sm">
                <span className="font-medium">{optionName}:</span>{" "}
                <span className="text-muted-foreground">
                  {size}
                  {soldOut ? " (sold out)" : null}
                </span>
              </p>
              {guide}
            </div>
            <div
              role="radiogroup"
              aria-labelledby={labelId}
              className="flex flex-wrap gap-2"
            >
              {option.values.map((value) => {
                const unavailable = value.available === false
                const checked = value.label === size
                return (
                  <label key={value.label} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name={`${product.id}-${optionName}`}
                      value={value.label}
                      checked={checked}
                      onChange={() => onSizeChange(value.label)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "relative flex h-11 min-w-12 items-center justify-center overflow-hidden rounded-md border px-3 text-sm whitespace-nowrap transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                        checked
                          ? "border-foreground bg-foreground text-background"
                          : "border-input hover:border-foreground",
                        unavailable && !checked && "text-muted-foreground"
                      )}
                    >
                      {value.label}
                      {unavailable ? (
                        <span
                          className={cn(
                            "pointer-events-none absolute inset-0 m-auto h-px w-[140%] rotate-[-20deg]",
                            checked
                              ? "bg-background/60"
                              : "bg-muted-foreground/60"
                          )}
                        />
                      ) : null}
                    </span>
                    <span className="sr-only">
                      {value.label}
                      {unavailable ? ", sold out" : null}
                    </span>
                  </label>
                )
              })}
            </div>
            {note}
          </div>

          <Button
            data-slot="add-button"
            aria-busy={status === "adding" || undefined}
            disabled={soldOut}
            className="h-12 overflow-hidden text-[15px]"
            onClick={add}
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={soldOut ? "sold-out" : status}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: duration.fast, ease: ease.out }}
                className="inline-flex items-center gap-2"
              >
                {soldOut ? (
                  "Sold out"
                ) : status === "adding" ? (
                  "Adding…"
                ) : status === "added" ? (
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
      </div>
    </>
  )
}
