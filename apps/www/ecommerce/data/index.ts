import { beauty, beautyBeforeAfter } from "@/ecommerce/data/beauty"
import { fashion } from "@/ecommerce/data/fashion"
import { food } from "@/ecommerce/data/food"
import { home } from "@/ecommerce/data/home"
import { people, videos } from "@/ecommerce/data/people"
import { reviewSeeds, type ReviewSeed } from "@/ecommerce/data/reviews"
import { tech } from "@/ecommerce/data/tech"
import type { Person, Product, Store, StoreId } from "@/ecommerce/data/types"

/*
 * The demo catalogue every preview draws on: five fictional stores with real
 * photography, plus the people and reviews that go with them.
 *
 *   import { stores } from "@/ecommerce/data"
 *   const [jacket] = stores.fashion.products
 */

export const stores = { fashion, beauty, home, food, tech } satisfies Record<
  StoreId,
  Store
>

export const storeList: Store[] = [fashion, beauty, home, food, tech]

export const allProducts: Product[] = storeList.flatMap(
  (store) => store.products
)

export function getProduct(handle: string) {
  return allProducts.find((product) => product.handle === handle)
}

export type Review = ReviewSeed & { author: Person }

/** Every review, each paired with one of the portrait subjects. */
export const reviews: Review[] = reviewSeeds.flatMap((seed, index) => {
  const author = people[index % people.length]
  return author ? [{ ...seed, author }] : []
})

export function getReviews(store: StoreId) {
  return reviews.filter((review) => review.store === store)
}

export { beautyBeforeAfter, people, videos }
export type * from "@/ecommerce/data/types"
