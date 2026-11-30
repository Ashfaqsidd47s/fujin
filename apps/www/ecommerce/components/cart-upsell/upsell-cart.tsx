"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import type { Product, Store } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { useDemoCart, type CartLine } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/registry/fujin/ui/button"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"

/*
 * Preview scaffolding shared by the cart-upsell variants: a cart, inline,
 * with working lines and totals, so every upsell is seen where it lives and
 * what it adds lands in the lines above it.
 */

export function productById(store: Store, id: string): Product {
  const product = store.products.find((item) => item.id === id)
  if (!product) throw new Error(`No product "${id}" in ${store.name}`)
  return product
}

export function preventNavigation(event: React.MouseEvent) {
  event.preventDefault()
}

function summary(count: number, subtotal: number) {
  if (count === 0) return "Your bag is empty."
  return `${count} ${count === 1 ? "item" : "items"}, subtotal ${formatMoney(subtotal)}.`
}

/** The demo cart plus a polite sentence for every change and the last add. */
export function useUpsellCart(initialLines: CartLine[]) {
  const cart = useDemoCart(initialLines)
  const [status, setStatus] = React.useState("")
  const [lastAdded, setLastAdded] = React.useState<{
    id: string
    n: number
  } | null>(null)

  const add = (product: Product, options?: Record<string, string>) => {
    const existing = cart.lines.find(
      (line) => line.product.id === product.id && !options
    )
    // Stock is the shop's limit, not the demo cart's: never add past it.
    if (existing && existing.quantity >= product.inventory) {
      setStatus(`No more ${product.title} in stock.`)
      return null
    }
    const line = cart.add(product, 1, options)
    setLastAdded((current) => ({ id: line.id, n: (current?.n ?? 0) + 1 }))
    setStatus(
      `${product.title} added. ${summary(cart.count + 1, cart.subtotal + product.price)}`
    )
    return line
  }

  const changeQuantity = (line: CartLine, quantity: number) => {
    const next = Math.min(
      Math.max(1, Math.round(quantity)),
      Math.max(1, line.product.inventory)
    )
    if (next === line.quantity) return
    const delta = next - line.quantity
    cart.setQuantity(line.id, next)
    setStatus(
      `${line.product.title}, quantity ${next}. ${summary(cart.count + delta, cart.subtotal + line.product.price * delta)}`
    )
  }

  const remove = (line: CartLine) => {
    cart.remove(line.id)
    setStatus(
      `${line.product.title} removed. ${summary(cart.count - line.quantity, cart.subtotal - line.product.price * line.quantity)}`
    )
  }

  /** Lets an add-on or a variant speak through the same live region. */
  const announce = (message: string) => setStatus(message)

  return {
    lines: cart.lines,
    count: cart.count,
    subtotal: cart.subtotal,
    status,
    lastAdded,
    add,
    changeQuantity,
    remove,
    announce,
    inCart: (product: Product) =>
      cart.lines.some((line) => line.product.id === product.id),
  }
}

export type UpsellCart = ReturnType<typeof useUpsellCart>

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

/** Lines that open and close their height, as in the cart drawer. */
function Lines({
  cart,
  onFocusLost,
}: {
  cart: UpsellCart
  onFocusLost: () => void
}) {
  const reducedMotion = useReducedMotion()
  const instant = { duration: 0 }

  return (
    <ul data-slot="cart-lines" className="divide-y">
      <AnimatePresence initial={false}>
        {cart.lines.map((line) => {
          const image = line.product.images[0]
          const options = Object.values(line.options).join(" · ")
          const highlight =
            cart.lastAdded?.id === line.id ? cart.lastAdded.n : null
          return (
            <motion.li
              key={line.id}
              data-slot="cart-line"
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
              <div className="relative flex items-center gap-3 py-3">
                {highlight !== null ? (
                  // Points at what was just added, then fades away.
                  <motion.span
                    key={highlight}
                    aria-hidden
                    className="absolute -inset-x-2 inset-y-1 rounded-lg bg-accent"
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 0 }}
                    transition={{ delay: 0.4, duration: 1.2, ease: ease.out }}
                  />
                ) : null}
                <div className="relative w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                  {image ? (
                    <StoreImage
                      image={image}
                      ratio={4 / 5}
                      sizes="48px"
                      alt=""
                    />
                  ) : null}
                </div>
                <div className="relative min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm leading-5 font-medium">
                    {line.product.title}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {options}
                  </p>
                  {/* On phones the line total moves under the name. */}
                  <p className="text-xs font-medium tabular-nums sm:hidden">
                    {formatMoney(line.product.price * line.quantity)}
                  </p>
                  <button
                    type="button"
                    data-slot="cart-line-remove"
                    className="-ml-1 inline-flex h-6 cursor-pointer items-center rounded px-1 text-xs text-muted-foreground underline underline-offset-2 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={(event) => {
                      // The button is about to unmount: hand focus to the
                      // next line's Remove, or the cart title.
                      const row = event.currentTarget.closest("li")
                      const next = [
                        row?.nextElementSibling,
                        row?.previousElementSibling,
                      ]
                        .map((item) =>
                          item?.querySelector<HTMLElement>(
                            '[data-slot="cart-line-remove"]'
                          )
                        )
                        .find(Boolean)
                      cart.remove(line)
                      if (next) next.focus()
                      else onFocusLost()
                    }}
                  >
                    Remove<span className="sr-only"> {line.product.title}</span>
                  </button>
                </div>
                <NumberField
                  value={line.quantity}
                  min={1}
                  max={Math.max(1, line.product.inventory)}
                  onValueChange={(value) => {
                    if (value !== null) cart.changeQuantity(line, value)
                  }}
                  className="relative w-auto"
                >
                  <NumberFieldGroup className="h-8 w-24">
                    <NumberFieldDecrement
                      aria-label={`Decrease quantity of ${line.product.title}`}
                      className="w-8"
                    />
                    <NumberFieldInput
                      aria-label={`Quantity of ${line.product.title}`}
                      className="px-1"
                    />
                    <NumberFieldIncrement
                      aria-label={`Increase quantity of ${line.product.title}`}
                      className="w-8"
                    />
                  </NumberFieldGroup>
                </NumberField>
                <Price
                  price={line.product.price * line.quantity}
                  className="relative hidden w-14 shrink-0 justify-end text-sm sm:inline-flex"
                />
              </div>
            </motion.li>
          )
        })}
      </AnimatePresence>
    </ul>
  )
}

/**
 * The cart around the upsell: title, lines, the upsell itself, and the
 * totals with checkout. `totals` replaces the default subtotal row.
 */
export function CartPanel({
  cart,
  children,
  totals,
  className,
}: {
  cart: UpsellCart
  children: React.ReactNode
  totals?: React.ReactNode
  className?: string
}) {
  const headingId = React.useId()
  const headingRef = React.useRef<HTMLHeadingElement>(null)

  return (
    <section
      data-slot="demo-cart"
      aria-labelledby={headingId}
      className={cn(
        "flex w-full max-w-md flex-col rounded-xl border bg-background shadow-xs",
        className
      )}
    >
      <div className="flex h-12 shrink-0 items-center border-b px-5">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className="font-serif text-lg outline-none"
        >
          Your bag{" "}
          <span className="text-muted-foreground tabular-nums">
            ({cart.count})
          </span>
        </h2>
      </div>
      <div className="px-5">
        {cart.lines.length > 0 ? (
          <Lines cart={cart} onFocusLost={() => headingRef.current?.focus()} />
        ) : (
          <p className="py-6 text-sm text-muted-foreground">
            Your bag is empty.
          </p>
        )}
      </div>
      {children}
      <div className="flex flex-col gap-3 border-t px-5 pt-3 pb-4">
        {totals ?? (
          <div className="flex items-baseline justify-between text-sm">
            <span>Subtotal</span>
            <span className="font-medium tabular-nums">
              {formatMoney(cart.subtotal)}
            </span>
          </div>
        )}
        <a
          href="#"
          onClick={preventNavigation}
          className={cn(buttonVariants(), "h-11 w-full")}
        >
          Checkout
        </a>
      </div>
    </section>
  )
}
