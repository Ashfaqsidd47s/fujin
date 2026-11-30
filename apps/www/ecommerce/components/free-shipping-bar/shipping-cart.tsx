"use client"

import * as React from "react"

import type { Product, Store } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { useDemoCart, type CartLine } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"

/*
 * Preview scaffolding shared by the free-shipping-bar variants: a small
 * working cart whose quantities move the subtotal, so each bar can be seen
 * reacting. The bars themselves live in the variant files.
 */

export function productById(store: Store, id: string): Product {
  const product = store.products.find((item) => item.id === id)
  if (!product) throw new Error(`No product "${id}" in ${store.name}`)
  return product
}

/**
 * The demo cart plus one polite sentence per change. The sentence is written
 * in the handler, not derived in an effect, so it names what the shopper did
 * and nothing is read out on load. `describe` adds the progress sentence.
 */
export function useShippingCart(
  initialLines: CartLine[],
  describe: (subtotal: number) => string
) {
  const cart = useDemoCart(initialLines)
  const [status, setStatus] = React.useState("")

  const changeQuantity = (line: CartLine, quantity: number) => {
    // The demo cart does not know about stock, so clamp here.
    const next = Math.min(
      Math.max(1, Math.round(quantity)),
      Math.max(1, line.product.inventory)
    )
    if (next === line.quantity) return
    const subtotal = cart.subtotal + line.product.price * (next - line.quantity)
    cart.setQuantity(line.id, next)
    setStatus(
      `${line.product.title}, quantity ${next}. Subtotal ${formatMoney(subtotal)}. ${describe(subtotal)}`
    )
  }

  /** Sets a product's quantity from 0 (not in the bag) upwards. */
  const setProductQuantity = (product: Product, quantity: number) => {
    const next = Math.min(Math.max(0, Math.round(quantity)), product.inventory)
    const line = cart.lines.find((item) => item.product.id === product.id)
    const current = line?.quantity ?? 0
    if (next === current) return
    const subtotal = cart.subtotal + product.price * (next - current)
    if (line) cart.setQuantity(line.id, next)
    else cart.add(product, next)
    const what =
      next === 0
        ? `${product.title} removed.`
        : `${product.title}, quantity ${next}.`
    setStatus(
      `${what} Subtotal ${formatMoney(subtotal)}. ${describe(subtotal)}`
    )
  }

  return {
    lines: cart.lines,
    count: cart.count,
    subtotal: cart.subtotal,
    status,
    changeQuantity,
    setProductQuantity,
  }
}

/** Polite and visually hidden: reads out what changed and the progress. */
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

export function QuantityStepper({
  label,
  value,
  min = 1,
  max,
  onChange,
}: {
  /** The product title, for "Decrease quantity of …". */
  label: string
  value: number
  min?: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <NumberField
      data-slot="quantity-stepper"
      value={value}
      min={min}
      max={Math.max(min, max)}
      onValueChange={(next) => {
        if (next !== null) onChange(next)
      }}
      className="w-auto"
    >
      <NumberFieldGroup className="h-8 w-26">
        <NumberFieldDecrement
          aria-label={`Decrease quantity of ${label}`}
          className="w-8"
        />
        <NumberFieldInput
          aria-label={`Quantity of ${label}`}
          className="px-1"
        />
        <NumberFieldIncrement
          aria-label={`Increase quantity of ${label}`}
          className="w-8"
        />
      </NumberFieldGroup>
    </NumberField>
  )
}

/** Compact cart lines: thumbnail, title, options, stepper and line total. */
export function CompactLines({
  lines,
  onQuantityChange,
  className,
}: {
  lines: CartLine[]
  onQuantityChange: (line: CartLine, quantity: number) => void
  className?: string
}) {
  return (
    <ul data-slot="cart-lines" className={cn("divide-y", className)}>
      {lines.map((line) => {
        const image = line.product.images[0]
        const options = Object.values(line.options).join(" · ")
        return (
          <li
            key={line.id}
            data-slot="cart-line"
            className="flex items-center gap-3 py-2.5"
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
              {options ? (
                <p className="truncate text-xs text-muted-foreground">
                  {options}
                </p>
              ) : null}
              {/* On phones the total moves under the name, beside the stepper. */}
              <Price
                price={line.product.price * line.quantity}
                className="text-xs font-medium sm:hidden"
              />
            </div>
            <QuantityStepper
              label={line.product.title}
              value={line.quantity}
              max={line.product.inventory}
              onChange={(quantity) => onQuantityChange(line, quantity)}
            />
            <Price
              data-slot="cart-line-price"
              price={line.product.price * line.quantity}
              className="hidden w-16 shrink-0 justify-end text-sm sm:inline-flex"
            />
          </li>
        )
      })}
    </ul>
  )
}

/**
 * The top of a cart, inline: title and count, the bar, the lines and a
 * subtotal. Stands in for a cart drawer or cart page around the bar.
 */
export function MiniCart({
  title = "Your bag",
  count,
  bar,
  children,
  footer,
  className,
}: {
  title?: string
  count: number
  bar: React.ReactNode
  children: React.ReactNode
  footer: React.ReactNode
  className?: string
}) {
  const headingId = React.useId()
  return (
    <section
      data-slot="demo-mini-cart"
      aria-labelledby={headingId}
      className={cn(
        "w-full max-w-md rounded-xl border bg-background shadow-xs",
        className
      )}
    >
      <div className="flex h-11 items-center justify-between border-b px-5">
        <h2 id={headingId} className="font-serif text-lg">
          {title}{" "}
          <span className="text-muted-foreground tabular-nums">({count})</span>
        </h2>
      </div>
      <div className="border-b px-5 py-3.5">{bar}</div>
      <div className="px-5">{children}</div>
      <div className="border-t px-5 py-2.5">{footer}</div>
    </section>
  )
}

export function SubtotalRow({
  label = "Subtotal",
  amount,
}: {
  label?: string
  amount: number
}) {
  return (
    <div className="flex items-baseline justify-between text-sm">
      <span>{label}</span>
      <span className="font-medium tabular-nums">{formatMoney(amount)}</span>
    </div>
  )
}
