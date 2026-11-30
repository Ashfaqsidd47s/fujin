"use client"

import * as React from "react"

import type { Product, Store } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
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
 * Preview scaffolding shared by the cart-extras variants: a small inline
 * cart with working quantities and totals, so each extra is seen in place
 * and its effect on the total is real.
 */

export function productById(store: Store, id: string): Product {
  const product = store.products.find((item) => item.id === id)
  if (!product) throw new Error(`No product "${id}" in ${store.name}`)
  return product
}

function preventNavigation(event: React.MouseEvent) {
  event.preventDefault()
}

/** The demo cart plus one polite sentence per change. */
export function useExtrasCart(
  initialLines: CartLine[],
  describe: (subtotal: number) => string = () => ""
) {
  const cart = useDemoCart(initialLines)
  const [status, setStatus] = React.useState("")

  const changeQuantity = (line: CartLine, quantity: number) => {
    const next = Math.min(
      Math.max(1, Math.round(quantity)),
      Math.max(1, line.product.inventory)
    )
    if (next === line.quantity) return
    const subtotal = cart.subtotal + line.product.price * (next - line.quantity)
    cart.setQuantity(line.id, next)
    setStatus(
      `${line.product.title}, quantity ${next}. Subtotal ${formatMoney(subtotal)}. ${describe(subtotal)}`.trim()
    )
  }

  return {
    lines: cart.lines,
    count: cart.count,
    subtotal: cart.subtotal,
    status,
    announce: setStatus,
    changeQuantity,
  }
}

export type ExtrasCart = ReturnType<typeof useExtrasCart>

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

export function TotalsRow({
  label,
  value,
  strong = false,
  className,
}: {
  label: React.ReactNode
  value: React.ReactNode
  strong?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-4 text-sm",
        strong && "font-medium",
        className
      )}
    >
      <dt className={cn(!strong && "text-muted-foreground")}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}

/** Title, lines with steppers, the extra itself, then totals and checkout. */
export function CartPanel({
  cart,
  children,
  totals,
  className,
}: {
  cart: ExtrasCart
  children: React.ReactNode
  totals: React.ReactNode
  className?: string
}) {
  const headingId = React.useId()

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
        <h2 id={headingId} className="font-serif text-lg">
          Your bag{" "}
          <span className="text-muted-foreground tabular-nums">
            ({cart.count})
          </span>
        </h2>
      </div>
      <ul data-slot="cart-lines" className="divide-y px-5">
        {cart.lines.map((line) => {
          const image = line.product.images[0]
          return (
            <li
              key={line.id}
              data-slot="cart-line"
              className="flex items-center gap-3 py-3"
            >
              <div className="w-11 shrink-0 overflow-hidden rounded-md bg-muted">
                {image ? (
                  <StoreImage image={image} ratio={4 / 5} sizes="44px" alt="" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm leading-5 font-medium">
                  {line.product.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {Object.values(line.options).join(" · ")}
                </p>
                {/* On phones the line total moves under the name. */}
                <p className="text-xs font-medium tabular-nums sm:hidden">
                  {formatMoney(line.product.price * line.quantity)}
                </p>
              </div>
              <NumberField
                value={line.quantity}
                min={1}
                max={Math.max(1, line.product.inventory)}
                onValueChange={(value) => {
                  if (value !== null) cart.changeQuantity(line, value)
                }}
                className="w-auto"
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
                className="hidden w-14 shrink-0 justify-end text-sm sm:inline-flex"
              />
            </li>
          )
        })}
      </ul>
      {children}
      <div className="flex flex-col gap-3 border-t px-5 pt-3 pb-4">
        <dl data-slot="cart-totals" className="flex flex-col gap-1.5">
          {totals}
        </dl>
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

/**
 * A character count that never blocks typing or pasting: going over the
 * limit is allowed, shown and explained, so nothing the shopper wrote is
 * silently cut off. It is announced only near the limit.
 */
export function CharacterCount({
  id,
  length,
  limit,
  className,
}: {
  id: string
  length: number
  limit: number
  className?: string
}) {
  const left = limit - length
  const text =
    left >= 0
      ? `${left} ${left === 1 ? "character" : "characters"} left`
      : `${-left} ${left === -1 ? "character" : "characters"} too many`
  return (
    <>
      <p
        id={id}
        aria-hidden
        className={cn(
          "text-xs tabular-nums",
          left < 0 ? "font-medium text-destructive" : "text-muted-foreground",
          className
        )}
      >
        {text}
      </p>
      <p aria-live="polite" className="sr-only">
        {left <= 20 ? text : ""}
      </p>
    </>
  )
}
