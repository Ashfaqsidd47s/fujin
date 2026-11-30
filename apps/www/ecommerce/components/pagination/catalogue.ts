import { allProducts, storeList } from "@/ecommerce/data"
import type { Product, StoreImage } from "@/ecommerce/data/types"

/*
 * Pagination needs a longer catalogue than any one demo store has, so these
 * previews are set in a small department store that stocks all five brands.
 * Nothing is repeated to pad the grid: every tile is a real product, or a
 * colourway of one that has its own photograph.
 */

export const DEPARTMENT_STORE = "Common Goods"

export type Tile = {
  /** Unique per tile: product id, plus the colourway for colourway tiles. */
  id: string
  product: Product
  image: StoreImage
  /** Set when the tile shows one colourway of a multi-colour product. */
  colour?: string
}

export function isSoldOut(product: Product) {
  return product.inventory <= 0 || product.badges.includes("sold-out")
}

/*
 * A product's tiles: the product itself, plus one tile per other colourway
 * that has a photograph of its own. Colourways without a photograph stay as
 * swatches on the main tile; showing the same image twice would be padding.
 * A sold-out product gets one tile only.
 */
function tilesFor(product: Product): { main: Tile; colourways: Tile[] } {
  const [primary] = product.images
  const option = product.options.find((candidate) =>
    candidate.values.some((value) => value.color)
  )
  const photographed = isSoldOut(product)
    ? []
    : (option?.values.filter(
        (value) =>
          value.imageIndex !== undefined &&
          value.imageIndex !== 0 &&
          value.available !== false &&
          product.images[value.imageIndex]
      ) ?? [])
  const first = option?.values.find((value) => (value.imageIndex ?? 0) === 0)

  const main: Tile = {
    id: product.id,
    product,
    image: primary!,
    colour: photographed.length > 0 ? first?.label : undefined,
  }
  const colourways = photographed.map((value) => ({
    id: `${product.id}:${value.label}`,
    product,
    image: product.images[value.imageIndex!]!,
    colour: value.label,
  }))
  return { main, colourways }
}

/*
 * Interleaves the stores so every page mixes brands the way a department
 * store floor does. Colourway tiles follow at the end of each store's run,
 * so a product and its other colour never sit side by side.
 */
function interleave(lists: Tile[][]) {
  const result: Tile[] = []
  const longest = Math.max(...lists.map((list) => list.length))
  for (let index = 0; index < longest; index++) {
    for (const list of lists) {
      const tile = list[index]
      if (tile) result.push(tile)
    }
  }
  return result
}

/** Every product, and every photographed colourway of one in stock. */
export const everything: Tile[] = interleave(
  storeList.map((store) => {
    const tiles = store.products.map(tilesFor)
    return [
      ...tiles.map((tile) => tile.main),
      ...tiles.flatMap((tile) => tile.colourways),
    ]
  })
)

/** In-stock products under $200, cheapest first: a gift guide. */
export const giftsUnder200: Tile[] = allProducts
  .filter((product) => product.price < 200 && !isSoldOut(product))
  .sort((a, b) => a.price - b.price || a.title.localeCompare(b.title))
  .map((product) => tilesFor(product).main)

/** Every product, most reviewed first. */
export const mostLoved: Tile[] = [...allProducts]
  .sort((a, b) => b.rating.count - a.rating.count)
  .map((product) => ({ ...tilesFor(product).main, colour: undefined }))

/** The colours a product comes in, for the dots under the title. */
export function swatches(product: Product) {
  const option = product.options.find((candidate) =>
    candidate.values.some((value) => value.color)
  )
  return option?.values.filter((value) => value.color) ?? []
}
