"use client"

import * as React from "react"

import type { Product } from "@/ecommerce/data/types"

export type CartLine = {
  /** Product id plus the chosen options, so each variant is its own line. */
  id: string
  product: Product
  quantity: number
  /** Option name -> chosen value label. */
  options: Record<string, string>
}

function lineId(product: Product, options: Record<string, string>) {
  const suffix = Object.entries(options)
    .map(([name, value]) => `${name}:${value}`)
    .join("|")
  return suffix ? `${product.id}|${suffix}` : product.id
}

/** The first available value of every option. */
export function defaultOptions(product: Product) {
  const options: Record<string, string> = {}
  for (const option of product.options) {
    const value =
      option.values.find((candidate) => candidate.available !== false) ??
      option.values[0]
    if (value) options[option.name] = value.label
  }
  return options
}

export function createLine(
  product: Product,
  quantity = 1,
  options: Record<string, string> = defaultOptions(product)
): CartLine {
  return { id: lineId(product, options), product, quantity, options }
}

/*
 * In-memory cart for previews. It merges repeat adds into one line per
 * variant and drops a line when its quantity reaches zero, so cart
 * components can be exercised properly. It does not know about stock:
 * a component that limits quantity to `product.inventory` does so itself.
 */
export function useDemoCart(initialLines: CartLine[] = []) {
  const [lines, setLines] = React.useState(initialLines)

  const add = React.useCallback(
    (product: Product, quantity = 1, options?: Record<string, string>) => {
      const line = createLine(product, quantity, options)
      setLines((current) => {
        const existing = current.find((item) => item.id === line.id)
        if (!existing) return [...current, line]
        return current.map((item) =>
          item.id === line.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      })
      return line
    },
    []
  )

  const setQuantity = React.useCallback((id: string, quantity: number) => {
    setLines((current) =>
      quantity <= 0
        ? current.filter((item) => item.id !== id)
        : current.map((item) => (item.id === id ? { ...item, quantity } : item))
    )
  }, [])

  const remove = React.useCallback((id: string) => {
    setLines((current) => current.filter((item) => item.id !== id))
  }, [])

  const clear = React.useCallback(() => setLines([]), [])

  const count = lines.reduce((total, line) => total + line.quantity, 0)
  const subtotal = lines.reduce(
    (total, line) => total + line.product.price * line.quantity,
    0
  )

  return { lines, count, subtotal, add, setQuantity, remove, clear }
}

export type DemoCart = ReturnType<typeof useDemoCart>
