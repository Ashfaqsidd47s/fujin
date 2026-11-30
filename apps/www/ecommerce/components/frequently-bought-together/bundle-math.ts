import type { Product } from "@/ecommerce/data/types"

/*
 * Totals for a set of chosen products. The total is the sum of the prices
 * the shopper sees on each item, and "already off" is the sum of each
 * item's own markdown (compare-at minus price). No extra discount is
 * invented for buying together, so the total is exactly what the bag will
 * show.
 */

export const roundCents = (amount: number) => Math.round(amount * 100) / 100

export function sumPrices(products: Product[]) {
  return roundCents(products.reduce((total, item) => total + item.price, 0))
}

export function sumMarkdowns(products: Product[]) {
  return roundCents(
    products.reduce(
      (total, item) =>
        total +
        (item.compareAtPrice && item.compareAtPrice > item.price
          ? item.compareAtPrice - item.price
          : 0),
      0
    )
  )
}

export function itemCount(count: number) {
  return `${count} ${count === 1 ? "item" : "items"}`
}

export function findProduct(products: Product[], handle: string) {
  const product = products.find((item) => item.handle === handle)
  if (!product) throw new Error(`Missing demo product: ${handle}`)
  return product
}
