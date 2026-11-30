import type { Product } from "@/ecommerce/data/types"

/*
 * The arithmetic behind every bundle variant. The subtotal is the sum of
 * the prices shown on the cards; the discount is that subtotal times the
 * tier's percentage, rounded to the cent once; the total is the
 * difference. The tray, the message and the button all read this one
 * result, so they can never disagree.
 */

export const roundCents = (amount: number) => Math.round(amount * 100) / 100

/** From `count` items, `percent` comes off the whole bundle. */
export type BundleTier = { count: number; percent: number }

export type BundleQuote = {
  subtotal: number
  percent: number
  discount: number
  total: number
}

export function quoteBundle(subtotal: number, percent: number): BundleQuote {
  const rounded = roundCents(subtotal)
  const discount = roundCents((rounded * percent) / 100)
  return {
    subtotal: rounded,
    percent,
    discount,
    total: roundCents(rounded - discount),
  }
}

/** The tier reached by `count` items, or `null` below the first. */
export function tierFor(tiers: BundleTier[], count: number) {
  let reached: BundleTier | null = null
  for (const tier of tiers) if (count >= tier.count) reached = tier
  return reached
}

export function nextTierFor(tiers: BundleTier[], count: number) {
  return tiers.find((tier) => tier.count > count) ?? null
}

export function sumPrices(lines: { product: Product; quantity: number }[]) {
  return roundCents(
    lines.reduce((total, line) => total + line.product.price * line.quantity, 0)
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
