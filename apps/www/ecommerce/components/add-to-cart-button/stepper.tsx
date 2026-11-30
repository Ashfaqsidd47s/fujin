"use client"

import * as React from "react"
import { MinusIcon, PlusIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { CartHeader } from "./cart-header"

const store = stores.food
const handles = [
  "huila-pink-bourbon",
  "dark-milk-55-bar",
  "early-harvest-olive-oil",
  "toasted-buckwheat-granola",
]
const products = handles.flatMap((handle) => {
  const product = store.products.find((item) => item.handle === handle)
  return product ? [product] : []
})

// Grocery baskets cap a line; stock caps it sooner when it is low.
const LINE_LIMIT = 12

const stepButtonClassName =
  "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-[background-color,opacity] duration-150 hover:bg-primary-foreground/15 focus-visible:ring-2 focus-visible:ring-primary-foreground aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent"

type QuantityControlProps = {
  product: Product
  quantity: number
  onChange: (next: number) => void
}

/*
 * "Add" until the first press, then the same slot becomes − n +. The slot
 * keeps its size, so the grid never shifts. Focus follows the change: from
 * Add to +, and back to Add when the line goes to zero, so a keyboard user
 * is never dropped onto the page.
 */
function QuantityControl({
  product,
  quantity,
  onChange,
}: QuantityControlProps) {
  const max = Math.min(product.inventory, LINE_LIMIT)
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const addRef = React.useRef<HTMLButtonElement>(null)
  const increaseRef = React.useRef<HTMLButtonElement>(null)
  // Which control should take focus after the next render, if any.
  const pendingFocus = React.useRef<"add" | "increase" | null>(null)

  React.useEffect(() => {
    if (pendingFocus.current === "increase") increaseRef.current?.focus()
    if (pendingFocus.current === "add") addRef.current?.focus()
    pendingFocus.current = null
  }, [quantity])

  const step = (delta: 1 | -1) => {
    setDirection(delta)
    const next = Math.max(0, Math.min(max, quantity + delta))
    if (quantity === 0 && next > 0) pendingFocus.current = "increase"
    if (quantity > 0 && next === 0) pendingFocus.current = "add"
    onChange(next)
  }

  return (
    <div data-slot="quantity-control" className="relative h-10">
      <AnimatePresence initial={false} mode="popLayout">
        {quantity === 0 ? (
          <motion.button
            key="add"
            ref={addRef}
            type="button"
            data-slot="add-to-cart-button"
            aria-label={`Add ${product.title} to basket`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: duration.fast, ease: ease.out }}
            onClick={() => step(1)}
            className="absolute inset-0 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-input bg-background text-sm font-medium transition-colors outline-none hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <PlusIcon aria-hidden className="size-4" />
            Add
          </motion.button>
        ) : (
          <motion.div
            key="stepper"
            role="group"
            aria-label={`${product.title} quantity`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={spring.snappy}
            className="absolute inset-0 flex items-center justify-between rounded-full bg-primary px-0 text-primary-foreground"
          >
            <motion.button
              type="button"
              aria-label={
                quantity === 1
                  ? `Remove ${product.title}`
                  : `One fewer ${product.title}`
              }
              initial={{ x: 16 }}
              animate={{ x: 0 }}
              transition={spring.snappy}
              onClick={() => step(-1)}
              className={stepButtonClassName}
            >
              <MinusIcon aria-hidden className="size-4" />
            </motion.button>
            <span className="relative h-5 w-8 overflow-hidden text-center text-sm font-semibold tabular-nums">
              <AnimatePresence initial={false} custom={direction}>
                <motion.span
                  key={quantity}
                  custom={direction}
                  variants={{
                    enter: (from: 1 | -1) => ({ y: `${from * 100}%` }),
                    center: { y: 0 },
                    exit: (from: 1 | -1) => ({ y: `${from * -100}%` }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: duration.base, ease: ease.out }}
                  className="absolute inset-0"
                >
                  {quantity}
                </motion.span>
              </AnimatePresence>
            </span>
            <motion.button
              ref={increaseRef}
              type="button"
              aria-label={`One more ${product.title}`}
              // aria-disabled rather than disabled: a disabled button drops
              // focus, and the shopper's next press is probably "−".
              aria-disabled={quantity >= max || undefined}
              initial={{ x: -16 }}
              animate={{ x: 0 }}
              transition={spring.snappy}
              onClick={() => {
                if (quantity < max) step(1)
              }}
              className={stepButtonClassName}
            >
              <PlusIcon aria-hidden className="size-4" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function GroceryTile({
  product,
  quantity,
  onChange,
}: {
  product: Product
  quantity: number
  onChange: (next: number) => void
}) {
  const image = product.images[0]
  const size = product.options[0]?.values[0]?.label
  const max = Math.min(product.inventory, LINE_LIMIT)

  return (
    <li data-slot="grocery-tile" className="flex flex-col gap-2.5">
      <div className="overflow-hidden rounded-lg bg-muted">
        {image ? (
          <StoreImage
            image={image}
            ratio={1}
            sizes="(min-width: 1024px) 240px, 45vw"
            maxWidth={640}
          />
        ) : null}
      </div>
      <div className="flex min-h-14 flex-col gap-0.5">
        <h2 className="text-sm leading-snug font-medium">{product.title}</h2>
        <p className="flex items-baseline gap-1.5 text-sm">
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
          />
          {size ? (
            <span className="text-muted-foreground">· {size}</span>
          ) : null}
        </p>
      </div>
      <QuantityControl
        product={product}
        quantity={quantity}
        onChange={onChange}
      />
      <p
        className={cn(
          "h-4 text-xs text-muted-foreground",
          quantity < max && "invisible"
        )}
      >
        {product.inventory <= LINE_LIMIT
          ? `Only ${product.inventory} left`
          : `Limit ${LINE_LIMIT} per order`}
      </p>
    </li>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [announcement, setAnnouncement] = React.useState("")

  const quantityOf = (product: Product) =>
    cart.lines.find((line) => line.product.id === product.id)?.quantity ?? 0

  const change = (product: Product, next: number) => {
    const line = cart.lines.find((item) => item.product.id === product.id)
    if (line) cart.setQuantity(line.id, next)
    else if (next > 0) cart.add(product, next, defaultOptions(product))
    setAnnouncement(
      next === 0
        ? `${product.title} removed from your basket.`
        : `${product.title}: ${next} in your basket.`
    )
  }

  return (
    <div className="flex min-h-svh flex-col">
      <CartHeader
        storeName={store.name}
        count={cart.count}
        subtotal={cart.subtotal}
        announcement={announcement}
      />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-6 md:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-serif text-2xl">The pantry shelf</h1>
          <PreviewHint className="mx-0">
            Add, then use − and + without leaving the shelf.
          </PreviewHint>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          {products.map((product) => (
            <GroceryTile
              key={product.id}
              product={product}
              quantity={quantityOf(product)}
              onChange={(next) => change(product, next)}
            />
          ))}
        </ul>
      </main>
    </div>
  )
}
