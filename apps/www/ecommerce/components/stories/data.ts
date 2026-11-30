import { stores, videos } from "@/ecommerce/data"
import type {
  Product,
  Store,
  StoreImage,
  StoreVideo,
} from "@/ecommerce/data/types"

/*
 * The stories behind every variant. A story is a short sequence of slides;
 * a slide is a still photograph or one of the coffee clips, with an
 * optional caption and an optional product to link to. Captions are written
 * from each product's own description, so a story never claims more than
 * the product page does.
 */

export type StorySlide = {
  id: string
  caption?: string
  product?: Product
  /** `object-position` for the 9:16 crop, e.g. "50% 30%". */
  focus?: string
} & (
  { kind: "image"; image: StoreImage } | { kind: "video"; video: StoreVideo }
)

export type Story = {
  id: string
  title: string
  cover: StoreImage
  slides: StorySlide[]
}

type SlideSeed = {
  caption?: string
  /** Product handle to link the slide to. */
  product?: string
  focus?: string
} & ({ image: StoreImage | undefined } | { video: StoreVideo | undefined })

function defineStory(
  store: Store,
  id: string,
  title: string,
  seeds: SlideSeed[]
): Story[] {
  const slides = seeds.flatMap((seed, index): StorySlide[] => {
    const product = seed.product
      ? store.products.find((item) => item.handle === seed.product)
      : undefined
    const base = {
      id: `${id}-${index}`,
      caption: seed.caption,
      product,
      focus: seed.focus,
    }
    if ("video" in seed) {
      return seed.video ? [{ ...base, kind: "video", video: seed.video }] : []
    }
    return seed.image ? [{ ...base, kind: "image", image: seed.image }] : []
  })
  const first = slides[0]
  if (!first) return []
  const cover = first.kind === "image" ? first.image : first.video.poster
  return [{ id, title, cover, slides }]
}

function shot(store: Store, handle: string, index = 0) {
  return store.products.find((product) => product.handle === handle)?.images[
    index
  ]
}

const fashion = stores.fashion
const food = stores.food

/** Linnet & Oake's home-page stories, one per department. */
export const fashionStories: Story[] = [
  ...defineStory(fashion, "outerwear", "Outerwear", [
    {
      image: shot(fashion, "hale-belted-wrap-coat", 0),
      caption:
        "Double-faced wool and cashmere, unlined, so it is warm without the weight.",
      product: "hale-belted-wrap-coat",
      focus: "50% 30%",
    },
    {
      image: shot(fashion, "hale-belted-wrap-coat", 2),
      caption:
        "Worn open, the belt threads through inside loops and disappears.",
      product: "hale-belted-wrap-coat",
    },
    {
      image: shot(fashion, "arlo-single-breasted-overcoat", 0),
      caption:
        "Arlo: a straight melton overcoat that sits just below the knee.",
      product: "arlo-single-breasted-overcoat",
    },
  ]),
  ...defineStory(fashion, "knitwear", "Knitwear", [
    {
      image: shot(fashion, "lumen-mohair-crewneck", 0),
      caption:
        "Kid mohair spun around a silk core, so the halo stays and the shedding doesn't.",
      product: "lumen-mohair-crewneck",
    },
    {
      image: shot(fashion, "lumen-mohair-crewneck", 2),
      caption: "An open gauge: warm without bulk.",
      product: "lumen-mohair-crewneck",
    },
    {
      image: shot(fashion, "corso-knitted-polo", 0),
      caption:
        "Corso, knitted in a fine waffle stitch that breathes like a shirt.",
      product: "corso-knitted-polo",
      focus: "40% 50%",
    },
  ]),
  ...defineStory(fashion, "linen", "Linen", [
    {
      image: shot(fashion, "marin-linen-shirt", 0),
      caption: "Marin, garment-washed so it arrives soft and keeps softening.",
      product: "marin-linen-shirt",
    },
    {
      image: shot(fashion, "sora-linen-smock-dress", 1),
      caption:
        "Sora falls straight to the ankle, with pockets in the side seams.",
      product: "sora-linen-smock-dress",
    },
    {
      image: shot(fashion, "marin-linen-shirt", 2),
      caption: "Long enough to wear as a cover-up.",
      product: "marin-linen-shirt",
    },
  ]),
  ...defineStory(fashion, "atelier", "Atelier", [
    {
      image: fashion.lifestyle[6],
      caption: "Sora is made in our own atelier, in small runs.",
      product: "sora-linen-smock-dress",
    },
    {
      image: fashion.lifestyle[7],
      caption: "In the atelier: next season's patterns, on the cutting table.",
    },
  ]),
  ...defineStory(fashion, "shoes", "Shoes", [
    {
      image: shot(fashion, "holt-leather-chelsea-boot", 1),
      caption: "Holt: Goodyear-welted near Alicante, and made to be resoled.",
      product: "holt-leather-chelsea-boot",
    },
    {
      image: shot(fashion, "fen-suede-court-sneaker", 0),
      caption: "Fen, in Tuscan calf suede on a stitched cupsole.",
      product: "fen-suede-court-sneaker",
    },
  ]),
  ...defineStory(fashion, "bags", "Bags", [
    {
      image: shot(fashion, "vela-top-handle-bag", 0),
      caption: "Vela, in vegetable-tanned pebbled calf.",
      product: "vela-top-handle-bag",
    },
    {
      image: shot(fashion, "vela-top-handle-bag", 2),
      caption: "Solid brass, and a red suede lining under the zip.",
      product: "vela-top-handle-bag",
    },
  ]),
  ...defineStory(fashion, "jewellery", "Jewellery", [
    {
      image: shot(fashion, "tessa-vermeil-set", 0),
      caption: "Tessa: chains, huggies and rings, in gold vermeil or silver.",
      product: "tessa-vermeil-set",
    },
    {
      image: shot(fashion, "tessa-vermeil-set", 2),
      product: "tessa-vermeil-set",
    },
  ]),
]

/** Ochre & Oat: brewing guides and roastery stories, with the coffee clips. */
export const foodStories: Story[] = [
  ...defineStory(food, "pour-over", "Pour-over", [
    {
      video: videos[0],
      caption: "Bloom first: a little water, then wait forty seconds.",
      product: "ceramic-cone-dripper",
    },
    {
      image: shot(food, "ceramic-cone-dripper", 1),
      caption: "Then pour slowly, in circles, keeping the bed level.",
      product: "ceramic-cone-dripper",
    },
    {
      image: shot(food, "ceramic-cone-dripper", 2),
      caption: "On a scale, so the next cup tastes like this one.",
      product: "ceramic-cone-dripper",
    },
  ]),
  ...defineStory(food, "roast-day", "Roast day", [
    {
      video: videos[1],
      caption: "We roast to order every Tuesday and Friday.",
      product: "huila-pink-bourbon",
    },
    {
      video: videos[2],
      caption: "Hearth is roasted medium, to hold up in milk.",
      product: "hearth-espresso-blend",
    },
    {
      image: shot(food, "huila-pink-bourbon", 2),
      caption: "Huila stays light, to keep the grapefruit.",
      product: "huila-pink-bourbon",
    },
  ]),
  ...defineStory(food, "origin", "Origin", [
    {
      image: food.lifestyle[2],
      caption: "Pink Bourbon from the Ortega family in San Agustín, Huila.",
      product: "huila-pink-bourbon",
    },
    {
      image: food.lifestyle[3],
      caption: "Grown at 1,750 metres and picked ripe.",
      product: "huila-pink-bourbon",
    },
    {
      image: shot(food, "huila-pink-bourbon", 0),
      caption: "Washed after a 36-hour dry ferment, roasted light.",
      product: "huila-pink-bourbon",
    },
  ]),
  ...defineStory(food, "matcha", "Matcha", [
    {
      image: shot(food, "uji-ceremonial-matcha", 1),
      caption: "Shade-grown, first flush, stone-milled in Uji.",
      product: "uji-ceremonial-matcha",
    },
    {
      image: shot(food, "uji-ceremonial-matcha", 2),
      caption: "Whisk it to a dense, glossy foam.",
      product: "uji-ceremonial-matcha",
    },
  ]),
  ...defineStory(food, "pantry", "Pantry", [
    {
      image: shot(food, "raw-wildflower-honey", 0),
      product: "raw-wildflower-honey",
    },
    {
      image: shot(food, "toasted-buckwheat-granola", 2),
      product: "toasted-buckwheat-granola",
    },
    {
      image: shot(food, "early-harvest-olive-oil", 0),
      product: "early-harvest-olive-oil",
    },
  ]),
]

/** The product page's highlights: one story per question a shopper asks. */
export const hale = fashion.products.find(
  (product) => product.handle === "hale-belted-wrap-coat"
)

export const haleHighlights: Story[] = [
  ...defineStory(fashion, "fit", "Fit", [
    {
      image: shot(fashion, "hale-belted-wrap-coat", 2),
      caption: "Falls to mid-calf on a 5'8\" frame.",
      product: "hale-belted-wrap-coat",
    },
    {
      image: shot(fashion, "hale-belted-wrap-coat", 0),
      caption: "The shoulder is dropped a little, to sit over knitwear.",
      product: "hale-belted-wrap-coat",
      focus: "50% 30%",
    },
  ]),
  ...defineStory(fashion, "fabric", "Fabric", [
    {
      image: shot(fashion, "hale-belted-wrap-coat", 1),
      caption: "80% virgin wool and 20% cashmere, woven in Biella.",
      product: "hale-belted-wrap-coat",
    },
    {
      image: shot(fashion, "hale-belted-wrap-coat", 1),
      caption:
        "Double-faced, so there is no lining, and every edge is finished by hand.",
      product: "hale-belted-wrap-coat",
      focus: "30% 60%",
    },
  ]),
  ...defineStory(fashion, "styling", "Styling", [
    {
      image: shot(fashion, "hale-belted-wrap-coat", 0),
      caption: "Over a roll-neck, belted.",
      product: "hale-belted-wrap-coat",
      focus: "50% 30%",
    },
    {
      image: shot(fashion, "lumen-mohair-crewneck", 1),
      caption: "Or open, over the Lumen mohair crewneck.",
      product: "lumen-mohair-crewneck",
    },
    {
      image: shot(fashion, "holt-leather-chelsea-boot", 1),
      caption: "With Holt Chelsea boots in chestnut.",
      product: "holt-leather-chelsea-boot",
    },
  ]),
  ...defineStory(fashion, "details", "Details", [
    {
      image: shot(fashion, "hale-belted-wrap-coat", 1),
      caption: "A detachable tie belt and deep welt pockets.",
      product: "hale-belted-wrap-coat",
      focus: "60% 70%",
    },
  ]),
]
