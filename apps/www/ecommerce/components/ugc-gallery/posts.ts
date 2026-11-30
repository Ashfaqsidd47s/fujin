import { people, stores } from "@/ecommerce/data"
import type { Person, Product, Store, StoreImage } from "@/ecommerce/data/types"

/*
 * The posts behind every UGC variant. Photographs come from the demo stores
 * and are credited to the gallery's portrait subjects under invented
 * handles. Each post is tagged only with products that can actually be seen
 * in the photograph: a post with nothing recognisable in it is left out
 * rather than tagged with something plausible.
 */

export type Post = {
  id: string
  image: StoreImage
  author: Person
  /** Social handle, without the @. */
  handle: string
  caption: string
  /** How long ago it was posted, as the feed would show it. */
  posted: string
  products: Product[]
}

type PostSeed = {
  image: StoreImage | undefined
  /** Index into `people`. */
  person: number
  handle: string
  caption: string
  posted: string
  /** Product handles visible in the photograph. */
  tags: string[]
}

function definePosts(store: Store, seeds: PostSeed[]): Post[] {
  return seeds.flatMap((seed, index) => {
    const author = people[seed.person]
    const products = seed.tags.flatMap((handle) => {
      const product = store.products.find((item) => item.handle === handle)
      return product ? [product] : []
    })
    if (!seed.image || !author || products.length === 0) return []
    return [
      {
        id: `${store.id}-post-${index}`,
        image: seed.image,
        author,
        handle: seed.handle,
        caption: seed.caption,
        posted: seed.posted,
        products,
      },
    ]
  })
}

function productImage(store: Store, handle: string, index: number) {
  return store.products.find((product) => product.handle === handle)?.images[
    index
  ]
}

const beauty = stores.beauty
const food = stores.food
const fashion = stores.fashion

/** Solenne: skin care seen in bathrooms and in hands. */
export const beautyPosts = definePosts(beauty, [
  {
    image: beauty.lifestyle[2],
    person: 0,
    handle: "amarajay",
    caption: "Last thing before bed, every night since March.",
    posted: "2d",
    tags: ["rich-night-cream"],
  },
  {
    image: beauty.lifestyle[3],
    person: 2,
    handle: "lena.morgenrot",
    caption: "Three drops, warmed in the palm first. Then press, don't rub.",
    posted: "4d",
    tags: ["golden-hour-face-oil"],
  },
  {
    image: productImage(beauty, "tinted-lip-balm", 1),
    person: 10,
    handle: "rosa.dias",
    caption: "Rose Clay lives in my coat pocket now.",
    posted: "5d",
    tags: ["tinted-lip-balm"],
  },
  {
    image: beauty.lifestyle[5],
    person: 1,
    handle: "hannahkeeps",
    caption: "Sunday shelf, lavender from the garden.",
    posted: "1w",
    tags: ["golden-hour-face-oil"],
  },
  {
    image: beauty.lifestyle[0],
    person: 9,
    handle: "margaret.lindsay",
    caption: "Rich is the right word. A little goes a long way in winter.",
    posted: "1w",
    tags: ["rich-night-cream"],
  },
  {
    image: productImage(beauty, "cedar-hand-wash", 1),
    person: 3,
    handle: "daniel.adeyemi",
    caption: "The cedar one, by the sink, where guests can find it.",
    posted: "2w",
    tags: ["cedar-hand-wash"],
  },
  {
    image: beauty.lifestyle[1],
    person: 11,
    handle: "gwen.by.the.sea",
    caption: "Serum, then oil. The order took me a month to learn.",
    posted: "2w",
    tags: ["night-renewal-serum", "golden-hour-face-oil"],
  },
  {
    image: productImage(beauty, "bergamot-candle", 2),
    person: 8,
    handle: "mateo.vargas",
    caption: "Bergamot on, phone off.",
    posted: "3w",
    tags: ["bergamot-candle"],
  },
])

/** Ochre & Oat: coffee being made, poured and drunk. */
export const foodPosts = definePosts(food, [
  {
    image: food.lifestyle[0],
    person: 6,
    handle: "samireads",
    caption: "Huila on the clay cup. Grapefruit, then something like tea.",
    posted: "1d",
    tags: ["huila-pink-bourbon"],
  },
  {
    image: productImage(food, "ceramic-cone-dripper", 1),
    person: 7,
    handle: "kwame.b",
    caption: "Slow pour, 40 second bloom. The cone does the rest.",
    posted: "3d",
    tags: ["ceramic-cone-dripper"],
  },
  {
    image: food.lifestyle[1],
    person: 4,
    handle: "rafa.tovar",
    caption: "Hearth through the steel jug for the regulars.",
    posted: "4d",
    tags: ["hearth-espresso-blend"],
  },
  {
    image: productImage(food, "speckled-stoneware-mug", 0),
    person: 9,
    handle: "margaret.lindsay",
    caption: "The Ash mug. It holds heat better than it has any right to.",
    posted: "6d",
    tags: ["speckled-stoneware-mug"],
  },
  {
    image: productImage(food, "raw-wildflower-honey", 2),
    person: 5,
    handle: "goran.pop",
    caption: "Wildflower honey on everything this week.",
    posted: "1w",
    tags: ["raw-wildflower-honey"],
  },
  {
    image: productImage(food, "uji-ceremonial-matcha", 2),
    person: 1,
    handle: "hannahkeeps",
    caption: "Afternoon matcha, whisked until it foams.",
    posted: "2w",
    tags: ["uji-ceremonial-matcha"],
  },
])

/** Linnet & Oake: clothes being worn. */
export const fashionPosts = definePosts(fashion, [
  {
    image: fashion.lifestyle[0],
    person: 0,
    handle: "amarajay",
    caption:
      "Wearing the Vela every day this month. The sunglasses stay on indoors, sorry.",
    posted: "2d",
    tags: ["vela-top-handle-bag", "lido-acetate-sunglasses"],
  },
  {
    image: fashion.lifestyle[1],
    person: 2,
    handle: "lena.morgenrot",
    caption: "First cold morning. The ivory knit came out of storage.",
    posted: "3d",
    tags: ["lumen-mohair-crewneck"],
  },
  {
    image: productImage(fashion, "sora-linen-smock-dress", 1),
    person: 10,
    handle: "rosa.dias",
    caption: "Sora, a straw hat and the steps down to the river.",
    posted: "5d",
    tags: ["sora-linen-smock-dress"],
  },
  {
    image: productImage(fashion, "lido-acetate-sunglasses", 1),
    person: 3,
    handle: "daniel.adeyemi",
    caption: "Honey acetate. Warmer than black, still serious.",
    posted: "1w",
    tags: ["lido-acetate-sunglasses"],
  },
  {
    image: productImage(fashion, "corso-knitted-polo", 1),
    person: 8,
    handle: "mateo.vargas",
    caption: "The polo that made me give up on T-shirts.",
    posted: "1w",
    tags: ["corso-knitted-polo"],
  },
  {
    image: productImage(fashion, "hale-belted-wrap-coat", 2),
    person: 1,
    handle: "hannahkeeps",
    caption: "Snow on the hills and the Hale over everything I own.",
    posted: "2w",
    tags: ["hale-belted-wrap-coat"],
  },
])
