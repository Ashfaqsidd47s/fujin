import type { Product } from "@/ecommerce/data/types"
import { discountPercent } from "@/ecommerce/lib/format"

/*
 * The arithmetic behind every volume-pricing variant, in one place so the
 * per-unit price, the total and the saving can never disagree.
 *
 * Every amount is rounded to the cent once, at the unit price, and the
 * total is that unit price times the quantity. So "3 × $20.40" on screen
 * really is the $61.20 beside it, and the saving is the plain difference
 * against the full price.
 */

/** From `min` units, each unit costs `each`. */
export type Tier = { min: number; each: number }

export const roundCents = (amount: number) => Math.round(amount * 100) / 100

/** Tiers defined as a percentage off the product price. */
export function percentTiers(
  price: number,
  breaks: { min: number; percent: number }[]
): Tier[] {
  return breaks.map(({ min, percent }) => ({
    min,
    each: roundCents((price * (100 - percent)) / 100),
  }))
}

/** The tier a quantity falls into. Tiers are sorted by `min`, first is 1. */
export function tierFor(tiers: Tier[], quantity: number) {
  let current = tiers[0] as Tier
  for (const tier of tiers) if (quantity >= tier.min) current = tier
  return current
}

/** The next tier up, or `null` at the top. */
export function nextTier(tiers: Tier[], quantity: number) {
  return tiers.find((tier) => tier.min > quantity) ?? null
}

export type Quote = {
  quantity: number
  tier: Tier
  each: number
  total: number
  /** What the same quantity costs at the product's own price. */
  full: number
  saving: number
  /** Whole-number percentage, 0 when there is no saving. */
  percent: number
}

export function quote(product: Product, tiers: Tier[], quantity: number) {
  const tier = tierFor(tiers, quantity)
  const total = roundCents(tier.each * quantity)
  const full = roundCents(product.price * quantity)
  return {
    quantity,
    tier,
    each: tier.each,
    total,
    full,
    saving: roundCents(full - total),
    percent: discountPercent(tier.each, product.price) ?? 0,
  } satisfies Quote
}

/** The Quote at a tier's own minimum, for "two for $82.80" copy. */
export function quoteAt(product: Product, tiers: Tier[], tier: Tier) {
  return quote(product, tiers, tier.min)
}

export function findProduct(products: Product[], handle: string) {
  const product = products.find((item) => item.handle === handle)
  if (!product) throw new Error(`Missing demo product: ${handle}`)
  return product
}
