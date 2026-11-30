"use client"

import * as React from "react"

import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { useDemoCart, type CartLine } from "@/ecommerce/lib/use-demo-cart"

export function cartSummary(count: number, subtotal: number) {
  if (count === 0) return "Your bag is empty."
  return `${count} ${count === 1 ? "item" : "items"}, subtotal ${formatMoney(subtotal)}.`
}

type CartDrawerOptions = {
  /**
   * Extra words for every announcement, from the new subtotal: a rewards
   * drawer says how far the next reward is.
   */
  describe?: (subtotal: number) => string
}

/*
 * The demo cart plus what a drawer needs around it: open state, the line
 * that was just added, and a sentence for the polite live region.
 *
 * The sentence is written in the event handler rather than derived in an
 * effect, so it describes what the shopper did ("Ivory crewneck removed")
 * instead of only the new total, and nothing is announced on open.
 */
export function useCartDrawer(
  initialLines: CartLine[],
  { describe }: CartDrawerOptions = {}
) {
  const cart = useDemoCart(initialLines)
  const [open, setOpenState] = React.useState(false)
  const [status, setStatus] = React.useState("")
  const [lastAddedId, setLastAddedId] = React.useState<string | null>(null)

  const sentence = (count: number, subtotal: number) => {
    const extra = count > 0 ? describe?.(subtotal) : undefined
    return extra
      ? `${cartSummary(count, subtotal)} ${extra}`
      : cartSummary(count, subtotal)
  }

  const setOpen = React.useCallback((next: boolean) => {
    setOpenState(next)
    // A fresh drawer starts quiet; its description already reads the totals.
    setStatus("")
    if (!next) setLastAddedId(null)
  }, [])

  const add = (
    product: Product,
    options?: Record<string, string>,
    quantity = 1
  ) => {
    const line = cart.add(product, quantity, options)
    setLastAddedId(line.id)
    return line
  }

  /** Adds from the product page and opens the drawer on the new line. */
  const addAndOpen = (product: Product, options?: Record<string, string>) => {
    add(product, options)
    setOpenState(true)
    setStatus("")
  }

  /** Adds from inside the open drawer, so the change is announced. */
  const addFromDrawer = (
    product: Product,
    options?: Record<string, string>
  ) => {
    add(product, options)
    setStatus(
      `${product.title} added. ${sentence(cart.count + 1, cart.subtotal + product.price)}`
    )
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
      `${line.product.title}, quantity ${next}. ${sentence(
        cart.count + delta,
        cart.subtotal + line.product.price * delta
      )}`
    )
  }

  const remove = (line: CartLine) => {
    cart.remove(line.id)
    if (lastAddedId === line.id) setLastAddedId(null)
    setStatus(
      `${line.product.title} removed. ${sentence(
        cart.count - line.quantity,
        cart.subtotal - line.product.price * line.quantity
      )}`
    )
  }

  return {
    lines: cart.lines,
    count: cart.count,
    subtotal: cart.subtotal,
    summary: sentence(cart.count, cart.subtotal),
    open,
    setOpen,
    status,
    lastAddedId,
    addAndOpen,
    addFromDrawer,
    changeQuantity,
    remove,
  }
}

export type CartDrawerState = ReturnType<typeof useCartDrawer>
