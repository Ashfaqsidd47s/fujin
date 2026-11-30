import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"

import type { SearchIndex } from "./search-index"

/*
 * What each store's search knows beyond its products and collections: the
 * content pages and journal articles a real store would index, the phrases
 * offered as completions, and the searches to suggest when nothing matches.
 */

export const techIndex: SearchIndex = {
  store: stores.tech,
  content: [
    {
      id: "tech-warranty",
      kind: "page",
      title: "Warranty and repairs",
      excerpt: "Two years on every product, and repairs after that.",
      keywords: "guarantee broken fix battery replacement",
    },
    {
      id: "tech-shipping",
      kind: "page",
      title: "Shipping and returns",
      excerpt: "Free delivery over $100 and 30 days to change your mind.",
      keywords: "delivery refund exchange",
    },
    {
      id: "tech-pairing",
      kind: "page",
      title: "Pairing your headphones",
      excerpt: "Bluetooth multipoint, step by step, for H1 and E1.",
      keywords: "bluetooth connect setup earbuds wireless",
    },
    {
      id: "tech-keyboard-guide",
      kind: "page",
      title: "Choosing a keyboard switch",
      excerpt: "Linear, tactile or silent: what each feels like.",
      keywords: "mechanical k65 switches",
    },
  ],
  phrases: [
    "wireless headphones",
    "studio headphones",
    "noise cancelling headphones",
    "wireless earbuds",
    "mechanical keyboard",
    "desk lamp",
    "desk mat",
    "power bank",
    "ergonomic mouse",
    "room speaker",
    "field watch",
  ],
  fallback: ["Headphones", "Keyboard", "Desk lamp", "Power bank"],
}

/*
 * The category scope beside the dropdown's field. Each scope is one of the
 * store's collections; the watch belongs to none of them, so it is only
 * found under "All".
 */
export const techScopes: { id: string; label: string; ids: string[] }[] = [
  {
    id: "headphones",
    label: "Headphones",
    ids: ["tech-h1-headphones", "tech-s2-studio"],
  },
  {
    id: "earbuds-and-speakers",
    label: "Earbuds & Speakers",
    ids: ["tech-e1-earbuds", "tech-orb-speaker"],
  },
  {
    id: "keyboards",
    label: "Keyboards & Input",
    ids: ["tech-k65-keyboard", "tech-m1-mouse", "tech-felt-desk-mat"],
  },
  { id: "lighting", label: "Lighting", ids: ["tech-arm-lamp"] },
  { id: "power", label: "Power & Charging", ids: ["tech-cell-power-bank"] },
]

export const homeIndex: SearchIndex = {
  store: stores.home,
  content: [
    {
      id: "home-delivery",
      kind: "page",
      title: "Delivery and assembly",
      excerpt: "Two-person delivery to the room of your choice.",
      keywords: "shipping white glove furniture sofa",
    },
    {
      id: "home-care",
      kind: "page",
      title: "Caring for oak and elm",
      excerpt: "Oiling, cleaning and the marks worth keeping.",
      keywords: "wood table furniture",
    },
    {
      id: "home-showrooms",
      kind: "page",
      title: "Visit a showroom",
      excerpt: "Sit on everything in Hudson and Portland.",
      keywords: "store sofa chair try",
    },
    {
      id: "home-samples",
      kind: "page",
      title: "Order fabric samples",
      excerpt: "Five swatches of bouclé, linen or wool, free.",
      keywords: "boucle linen swatch sofa chair",
    },
  ],
  phrases: [
    "boucle chair",
    "lounge chair",
    "three seat sofa",
    "linen sofa",
    "oak mirror",
    "elm coffee table",
    "table lamp",
    "jute rug",
    "stoneware plates",
    "merino throw",
    "ceramic vases",
    "oak planter",
  ],
  fallback: ["Sofa", "Lamp", "Rug", "Stoneware"],
}

export const homeTrending = ["Bouclé chair", "Jute rug", "Table lamp", "Sofa"]

export const fashionIndex: SearchIndex = {
  store: stores.fashion,
  content: [
    {
      id: "fashion-size-guide",
      kind: "page",
      title: "Size guide",
      excerpt: "Measurements for every cut, in centimetres and inches.",
      keywords: "fit sizing measurements coat jean waist",
    },
    {
      id: "fashion-repairs",
      kind: "page",
      title: "Repairs and care",
      excerpt: "Free repairs for life on coats and knitwear.",
      keywords: "mend wool cashmere wash",
    },
    {
      id: "fashion-returns",
      kind: "page",
      title: "Shipping and returns",
      excerpt: "Free returns within 30 days.",
      keywords: "delivery refund exchange",
    },
    {
      id: "fashion-stores",
      kind: "page",
      title: "Our stores",
      excerpt: "Marylebone, Copenhagen and Brooklyn.",
      keywords: "shop visit london",
    },
  ],
  phrases: [
    "wrap coat",
    "wool coat",
    "overcoat",
    "mohair jumper",
    "knitted polo",
    "linen shirt",
    "linen dress",
    "straight jean",
    "suede sneakers",
    "chelsea boots",
    "leather bag",
    "gold earrings",
    "sunglasses",
  ],
  fallback: ["Coat", "Linen", "Knitwear", "Boots"],
}

export const foodIndex: SearchIndex = {
  store: stores.food,
  content: [
    {
      id: "food-v60",
      kind: "article",
      title: "A slower pour-over",
      excerpt:
        "Our everyday recipe for the cone dripper: 15 g, 250 g, three pours.",
      keywords: "v60 pour over filter brew guide coffee dripper recipe",
      meta: "6 min read",
    },
    {
      id: "food-espresso-ratios",
      kind: "article",
      title: "Espresso ratios, explained",
      excerpt: "Why we start at 1:2, and when to pull it longer.",
      keywords: "espresso shot grind dose coffee brew guide",
      meta: "8 min read",
    },
    {
      id: "food-matcha",
      kind: "article",
      title: "Whisking ceremonial matcha",
      excerpt: "Water at 75°C, a sieve and a quick W with the whisk.",
      keywords: "matcha tea uji green whisk brew guide",
      meta: "4 min read",
    },
    {
      id: "food-storing",
      kind: "article",
      title: "How to store coffee beans",
      excerpt: "Airtight, dark and cool. Never the fridge.",
      keywords: "coffee beans fresh storage roast",
      meta: "3 min read",
    },
    {
      id: "food-huila",
      kind: "article",
      title: "Visiting Huila at harvest",
      excerpt: "A week with the growers behind our Pink Bourbon.",
      keywords: "colombia coffee origin farm pink bourbon",
      meta: "11 min read",
    },
    {
      id: "food-honey",
      kind: "article",
      title: "Raw honey, and why it sets",
      excerpt: "Crystals are a good sign. Here is how to loosen them.",
      keywords: "honey raw wildflower pantry",
      meta: "5 min read",
    },
    {
      id: "food-subscriptions",
      kind: "page",
      title: "Coffee subscriptions",
      excerpt: "Fresh beans every two or four weeks. Skip or pause any time.",
      keywords: "subscribe coffee delivery beans",
    },
  ],
  phrases: [
    "espresso",
    "espresso blend",
    "pour over",
    "filter coffee",
    "single origin coffee",
    "ceremonial matcha",
    "black tea",
    "dark chocolate",
    "milk chocolate",
    "olive oil",
    "raw honey",
    "granola",
    "stoneware mug",
    "cone dripper",
  ],
  fallback: ["Espresso", "Matcha", "Chocolate", "Honey"],
}

/** Suggestion chips shown before typing in the tabbed variant. */
export const foodPopular = ["espresso", "pour over", "matcha", "chocolate"]

export function productsByIds(products: Product[], ids: string[]) {
  return ids.flatMap((id) => {
    const product = products.find((candidate) => candidate.id === id)
    return product ? [product] : []
  })
}
