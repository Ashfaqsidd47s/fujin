import { stores } from "@/ecommerce/data"
import type { StoreImage } from "@/ecommerce/data/types"

/*
 * Journal articles for the blog-card variants. The demo catalogue has no
 * blog, so the stories live here, written in each brand's voice and
 * illustrated with the stores' own lifestyle and hero photography.
 */

export type Article = {
  id: string
  title: string
  excerpt: string
  category: string
  /** ISO date, formatted for display by `formatDate`. */
  date: string
  minutes: number
  author: string
  image: StoreImage
  /** Product handles the story mentions, for cards placed under a product. */
  mentions?: string[]
}

function pick(images: StoreImage[], index: number): StoreImage {
  const image = images[index]
  if (!image) throw new Error(`Missing demo image ${index}`)
  return image
}

const fashion = stores.fashion
const food = stores.food
const beauty = stores.beauty

/** Linnet & Oake: the journal on the home page. */
export const fashionArticles: Article[] = [
  {
    id: "next-ten-winters",
    title: "A coat for the next ten winters",
    excerpt:
      "How the Hale wrap coat is woven, felted and finished at a family mill outside Biella, and why we only ever make it in three colours.",
    category: "Craft",
    date: "2026-11-19",
    minutes: 8,
    author: "Isla Moreton",
    image: pick(fashion.heroes, 2),
  },
  {
    id: "inside-the-atelier",
    title: "A day with our pattern cutter",
    excerpt:
      "Forty years at the cutting table, and the three changes Margit made to the Arlo overcoat before we put it into production.",
    category: "People",
    date: "2026-11-06",
    minutes: 6,
    author: "Isla Moreton",
    image: pick(fashion.lifestyle, 7),
  },
  {
    id: "wash-wool",
    title: "How to wash wool without shrinking it",
    excerpt:
      "Cold water, a flat towel and patience. The short guide we send with every knit, with the mistakes we have made ourselves.",
    category: "Care",
    date: "2026-10-28",
    minutes: 5,
    author: "Joss Achebe",
    image: pick(fashion.lifestyle, 1),
  },
  {
    id: "linen-into-autumn",
    title: "Taking a linen shirt into autumn",
    excerpt:
      "Five ways to wear the Marin shirt once the weather turns: under knits, over a roll-neck, and open over a T-shirt on mild days.",
    category: "Styling",
    date: "2026-10-14",
    minutes: 4,
    author: "Joss Achebe",
    image: pick(fashion.lifestyle, 3),
  },
]

/** Ochre & Oat: the journal page, three categories. */
export const foodArticles: Article[] = [
  {
    id: "ceramic-cone",
    title: "A better cup from the ceramic cone",
    excerpt:
      "Grind size, a 1:16 ratio and a slow, central pour. Our recipe for the Dripper 02, and how to adjust it when the cup tastes sour or flat.",
    category: "Brewing",
    date: "2026-11-24",
    minutes: 6,
    author: "Tomás Reyes",
    image: pick(food.lifestyle, 0),
  },
  {
    id: "harvest-in-huila",
    title: "A week of harvest in Huila",
    excerpt:
      "We spent the main harvest with the Ortiz family, whose Pink Bourbon is picked cherry by cherry, only when it is fully ripe.",
    category: "Origins",
    date: "2026-11-12",
    minutes: 9,
    author: "Maya Lindgren",
    image: pick(food.lifestyle, 2),
  },
  {
    id: "rest-espresso",
    title: "Why we rest espresso for ten days",
    excerpt:
      "Freshly roasted coffee is full of gas that pushes water away from the grounds. Here is what resting does, and how to tell when a bag is ready.",
    category: "Brewing",
    date: "2026-11-03",
    minutes: 4,
    author: "Tomás Reyes",
    image: pick(food.lifestyle, 1),
  },
  {
    id: "washed-natural",
    title: "Washed or natural: what changes in the cup",
    excerpt:
      "The same cherry, processed two ways, can taste like black tea or like strawberries. A short guide to what happens after picking.",
    category: "Origins",
    date: "2026-10-22",
    minutes: 7,
    author: "Maya Lindgren",
    image: pick(food.lifestyle, 3),
  },
  {
    id: "cupping-at-home",
    title: "Taste three coffees side by side",
    excerpt:
      "Cupping is how we choose every coffee we buy. You need three bowls, a spoon and twelve minutes; we explain the rest.",
    category: "Brewing",
    date: "2026-10-09",
    minutes: 5,
    author: "Tomás Reyes",
    image: pick(food.lifestyle, 4),
  },
  {
    id: "winter-reading",
    title: "What we are reading this winter",
    excerpt:
      "Five books the roastery team has passed around this year, from a history of the coffeehouse to a very good novel about bees.",
    category: "Notes",
    date: "2026-09-30",
    minutes: 3,
    author: "The Ochre & Oat team",
    image: pick(food.heroes, 0),
  },
]

/** Solenne: stories linked to products, for a rail under a product. */
export const beautyArticles: Article[] = [
  {
    id: "layer-oil",
    title: "How to layer a face oil over serum",
    excerpt:
      "Two minutes between steps and three drops pressed in, not rubbed.",
    category: "Routine",
    date: "2026-11-21",
    minutes: 4,
    author: "Noor Haddad",
    image: pick(beauty.lifestyle, 3),
    mentions: ["golden-hour-face-oil", "night-renewal-serum"],
  },
  {
    id: "sea-buckthorn",
    title: "Sea buckthorn, the orange in your bottle",
    excerpt:
      "Where the colour of Golden Hour comes from, and why we never add any.",
    category: "Ingredients",
    date: "2026-11-10",
    minutes: 5,
    author: "Noor Haddad",
    image: pick(beauty.lifestyle, 1),
    mentions: ["golden-hour-face-oil"],
  },
  {
    id: "evening-ritual",
    title: "The evening ritual, step by step",
    excerpt:
      "Mist, serum, oil and cream, in the order that lets each one work.",
    category: "Routine",
    date: "2026-10-30",
    minutes: 6,
    author: "Clara Benn",
    image: pick(beauty.heroes, 3),
    mentions: ["golden-hour-face-oil", "neroli-toning-mist"],
  },
  {
    id: "oil-for-oily-skin",
    title: "Can oily skin use a face oil?",
    excerpt: "What the research says about squalane, and how to start slowly.",
    category: "Skin questions",
    date: "2026-10-16",
    minutes: 7,
    author: "Noor Haddad",
    image: pick(beauty.lifestyle, 2),
    mentions: ["golden-hour-face-oil"],
  },
  {
    id: "amber-glass",
    title: "Why everything we make is in amber glass",
    excerpt:
      "Light ruins cold-pressed oils. Amber glass is the oldest fix there is.",
    category: "Notes",
    date: "2026-10-02",
    minutes: 3,
    author: "Clara Benn",
    image: pick(beauty.lifestyle, 5),
  },
]

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

/** "2026-11-19" -> "19 Nov 2026". Fixed locale and zone, so SSR matches. */
export function formatDate(iso: string) {
  return dateFormat.format(new Date(`${iso}T00:00:00Z`))
}
