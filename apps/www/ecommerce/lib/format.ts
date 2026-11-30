const whole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const cents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** `128` -> "$128", `24.5` -> "$24.50". Fixed locale, so SSR and client match. */
export function formatMoney(amount: number) {
  return Number.isInteger(amount) ? whole.format(amount) : cents.format(amount)
}

/** Whole-number percentage saved, or `null` when there is no real discount. */
export function discountPercent(price: number, compareAtPrice?: number) {
  if (!compareAtPrice || compareAtPrice <= price) return null
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
}
