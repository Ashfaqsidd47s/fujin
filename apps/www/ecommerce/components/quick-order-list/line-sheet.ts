import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"

/*
 * Linnet & Oake's wholesale line sheet. Colours and sizes come from each
 * product's own options (an unavailable size stays unavailable); wholesale
 * prices sit at about 45% of the regular retail price, and available-to-sell
 * stock per colour and size is written out here.
 */

export const MINIMUM_PER_STYLE = 4

export type Style = {
  product: Product
  /** Regular retail price: the compare-at price when the product is on sale. */
  rrp: number
  wholesale: number
  colours: { label: string; color?: string }[]
  sizes: string[]
  /** colour label -> stock per size, in the order of `sizes`. 0 = none. */
  stock: Record<string, number[]>
}

function style(
  id: string,
  wholesale: number,
  stock: Record<string, number[]>
): Style {
  const product = stores.fashion.products.find((item) => item.id === id)
  if (!product) throw new Error(`Unknown fashion product ${id}`)
  const colourOption = product.options.find(
    (option) => option.name === "Colour"
  )
  const sizeOption = product.options.find(
    (option) => option.name === "Size" || option.name === "Waist"
  )
  const sizes = sizeOption?.values ?? []
  return {
    product,
    rrp: product.compareAtPrice ?? product.price,
    wholesale,
    colours: (colourOption?.values ?? []).map((value) => ({
      label: value.label,
      color: value.color,
    })),
    sizes: sizes.map((value) => value.label),
    // A size the product marks unavailable has no stock in any colour.
    stock: Object.fromEntries(
      Object.entries(stock).map(([colour, perSize]) => [
        colour,
        perSize.map((count, index) =>
          sizes[index]?.available === false ? 0 : count
        ),
      ])
    ),
  }
}

export const lineSheet: Style[] = [
  style("lo-lumen-mohair-crewneck", 118, {
    Ivory: [6, 14, 18, 12, 0],
    Oat: [4, 10, 12, 9, 0],
  }),
  style("lo-hale-wrap-coat", 290, {
    Camel: [5, 8, 9, 0, 4],
  }),
  style("lo-corso-knitted-polo", 98, {
    Chalk: [12, 20, 16, 0],
  }),
  style("lo-reed-straight-jean", 92, {
    "Rinse indigo": [8, 12, 15, 11, 0, 6],
  }),
]
