"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import type { Product, Store } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import type { CartLine } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"
import { SheetClose, SheetTitle } from "@/registry/fujin/ui/sheet"

/*
 * Pieces shared by the cart-drawer variants: line items, the quantity
 * stepper, the collapsing list and the live region. Each variant arranges
 * them in its own drawer.
 */

/**
 * Drawer timing on top of the Sheet primitive: in over 400ms with a long
 * ease-out settle, out in 250ms accelerating, so closing never drags. The
 * Sheet already removes the transition under reduced motion.
 */
export const drawerMotion =
  "duration-400 ease-out-quint data-[ending-style]:duration-250 data-[ending-style]:ease-in-quart"

export function productById(store: Store, id: string): Product {
  const product = store.products.find((item) => item.id === id)
  if (!product) throw new Error(`No product "${id}" in ${store.name}`)
  return product
}

export function preventNavigation(event: React.MouseEvent) {
  event.preventDefault()
}

function optionSummary(line: CartLine) {
  return Object.values(line.options).join(" · ")
}

type LineSize = "default" | "touch"

export function QuantityStepper({
  line,
  onChange,
  size = "default",
}: {
  line: CartLine
  onChange: (quantity: number) => void
  size?: LineSize
}) {
  const title = line.product.title
  const touch = size === "touch"

  return (
    <NumberField
      data-slot="cart-line-quantity"
      value={line.quantity}
      min={1}
      max={Math.max(1, line.product.inventory)}
      onValueChange={(value) => {
        if (value !== null) onChange(value)
      }}
      className="w-auto"
    >
      {/* Touch: 48px outside, so the buttons inside the border are 46px. */}
      <NumberFieldGroup className={touch ? "h-12 w-36" : "h-9 w-28"}>
        <NumberFieldDecrement
          aria-label={`Decrease quantity of ${title}`}
          className={touch ? "w-11" : undefined}
        />
        <NumberFieldInput
          aria-label={`Quantity of ${title}`}
          className="px-1"
        />
        <NumberFieldIncrement
          aria-label={`Increase quantity of ${title}`}
          className={touch ? "w-11" : undefined}
        />
      </NumberFieldGroup>
    </NumberField>
  )
}

/*
 * Removing a row unmounts the button that had focus. Inside a modal that
 * would drop focus to the popup with no context, so move it to the next
 * row's remove button (or the previous one), and otherwise to `fallback`.
 */
function moveFocusFrom(button: HTMLElement, fallback?: () => void) {
  const row = button.closest("li")
  const neighbour = [row?.nextElementSibling, row?.previousElementSibling]
    .map((item) =>
      item?.querySelector<HTMLElement>('[data-slot="cart-line-remove"]')
    )
    .find(Boolean)
  if (neighbour) neighbour.focus()
  else fallback?.()
}

export function CartLineItem({
  line,
  onQuantityChange,
  onRemove,
  onFocusLost,
  size = "default",
  highlight = false,
}: {
  line: CartLine
  onQuantityChange: (line: CartLine, quantity: number) => void
  onRemove: (line: CartLine) => void
  /** Where focus goes when the last row is removed. */
  onFocusLost?: () => void
  size?: LineSize
  /** Briefly tints the row: it is the one that was just added. */
  highlight?: boolean
}) {
  const { product } = line
  const image = product.images[0]
  const touch = size === "touch"
  const lowStock = product.inventory > 0 && product.inventory <= 6

  return (
    <div
      data-slot="cart-line"
      className={cn("relative flex gap-4", touch ? "py-5" : "py-4")}
    >
      {highlight ? (
        // Fades out once the drawer has landed, pointing at what was added.
        <motion.span
          aria-hidden
          className="absolute -inset-x-3 inset-y-1.5 rounded-lg bg-accent"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ delay: 0.6, duration: 1.2, ease: ease.out }}
        />
      ) : null}
      <a
        href="#"
        onClick={preventNavigation}
        tabIndex={-1}
        aria-hidden
        className={cn(
          "relative shrink-0 overflow-hidden rounded-md bg-muted",
          touch ? "w-22" : "w-20"
        )}
      >
        {image ? (
          <StoreImage image={image} ratio={4 / 5} sizes="88px" alt="" />
        ) : null}
      </a>
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm leading-5 font-medium">
              <a
                href="#"
                onClick={preventNavigation}
                className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {product.title}
              </a>
            </h3>
            {optionSummary(line) ? (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {optionSummary(line)}
              </p>
            ) : null}
            {lowStock ? (
              <p className="mt-0.5 text-xs text-muted-foreground">
                Only {product.inventory} left
              </p>
            ) : null}
          </div>
          <Price
            data-slot="cart-line-price"
            price={product.price * line.quantity}
            compareAtPrice={
              product.compareAtPrice
                ? product.compareAtPrice * line.quantity
                : undefined
            }
            className="shrink-0 justify-end text-right text-sm"
          />
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <QuantityStepper
            line={line}
            size={size}
            onChange={(quantity) => onQuantityChange(line, quantity)}
          />
          <button
            type="button"
            data-slot="cart-line-remove"
            className={cn(
              "-mr-2 inline-flex cursor-pointer items-center rounded-md px-2 text-xs text-muted-foreground underline underline-offset-4 transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
              touch ? "h-12 text-sm" : "h-8"
            )}
            onClick={(event) => {
              moveFocusFrom(event.currentTarget, onFocusLost)
              onRemove(line)
            }}
          >
            Remove<span className="sr-only"> {product.title}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * The list of lines. A removed row fades, then closes its height so the
 * rows below slide up rather than jump; an added row opens the same way.
 */
export function CartLineList({
  lines,
  renderLine,
  className,
}: {
  lines: CartLine[]
  renderLine: (line: CartLine) => React.ReactNode
  className?: string
}) {
  const reducedMotion = useReducedMotion()
  // Height is not a transform, so MotionConfig would still animate it.
  const instant = { duration: 0 }

  return (
    <ul data-slot="cart-lines" className={cn("divide-y", className)}>
      <AnimatePresence initial={false}>
        {lines.map((line) => (
          <motion.li
            key={line.id}
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: reducedMotion
                ? instant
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
                ? instant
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
            {renderLine(line)}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}

/**
 * Title row with the count and a 40px close button. The title takes focus
 * (tabIndex -1) when the last line is removed and nothing else is left.
 */
export function CartDrawerHeader({
  count,
  titleRef,
  label = "Your bag",
  className,
}: {
  count: number
  titleRef: React.Ref<HTMLHeadingElement>
  label?: string
  className?: string
}) {
  return (
    <div
      data-slot="cart-drawer-header"
      className={cn(
        "flex h-16 shrink-0 items-center justify-between border-b px-5",
        className
      )}
    >
      <SheetTitle
        ref={titleRef}
        tabIndex={-1}
        className="font-serif text-xl font-normal outline-none"
      >
        {label}{" "}
        <span className="text-muted-foreground tabular-nums">({count})</span>
      </SheetTitle>
      <SheetClose
        aria-label="Close bag"
        render={
          <Button variant="ghost" size="icon" className="-mr-2 size-10" />
        }
      >
        <XIcon aria-hidden className="size-5" />
      </SheetClose>
    </div>
  )
}

/** Polite, visually hidden: reads out what changed and the new total. */
export function CartStatus({ message }: { message: string }) {
  return (
    <p
      data-slot="cart-status"
      role="status"
      aria-live="polite"
      aria-atomic
      className="sr-only"
    >
      {message}
    </p>
  )
}

/**
 * What an emptied cart shows: a plain statement, somewhere to go next, and
 * a way back to the page. `action` is the close control from the variant.
 */
export function EmptyCart({
  store,
  action,
  collections = 4,
  className,
}: {
  store: Store
  action: React.ReactNode
  /** How many collection tiles to offer. 0 shows none. */
  collections?: number
  className?: string
}) {
  return (
    <motion.div
      data-slot="cart-empty"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: duration.base, ease: ease.out, delay: 0.15 }}
      className={cn("flex flex-1 flex-col gap-6", className)}
    >
      <div>
        <p className="font-serif text-2xl">Your bag is empty</p>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Start with a collection, or carry on browsing.
        </p>
      </div>
      {collections > 0 ? (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-5">
          {store.collections.slice(0, collections).map((collection) => (
            <li key={collection.handle}>
              <a
                href="#"
                onClick={preventNavigation}
                className="group block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span className="block overflow-hidden rounded-md bg-muted">
                  <StoreImage
                    image={collection.image}
                    ratio={4 / 3}
                    sizes="200px"
                    alt=""
                    className="ease-out-quint transition-transform duration-500 group-hover:scale-103 motion-reduce:transition-none"
                  />
                </span>
                <span className="mt-2 block text-sm font-medium">
                  {collection.title}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {collection.count}{" "}
                  {collection.count === 1 ? "piece" : "pieces"}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-auto">{action}</div>
    </motion.div>
  )
}

/** A product tile for recommendation rails and panels inside the cart. */
export function MiniProductCard({
  product,
  onAdd,
  inCart,
  className,
}: {
  product: Product
  onAdd: (product: Product) => void
  inCart: boolean
  className?: string
}) {
  const image = product.images[0]

  return (
    <article
      data-slot="cart-recommendation"
      className={cn("flex flex-col gap-2", className)}
    >
      <div className="overflow-hidden rounded-md bg-muted">
        {image ? (
          <StoreImage image={image} ratio={4 / 5} sizes="160px" alt="" />
        ) : null}
      </div>
      <div className="min-w-0">
        <h3 className="truncate text-sm font-medium">{product.title}</h3>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-sm text-muted-foreground"
        />
      </div>
      <button
        type="button"
        className="mt-auto inline-flex h-9 cursor-pointer items-center justify-center rounded-md border text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:text-muted-foreground disabled:hover:bg-transparent"
        disabled={product.inventory === 0}
        onClick={() => onAdd(product)}
      >
        {product.inventory === 0 ? "Sold out" : inCart ? "Add another" : "Add"}
        <span className="sr-only"> {product.title}</span>
      </button>
    </article>
  )
}
