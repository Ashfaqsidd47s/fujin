"use client"

import * as React from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"

import { stores, type StoreImage as StoreImageData } from "@/ecommerce/data"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { DemoPage, StoryLink } from "./demo-page"

const store = stores.food
const coffee = store.products.find(
  (product) => product.handle === "huila-pink-bourbon"
)!

const cards: {
  fact: string
  title: string
  body: string
  image: StoreImageData
}[] = [
  {
    fact: "1,750 m · San Agustín, Huila",
    title: "Picked only when it is ripe",
    body: "The Ortega family go over each tree four or five times a season, taking only the cherries that have turned deep red. It is slower, and it is where the sweetness comes from.",
    image: store.lifestyle[2]!,
  },
  {
    fact: "Washed process",
    title: "Rested for thirty-six hours",
    body: "The cherries are pulped the same afternoon and left to ferment for a day and a half before washing, which is what gives this lot its pink grapefruit brightness.",
    image: store.lifestyle[3]!,
  },
  {
    fact: "Every Tuesday and Friday",
    title: "Roasted once you order",
    body: "We roast light and in small batches, and only once the orders are in, so the date printed on your bag is never more than a few days old.",
    image: store.heroes[3]!,
  },
  {
    fact: "4 to 20 days after roasting",
    title: "Best after a short rest",
    body: "Give the beans four days to settle, then brew them as a filter. A guide for the Cone Dripper 02 is printed inside every bag.",
    image: store.lifestyle[0]!,
  },
]

// How much smaller each covered card gets for every card stacked above it.
const SHRINK_PER_CARD = 0.04

function StackCard({
  card,
  index,
  progress,
}: {
  card: (typeof cards)[number]
  index: number
  progress: MotionValue<number>
}) {
  const reducedMotion = useReducedMotion()
  const covered = cards.length - 1 - index
  // A card starts to recede once the stack has scrolled to it, and ends a
  // little smaller for every card that lands on top of it.
  const scale = useTransform(
    progress,
    [index / cards.length, 1],
    [1, 1 - covered * SHRINK_PER_CARD]
  )
  const still = useMotionValue(1)

  return (
    <li
      data-slot="sticky-scroll-card"
      // Each card pins a step lower than the last, leaving the edge of
      // every earlier card showing above it, like a stack of prints.
      style={{
        top: `calc(var(--stack-top) + ${index} * var(--stack-step))`,
      }}
      className="motion-safe:sticky"
    >
      <motion.article
        style={{ scale: reducedMotion ? still : scale }}
        aria-labelledby={`sticky-scroll-card-${index}`}
        className="grid origin-top overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm md:h-[min(30rem,70svh)] md:grid-cols-2"
      >
        <div className="flex flex-col p-6 md:order-first md:p-10 lg:p-12">
          <p className="flex items-baseline justify-between gap-4 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <span>{card.fact}</span>
            <span className="font-serif text-2xl tracking-normal text-foreground normal-case tabular-nums md:text-3xl">
              0{index + 1}
            </span>
          </p>
          <h3
            id={`sticky-scroll-card-${index}`}
            className="mt-5 font-serif text-2xl leading-tight tracking-tight text-balance md:mt-auto md:text-4xl"
          >
            {card.title}
          </h3>
          <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground md:mt-4">
            {card.body}
          </p>
        </div>
        <div className="order-first h-48 bg-muted sm:h-64 md:order-last md:h-auto">
          <StoreImage
            image={card.image}
            sizes="(min-width: 1152px) 560px, (min-width: 768px) 48vw, 100vw"
          />
        </div>
      </motion.article>
    </li>
  )
}

function StackedCardsStickyScroll() {
  const listRef = React.useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start start", "end end"],
  })

  return (
    <section
      data-slot="sticky-scroll"
      aria-labelledby="sticky-scroll-stacked-title"
      className="mx-auto w-full max-w-6xl px-4 py-12 md:px-10 md:py-20"
    >
      <div className="mx-auto max-w-xl px-1 text-center">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          {coffee.title}
        </p>
        <h2
          id="sticky-scroll-stacked-title"
          className="mt-4 font-serif text-4xl leading-tight tracking-tight text-balance md:text-5xl"
        >
          From cherry to cup, in four steps
        </h2>
      </div>

      {/*
       * The empty ::after item adds one more gap below the last card, so the
       * finished stack rests for a moment before it scrolls away. (Padding
       * would not do: a sticky card is held inside its parent's content box.)
       */}
      <ol
        ref={listRef}
        className="mt-10 flex flex-col gap-[14svh] [--stack-step:0.75rem] [--stack-top:1rem] motion-safe:after:block motion-reduce:gap-6 md:mt-14 md:[--stack-step:1.25rem] md:[--stack-top:2rem]"
      >
        {cards.map((card, index) => (
          <StackCard
            key={card.title}
            card={card}
            index={index}
            progress={scrollYProgress}
          />
        ))}
      </ol>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
        <p className="text-sm">
          <span className="font-medium">{coffee.title}</span>
          <span aria-hidden className="mx-2 text-muted-foreground">
            ·
          </span>
          <Price price={coffee.price} />
          <span className="text-muted-foreground"> for 250 g</span>
        </p>
        <StoryLink>Shop this coffee</StoryLink>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="Scroll down: each card pins and the next lands on top of it. With reduced motion they are a plain list."
    >
      <StackedCardsStickyScroll />
    </DemoPage>
  )
}
