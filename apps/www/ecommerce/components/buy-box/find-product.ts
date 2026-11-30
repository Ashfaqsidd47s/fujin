import type { Product, Store } from "@/ecommerce/data/types"

/** A demo product by handle. Throws early if the catalogue changes under us. */
export function findProduct(store: Store, handle: string): Product {
  const product = store.products.find((item) => item.handle === handle)
  if (!product) throw new Error(`No product "${handle}" in ${store.name}`)
  return product
}

export function itemCount(count: number) {
  return `${count} ${count === 1 ? "item" : "items"}`
}
