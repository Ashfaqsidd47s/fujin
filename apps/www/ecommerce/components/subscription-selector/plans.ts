import type { Product } from "@/ecommerce/data/types"

/*
 * Subscription arithmetic for every variant. The per-delivery price is
 * rounded to the cent once; the saving is the plain difference from the
 * one-time price, and the yearly figure is that saving times the whole
 * deliveries that fit in 52 weeks. Nothing on screen is computed anywhere
 * else, so the card, the button and the small print always agree.
 */

export const roundCents = (amount: number) => Math.round(amount * 100) / 100

export type Plan = {
  /** Weeks between deliveries. */
  weeks: number
  /** Percentage off the one-time price. */
  percent: number
}

export type PlanQuote = Plan & {
  each: number
  saving: number
  deliveriesPerYear: number
  yearSaving: number
}

export function quotePlan(product: Product, plan: Plan): PlanQuote {
  const each = roundCents((product.price * (100 - plan.percent)) / 100)
  const saving = roundCents(product.price - each)
  const deliveriesPerYear = Math.floor(52 / plan.weeks)
  return {
    ...plan,
    each,
    saving,
    deliveriesPerYear,
    yearSaving: roundCents(saving * deliveriesPerYear),
  }
}

/** "every 2 weeks", "every 4 weeks", "every week". */
export function everyLabel(weeks: number) {
  return weeks === 1 ? "every week" : `every ${weeks} weeks`
}

export function findProduct(products: Product[], handle: string) {
  const product = products.find((item) => item.handle === handle)
  if (!product) throw new Error(`Missing demo product: ${handle}`)
  return product
}
