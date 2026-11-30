import { getReviews, people, type Review } from "@/ecommerce/data"
import type { ReviewSeed } from "@/ecommerce/data/reviews"
import type { Person } from "@/ecommerce/data/types"

/*
 * Extra review copy for the reviews previews. The shared data has four or
 * five reviews per store, which is too few to show pagination, a full rail
 * or a photo wall. These are written in the same voice and attached to
 * portrait subjects the store's own reviews do not already use.
 */

function withAuthors(seeds: ReviewSeed[], authorIndexes: number[]): Review[] {
  return seeds.flatMap((seed, position) => {
    const author: Person | undefined = people[authorIndexes[position] ?? 0]
    return author ? [{ ...seed, author }] : []
  })
}

/* Lumen Mohair Crewneck, Linnet & Oake. */
const fashionExtra: ReviewSeed[] = [
  {
    id: "fashion-6",
    store: "fashion",
    rating: 5,
    title: "Soft enough to wear against skin",
    body: "I usually cannot wear mohair without a layer underneath, but the silk core makes this one soft rather than scratchy. It has not shed on my coat lining either.",
    date: "2026-07-21",
    purchased: "Size S",
    verified: true,
    helpful: 19,
    tag: "True to size",
  },
  {
    id: "fashion-7",
    store: "fashion",
    rating: 5,
    title: "Worth the price once you see the knit up close",
    body: "The open stitch is even all the way round and the shoulders are properly fashioned, not cut and sewn. Hand washing took ten minutes and it dried flat overnight.",
    date: "2026-07-09",
    purchased: "Size M",
    verified: true,
    helpful: 12,
    tag: "True to size",
  },
  {
    id: "fashion-8",
    store: "fashion",
    rating: 4,
    title: "Lovely, slightly boxier than pictured",
    body: "The body is fuller than on the model, so it sits relaxed rather than fitted. I like it over a slip dress; if you want it closer to the body, take a size down.",
    date: "2026-06-28",
    purchased: "Size M",
    verified: true,
    helpful: 16,
    tag: "Runs large",
  },
  {
    id: "fashion-9",
    store: "fashion",
    rating: 2,
    title: "Pilled at the elbows within a month",
    body: "The colour and drape are beautiful, but I wear it at a desk and both elbows have started to pill. Customer care sent a repair kit the same day, which I appreciated.",
    date: "2026-06-14",
    purchased: "Size L",
    verified: true,
    helpful: 22,
    tag: "True to size",
  },
  {
    id: "fashion-10",
    store: "fashion",
    rating: 5,
    title: "The oat colour is perfect",
    body: "A warm, undyed-looking oat that goes with everything I own. It photographs paler than it is in person.",
    date: "2026-05-30",
    purchased: "Size S",
    verified: true,
    helpful: 8,
    tag: "True to size",
  },
  {
    id: "fashion-11",
    store: "fashion",
    rating: 4,
    title: "Warm without any weight",
    body: "I wore it through a cold week over a thin tee and was never too hot indoors. Four stars only because the cuffs stretch a little if you push them up.",
    date: "2026-05-12",
    purchased: "Size M",
    verified: true,
    helpful: 6,
    tag: "True to size",
  },
  {
    id: "fashion-12",
    store: "fashion",
    rating: 5,
    title: "Bought one for my mother, then one for me",
    body: "She has very sensitive skin and wears it daily. The parcel arrived in two days, wrapped in tissue with a handwritten card.",
    date: "2026-04-26",
    purchased: "Size XS",
    verified: false,
    helpful: 4,
    tag: "Runs small",
  },
]

/* H1 Wireless Headphones, Halvard. */
const techExtra: ReviewSeed[] = [
  {
    id: "tech-5",
    store: "tech",
    rating: 5,
    title: "Comfortable through a ten-hour flight",
    body: "The clamp is firm enough to stay put but never pressed on my glasses. I slept for four hours with them on and woke with no sore spots.",
    date: "2026-10-22",
    purchased: "Silver",
    verified: true,
    helpful: 38,
  },
  {
    id: "tech-6",
    store: "tech",
    rating: 5,
    title: "Transparency mode sounds natural",
    body: "Most pairs make the outside world sound tinny. With these I can hold a conversation at the counter without taking them off, and switching back is one press.",
    date: "2026-10-04",
    purchased: "Graphite",
    verified: true,
    helpful: 21,
  },
  {
    id: "tech-7",
    store: "tech",
    rating: 4,
    title: "Excellent, but the case is bulky",
    body: "Sound and battery are as good as everyone says. The hard case protects them well but takes up half my work bag, so I have started carrying them in the pouch instead.",
    date: "2026-09-17",
    purchased: "Graphite",
    verified: true,
    helpful: 17,
  },
  {
    id: "tech-8",
    store: "tech",
    rating: 5,
    title: "Replaced pads arrived in two days",
    body: "After three years the original ear pads were tired. The replacements clicked on in a minute and the headphones feel new again. Good to see a pair built to be kept.",
    date: "2026-08-29",
    purchased: "Silver",
    verified: true,
    helpful: 26,
  },
  {
    id: "tech-9",
    store: "tech",
    rating: 3,
    title: "Great at home, warm on the commute",
    body: "Isolation and sound are superb. On a crowded summer train the protein leather gets warm after half an hour, so I switch to earbuds in July and August.",
    date: "2026-08-03",
    purchased: "Graphite",
    verified: true,
    helpful: 9,
  },
]

/* Across the Hollin & Ash range, for the store-wide photo wall. */
const homeExtra: ReviewSeed[] = [
  {
    id: "home-5",
    store: "home",
    rating: 5,
    title: "Lives on the sofa now",
    body: "Heavier and softer than I expected from merino. The olive is deep and muted, closer to moss than khaki, and it has not pilled after a winter of daily use.",
    date: "2026-08-04",
    purchased: "Olive",
    verified: true,
    helpful: 24,
  },
  {
    id: "home-6",
    store: "home",
    rating: 5,
    title: "They look handmade because they are",
    body: "Each one is slightly different, which is exactly what I wanted. They sit on an open shelf with dried grasses and everyone who visits picks one up.",
    date: "2026-07-19",
    purchased: "Raw Clay",
    verified: true,
    helpful: 15,
  },
  {
    id: "home-7",
    store: "home",
    rating: 4,
    title: "Grounds the room, sheds at first",
    body: "It took two weeks of vacuuming before the loose fibres stopped. Since then it has been easy to live with, and it looks far more expensive than it was.",
    date: "2026-07-02",
    purchased: "Ø 200 cm",
    verified: true,
    helpful: 19,
  },
  {
    id: "home-8",
    store: "home",
    rating: 5,
    title: "We use them every day",
    body: "Heavy in the hand, fine in the dishwasher and not a single chip after six months with children. The speckle is subtler than the photographs.",
    date: "2026-06-11",
    purchased: "Set of four",
    verified: true,
    helpful: 12,
  },
]

/*
 * People the store's own reviews have not used, so one person never reviews
 * the same product twice (see the pairing in `data/index.ts`).
 */
export const fashionReviews: Review[] = [
  ...getReviews("fashion"),
  ...withAuthors(fashionExtra, [5, 6, 7, 8, 9, 10, 11]),
]

/* The data's two headphone reviews; the other two are for other products. */
export const headphoneReviews: Review[] = [
  ...getReviews("tech")
    .filter((review) => ["tech-1", "tech-2"].includes(review.id))
    // tech-2 was written as "Sand", which the H1 is not sold in; show one of
    // its real colourways so the card matches the product page.
    .map((review) =>
      review.purchased === "Sand" ? { ...review, purchased: "Silver" } : review
    ),
  ...withAuthors(techExtra, [9, 10, 11, 0, 1]),
]

export const homeReviews: Review[] = [
  ...getReviews("home"),
  ...withAuthors(homeExtra, [1, 2, 3, 4]),
]
