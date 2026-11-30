import { getReviews, people, stores } from "@/ecommerce/data"
import type { Person, Product, StoreId } from "@/ecommerce/data/types"

/*
 * Testimonials are chosen by the brand, so each variant picks the voices it
 * needs: some lifted from the store's reviews, some written for this
 * gallery in the same voice. People come from the shared portrait set.
 */

export type Testimonial = {
  id: string
  quote: string
  person: Person
  rating: number
  /** The product the quote is about, where the variant names it. */
  product?: Product
}

/** "Verified buyer · Lisbon" -> "Lisbon". */
export function cityOf(person: Person) {
  const parts = person.detail.split(" · ")
  return parts[parts.length - 1] ?? ""
}

function person(name: string) {
  return people.find((candidate) => candidate.name === name)
}

function fromReview(id: string, store: StoreId, quote?: string) {
  const review = getReviews(store).find((candidate) => candidate.id === id)
  if (!review) return []
  return [
    {
      id,
      quote: quote ?? review.body,
      person: review.author,
      rating: review.rating,
    },
  ]
}

function written(
  id: string,
  name: string,
  quote: string,
  rating = 5
): Testimonial[] {
  const author = person(name)
  return author ? [{ id, quote, person: author, rating }] : []
}

function product(store: StoreId, id: string) {
  return stores[store].products.find((candidate) => candidate.id === id)
}

/* Solenne: long-form quotes for the one-at-a-time slider. */
export const beautyQuotes: Testimonial[] = [
  ...fromReview("beauty-1", "beauty"),
  ...written(
    "beauty-t1",
    "Rosa D.",
    "The Evening Ritual Set has become the quiet ten minutes I look forward to. Everything in it gets used, and the glass is lovely enough to keep afterwards."
  ),
  ...fromReview("beauty-2", "beauty"),
  ...written(
    "beauty-t2",
    "Margaret L.",
    "I bought the bergamot candle as a gift and kept it. It burns cleanly for hours and fills the room without ever turning sweet."
  ),
  ...fromReview("beauty-4", "beauty"),
]

/* Linnet & Oake: brand-level quotes beside the customer's portrait. */
export const fashionQuotes: Testimonial[] = [
  ...fromReview(
    "fashion-1",
    "fashion",
    "Heavier than I expected in the best way. The cuffs have kept their shape after a dozen washes."
  ),
  ...written(
    "fashion-t1",
    "Gwen E.",
    "Six years of buying from them and nothing has gone to charity yet. It all just softens and gets better."
  ),
  ...fromReview(
    "fashion-3",
    "fashion",
    "Bought last autumn and it has worn in rather than worn out. I have since bought a second colour."
  ),
  ...written(
    "fashion-t2",
    "Kwame B.",
    "They took up the sleeves of my overcoat at no charge. It fits as if it were made for me."
  ),
  ...fromReview(
    "fashion-5",
    "fashion",
    "Packed it for a month away and wore it daily. It does not crease in a bag and dresses up or down without effort."
  ),
  ...written(
    "fashion-t3",
    "Margaret L.",
    "They repaired a moth hole in a jumper I bought four years ago and sent it back with a note on storing wool."
  ),
]

/* Ochre & Oat: short lines for the drifting wall. */
export const foodQuotes: Testimonial[] = [
  ...written(
    "food-w1",
    "Amara J.",
    "The best filter coffee I have made at home, and I have tried."
  ),
  ...written(
    "food-w2",
    "Hannah K.",
    "A roast date on every bag. I am not going back to supermarket beans."
  ),
  ...written(
    "food-w3",
    "Lena M.",
    "The matcha is vivid and never bitter. I only wish the tin were bigger.",
    4
  ),
  ...written(
    "food-w4",
    "Daniel A.",
    "The subscription arrives the day before I run out, every time."
  ),
  ...written(
    "food-w5",
    "Rafael T.",
    "Their brew guide fixed my sour pour-over in one morning."
  ),
  ...written(
    "food-w6",
    "Goran P.",
    "The wildflower honey has replaced sugar in our house entirely."
  ),
  ...written(
    "food-w7",
    "Sami R.",
    "Plastic-free packaging that still looks good on the shelf."
  ),
  ...written(
    "food-w8",
    "Kwame B.",
    "Decaf I would happily drink at nine in the morning."
  ),
  ...written(
    "food-w9",
    "Mateo V.",
    "The olive oil is peppery and green. We get through a bottle a month."
  ),
  ...written(
    "food-w10",
    "Margaret L.",
    "Ordered on Sunday, roasted on Tuesday, in my cup by Thursday."
  ),
  ...written(
    "food-w11",
    "Rosa D.",
    "The dark milk bar is dangerous. I now buy the box of six."
  ),
  ...written(
    "food-w12",
    "Gwen E.",
    "Quick, kind replies when I changed my grind halfway through a subscription.",
    4
  ),
]

/*
 * Halvard: pull quotes, each excerpted from a review of a named product.
 * The excerpt is the reviewer's own words, never a paraphrase.
 */
export const techQuotes: Testimonial[] = [
  ...fromReview(
    "tech-1",
    "tech",
    "Noise cancelling removes the train entirely, without the pressure feeling I get from other pairs."
  ).map((quote) => ({
    ...quote,
    product: product("tech", "tech-h1-headphones"),
  })),
  ...fromReview(
    "tech-3",
    "tech",
    "Solid aluminium, no flex, and the switches are quiet enough for a shared office."
  ).map((quote) => ({
    ...quote,
    product: product("tech", "tech-k65-keyboard"),
  })),
  ...written(
    "tech-t1",
    "Rosa D.",
    "It turned a cold desk into somewhere I want to sit. Nothing slides, and it still looks new after a year."
  ).map((quote) => ({
    ...quote,
    product: product("tech", "tech-felt-desk-mat"),
  })),
]
