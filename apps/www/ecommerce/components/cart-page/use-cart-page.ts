"use client"

import * as React from "react"

import type { Product, Store } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { createLine, type CartLine } from "@/ecommerce/lib/use-demo-cart"

export function productById(store: Store, id: string): Product {
  const product = store.products.find((item) => item.id === id)
  if (!product) throw new Error(`No product "${id}" in ${store.name}`)
  return product
}

export function cartSummary(count: number, subtotal: number) {
  if (count === 0) return "Your cart is empty."
  return `${count} ${count === 1 ? "item" : "items"}, subtotal ${formatMoney(subtotal)}.`
}

type CartPageOptions = {
  /**
   * Unit price for a line. Defaults to the product price; the editable cart
   * prices a 1 kg bag differently from a 250 g one.
   */
  unitPrice?: (line: CartLine) => number
}

/**
 * A line's `id` encodes its options, so it changes when the shopper picks
 * another size. `key` is fixed at first render, so the row (and the select
 * that has focus) survives the edit instead of remounting.
 */
export type PageLine = CartLine & { key?: string }

type Removed = { line: PageLine; index: number }

export type CartRow = { kind: "line" | "removed"; line: PageLine }

/** Stable React key: a removed row must not reuse its line's key. */
export const rowKey = (row: CartRow) => {
  const key = row.line.key ?? row.line.id
  return row.kind === "line" ? key : `removed:${key}`
}

const clampQuantity = (line: CartLine, quantity: number) =>
  Math.min(
    Math.max(1, Math.round(quantity)),
    Math.max(1, line.product.inventory)
  )

/*
 * Cart state for the page variants. `useDemoCart` appends and merges, but a
 * cart page also edits a line in place (its options), puts an undone
 * removal back where it was, and says what happened in one polite sentence.
 * The sentence is written in the handlers, so nothing is read out on load.
 */
export function useCartPage(
  initialLines: CartLine[],
  { unitPrice = (line) => line.product.price }: CartPageOptions = {}
) {
  const [lines, setLines] = React.useState<PageLine[]>(initialLines)
  const [status, setStatus] = React.useState("")
  const [removed, setRemoved] = React.useState<Removed | null>(null)

  const totalsOf = (next: CartLine[]) => ({
    count: next.reduce((total, line) => total + line.quantity, 0),
    subtotal: next.reduce(
      (total, line) => total + unitPrice(line) * line.quantity,
      0
    ),
  })
  const { count, subtotal } = totalsOf(lines)

  const commit = (next: CartLine[], what: string) => {
    const totals = totalsOf(next)
    setLines(next)
    setStatus(`${what} ${cartSummary(totals.count, totals.subtotal)}`)
  }

  const changeQuantity = (line: CartLine, quantity: number) => {
    const next = clampQuantity(line, quantity)
    if (next === line.quantity) return
    commit(
      lines.map((item) =>
        item.id === line.id ? { ...item, quantity: next } : item
      ),
      `${line.product.title}, quantity ${next}.`
    )
  }

  const remove = (line: CartLine) => {
    const index = lines.findIndex((item) => item.id === line.id)
    if (index === -1) return
    setRemoved({ line, index })
    commit(
      lines.filter((item) => item.id !== line.id),
      `${line.product.title} removed.`
    )
  }

  /** Puts the last removed line back at the position it left. */
  const undo = () => {
    if (!removed) return
    const next = [...lines]
    next.splice(Math.min(removed.index, next.length), 0, removed.line)
    setRemoved(null)
    commit(next, `${removed.line.product.title} restored.`)
  }

  const dismissUndo = () => setRemoved(null)

  /**
   * Changes one option of a line in place. If another line already holds
   * that exact variant, the two merge (as Shopify's cart does), keeping the
   * position of the line that was there first.
   */
  const changeOption = (
    line: PageLine,
    name: string,
    value: string
  ): { mergedInto: string | null } => {
    const options = { ...line.options, [name]: value }
    const edited: PageLine = {
      ...createLine(line.product, line.quantity, options),
      key: line.key ?? line.id,
    }
    if (edited.id === line.id) return { mergedInto: null }
    const twin = lines.find((item) => item.id === edited.id)
    if (twin) {
      const quantity = clampQuantity(twin, twin.quantity + line.quantity)
      commit(
        lines
          .filter((item) => item.id !== line.id)
          .map((item) => (item.id === twin.id ? { ...item, quantity } : item)),
        `${line.product.title} changed to ${value}. It was already in your cart, so the two lines were combined: quantity ${quantity}.`
      )
      return { mergedInto: twin.id }
    }
    commit(
      lines.map((item) => (item.id === line.id ? edited : item)),
      `${line.product.title} changed to ${value}.`
    )
    return { mergedInto: null }
  }

  /*
   * What the list renders: the lines, with a slim "removed" row standing in
   * the place the last removed line left, so Undo is where the shopper's
   * eyes (and focus) already are.
   */
  const rows: CartRow[] = lines.map((line) => ({ kind: "line", line }))
  if (removed) {
    rows.splice(Math.min(removed.index, rows.length), 0, {
      kind: "removed",
      line: removed.line,
    })
  }

  return {
    lines,
    rows,
    count,
    subtotal,
    status,
    /** The line that Undo would restore. */
    removed: removed?.line ?? null,
    unitPrice,
    changeQuantity,
    remove,
    undo,
    dismissUndo,
    changeOption,
  }
}

export type CartPageState = ReturnType<typeof useCartPage>
