"use client"

import * as React from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
} from "motion/react"

import {
  stores,
  type Product,
  type StoreImage as StoreImageData,
} from "@/ecommerce/data"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { DemoPage, StoryLink } from "./demo-page"

const store = stores.home
const product = (handle: string) =>
  store.products.find((item) => item.handle === handle)!

type Occasion = {
  title: string
  blurb: string
  products: Product[]
  /** An in-room photograph that closes the grid. */
  scene?: StoreImageData
}

const occasions: Occasion[] = [
  {
    title: "Settling in for the evening",
    blurb:
      "A deep sofa, a lamp low enough to read by and wool for the arm of the chair.",
    products: [
      product("haven-sofa"),
      product("merino-throw"),
      product("column-table-lamp"),
      product("round-jute-rug"),
    ],
  },
  {
    title: "Friends round for dinner",
    blurb:
      "Plates that go from oven to table and pieces that make a long table feel set.",
    products: [
      product("speckled-dinner-plate"),
      product("paper-clay-vessels"),
      product("turned-oak-planter"),
    ],
    scene: store.lifestyle[1],
  },
  {
    title: "A quiet corner to read",
    blurb:
      "One good chair, somewhere to put the cup down and a mirror to bring the light round.",
    products: [
      product("arlo-boucle-lounge-chair"),
      product("reclaimed-elm-coffee-table"),
      product("pebble-oak-mirror"),
    ],
    scene: store.lifestyle[4],
  },
]

function ProductTile({ item }: { item: Product }) {
  return (
    <li data-slot="sticky-scroll-product">
      <a
        href="#"
        onClick={(event) => event.preventDefault()}
        className="group/tile block rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <div className="overflow-hidden bg-muted">
          <StoreImage
            image={item.images[0]!}
            ratio={4 / 5}
            sizes="(min-width: 1152px) 330px, (min-width: 768px) 30vw, 46vw"
            className="ease-out-quint transition-[scale] duration-700 motion-safe:group-hover/tile:scale-[1.03]"
          />
        </div>
        <p className="mt-3 text-sm leading-snug font-medium underline-offset-4 group-hover/tile:underline">
          {item.title}
        </p>
        <Price
          price={item.price}
          compareAtPrice={item.compareAtPrice}
          className="mt-1 text-sm text-muted-foreground"
        />
      </a>
    </li>
  )
}

/*
 * One occasion. Its heading column pins (a bar across the top on phones, a
 * column on the left from md) for as long as its own products are passing,
 * then scrolls away as the next occasion's heading arrives: plain CSS
 * sticky, contained by this block. The rule under the title fills with the
 * block's scroll progress.
 */
function OccasionBlock({
  occasion,
  index,
}: {
  occasion: Occasion
  index: number
}) {
  const blockRef = React.useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: blockRef,
    // Full as the block's end reaches mid-screen, about when its title
    // is pushed off by the next one.
    offset: ["start start", "end 0.5"],
  })
  const full = useMotionValue(1)
  const titleId = `sticky-scroll-occasion-${index}`
  const count = occasion.products.length

  return (
    <section
      ref={blockRef}
      data-slot="sticky-scroll-category"
      aria-labelledby={titleId}
      className="border-t md:grid md:grid-cols-12 md:gap-10"
    >
      <header className="top-0 z-10 bg-background px-5 pt-3 motion-safe:sticky md:col-span-4 md:self-start md:px-0 md:py-14">
        <div className="flex items-baseline gap-3 md:block">
          <span className="text-xs text-muted-foreground tabular-nums">
            0{index + 1} / 0{occasions.length}
          </span>
          <h3
            id={titleId}
            className="font-serif text-xl leading-tight tracking-tight md:mt-4 md:text-4xl lg:text-[2.75rem]"
          >
            {occasion.title}
          </h3>
        </div>
        <div
          aria-hidden
          className="-mx-5 mt-3 h-px bg-border motion-reduce:hidden md:mx-0 md:mt-6 md:max-w-56"
        >
          <motion.div
            style={{ scaleX: reducedMotion ? full : scrollYProgress }}
            className="h-px origin-left bg-foreground"
          />
        </div>
        <div className="hidden md:block">
          <p className="mt-6 max-w-xs text-base leading-relaxed text-muted-foreground">
            {occasion.blurb}
          </p>
          <StoryLink className="mt-4">Shop all {count} pieces</StoryLink>
        </div>
      </header>

      <div className="px-5 pt-5 pb-12 md:col-span-8 md:px-0 md:py-14">
        <p className="mb-6 text-base leading-relaxed text-muted-foreground md:hidden">
          {occasion.blurb}
        </p>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-8 md:gap-y-12">
          {occasion.products.map((item) => (
            <ProductTile key={item.id} item={item} />
          ))}
          {occasion.scene ? (
            <li aria-hidden className="overflow-hidden bg-muted">
              <StoreImage
                image={occasion.scene}
                ratio={4 / 5}
                alt=""
                sizes="(min-width: 1152px) 330px, (min-width: 768px) 30vw, 46vw"
              />
            </li>
          ) : null}
        </ul>
        <StoryLink className="mt-6 md:hidden">
          Shop all {count} pieces
        </StoryLink>
      </div>
    </section>
  )
}

function PinnedCategoriesStickyScroll() {
  return (
    <section
      data-slot="sticky-scroll"
      aria-labelledby="sticky-scroll-categories-title"
      className="mx-auto w-full max-w-6xl py-12 md:px-10 md:py-20"
    >
      <div className="max-w-xl px-5 pb-10 md:px-0 md:pb-14">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Shop by occasion
        </p>
        <h2
          id="sticky-scroll-categories-title"
          className="mt-4 font-serif text-4xl leading-tight tracking-tight text-balance md:text-5xl"
        >
          For the way you spend the day
        </h2>
      </div>
      {occasions.map((occasion, index) => (
        <OccasionBlock key={occasion.title} occasion={occasion} index={index} />
      ))}
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="Scroll down: each occasion's title stays pinned while its pieces pass, then hands over to the next. With reduced motion nothing pins."
    >
      <PinnedCategoriesStickyScroll />
    </DemoPage>
  )
}
