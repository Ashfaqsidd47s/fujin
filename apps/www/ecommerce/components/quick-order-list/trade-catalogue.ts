import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"

/*
 * Ochre & Oat's trade list. The demo products have one price each, so the
 * per-variant prices and stock live here: a kilo bag costs what a café would
 * expect relative to the 250 g bag, and stock is split across the variants
 * so it adds up to roughly the product's own inventory.
 */

export type TradeVariant = {
  id: string
  /** "250 g · Filter" */
  label: string
  price: number
  /** Grams in the pack, for the unit price. */
  grams?: number
  stock: number
}

export type TradeLine = {
  product: Product
  variants: TradeVariant[]
}

function product(id: string) {
  const found = stores.food.products.find((item) => item.id === id)
  if (!found) throw new Error(`Unknown food product ${id}`)
  return found
}

function coffee(
  id: string,
  grinds: string[],
  small: number,
  kilo: number,
  stock: number[]
): TradeLine {
  const variants: TradeVariant[] = []
  ;[
    { size: "250 g", grams: 250, price: small },
    { size: "1 kg", grams: 1000, price: kilo },
  ].forEach((pack, packIndex) => {
    grinds.forEach((grind, grindIndex) => {
      variants.push({
        id: `${id}:${pack.size}:${grind}`,
        label: `${pack.size} · ${grind}`,
        price: pack.price,
        grams: pack.grams,
        stock: stock[packIndex * grinds.length + grindIndex] ?? 0,
      })
    })
  })
  return { product: product(id), variants }
}

export const tradeLines: TradeLine[] = [
  coffee(
    "food-huila-pink-bourbon",
    ["Whole bean", "Filter", "Espresso"],
    24,
    78,
    [42, 31, 24, 22, 15, 14]
  ),
  coffee(
    "food-hearth-espresso",
    ["Whole bean", "Espresso", "Moka pot"],
    21,
    68,
    [64, 48, 21, 58, 36, 9]
  ),
  {
    product: product("food-uji-ceremonial-matcha"),
    variants: [
      {
        id: "matcha:30",
        label: "30 g tin",
        price: 38,
        grams: 30,
        stock: 54,
      },
      {
        id: "matcha:100",
        label: "100 g pouch",
        price: 110,
        grams: 100,
        stock: 0,
      },
    ],
  },
  {
    product: product("food-smoked-juniper-black-tea"),
    variants: [
      { id: "tea:80", label: "80 g tin", price: 16, grams: 80, stock: 71 },
      {
        id: "tea:200",
        label: "200 g refill",
        price: 34,
        grams: 200,
        stock: 47,
      },
    ],
  },
  {
    product: product("food-dark-milk-bar"),
    variants: [
      { id: "bar:1", label: "70 g bar", price: 9, grams: 70, stock: 26 },
      { id: "bar:6", label: "Box of 6", price: 48, stock: 12 },
    ],
  },
]

/** "$9.60 / 100 g", so a buyer can compare pack sizes at a glance. */
export function unitPrice(variant: TradeVariant) {
  if (!variant.grams) return null
  return (variant.price / variant.grams) * 100
}
