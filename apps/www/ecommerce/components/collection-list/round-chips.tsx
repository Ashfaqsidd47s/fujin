"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { countLabel, DemoPage } from "./demo-page"

const store = stores.beauty

type Chip = {
  handle: string
  title: string
  blurb: string
  image: StoreImageData
  count: number
}

function productImage(id: string) {
  const image = store.products.find((product) => product.id === id)?.images[0]
  if (!image) throw new Error(`Missing demo product ${id}`)
  return image
}

function countWhere(test: (type: string, badges: string[]) => boolean) {
  return store.products.filter((product) => test(product.type, product.badges))
    .length
}

/*
 * A navigation rail mixes curated links (bestsellers, new) with the store's
 * collections, as real ones do. Counts come from the demo catalogue.
 */
const chips: Chip[] = [
  {
    handle: "bestsellers",
    title: "Bestsellers",
    blurb: "The formulas our customers reorder most.",
    image: productImage("beauty-golden-hour-face-oil"),
    count: countWhere((_, badges) => badges.includes("bestseller")),
  },
  {
    handle: "new",
    title: "New in",
    blurb: "Three new formulas for the colder months.",
    image: productImage("beauty-amber-body-oil"),
    count: countWhere((_, badges) => badges.includes("new")),
  },
  ...store.collections.map((collection) => ({
    handle: collection.handle,
    title: collection.title,
    blurb: collection.blurb,
    image: collection.image,
    count: collection.count,
  })),
  {
    handle: "gift-sets",
    title: "Gift sets",
    blurb: "Boxed, wrapped and ready to give.",
    image: productImage("beauty-evening-ritual-set"),
    count: countWhere((type) => type === "Gift Set"),
  },
  {
    handle: "lip-care",
    title: "Lip care",
    blurb: "Balms that live in a coat pocket.",
    image: productImage("beauty-tinted-lip-balm"),
    count: countWhere((type) => type === "Lip Care"),
  },
  {
    handle: "candles",
    title: "Candles",
    blurb: "Tinted glass, cotton wicks and a slow, even burn.",
    image: productImage("beauty-bergamot-candle"),
    count: countWhere((type) => type === "Candle"),
  },
]

const arrowClassName =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground transition-[opacity,background-color] duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:bg-background [&_svg]:size-4"

function RoundChipsCollectionList({
  current,
  onNavigate,
}: {
  current: string
  onNavigate: (handle: string) => void
}) {
  const {
    ref: railRef,
    canPrev,
    canNext,
    prev,
    next,
  } = useSnapCarousel<HTMLUListElement>()

  return (
    <nav
      data-slot="collection-list"
      aria-labelledby="collection-list-chips-title"
      className="mx-auto max-w-7xl pt-8 md:pt-10"
    >
      <div className="flex items-center justify-between gap-4 px-4 md:px-8">
        <h2
          id="collection-list-chips-title"
          className="font-serif text-2xl tracking-tight md:text-3xl"
        >
          Shop by ritual
        </h2>
        {/* Arrows for mouse and keyboard; touch screens simply swipe. */}
        <div className="hidden gap-2 md:flex">
          <button
            type="button"
            aria-label="Scroll collections back"
            className={arrowClassName}
            disabled={!canPrev}
            onClick={prev}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Scroll collections forward"
            className={arrowClassName}
            disabled={!canNext}
            onClick={next}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </div>
      </div>

      {/*
       * Native horizontal scroll with snap points: swipe, trackpad and Tab all
       * work without script. The padding lets the first and last chips line
       * up with the page margin, and the vertical padding keeps focus rings
       * and the current-chip ring from being clipped by the scroller.
       */}
      <ul
        ref={railRef}
        data-slot="collection-list-rail"
        className="mt-5 flex snap-x snap-mandatory scroll-px-4 scrollbar-none gap-3 overflow-x-auto px-4 py-2 md:scroll-px-8 md:gap-6 md:px-8"
      >
        {chips.map((chip) => {
          const active = chip.handle === current
          return (
            <li key={chip.handle} className="shrink-0 snap-start">
              <a
                href="#"
                aria-current={active ? "page" : undefined}
                onClick={(event) => {
                  event.preventDefault()
                  onNavigate(chip.handle)
                }}
                data-slot="collection-chip"
                className="group/chip flex w-20 flex-col items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background md:w-28"
              >
                <span
                  className={cn(
                    "relative block size-18 overflow-hidden rounded-full bg-muted ring-offset-2 ring-offset-background transition-shadow duration-200 md:size-28",
                    active
                      ? "ring-2 ring-foreground"
                      : "ring-1 ring-border pointer-fine:group-hover/chip:ring-foreground/40"
                  )}
                >
                  <StoreImage
                    image={chip.image}
                    ratio={1}
                    sizes="(min-width: 768px) 112px, 72px"
                    maxWidth={480}
                    alt=""
                    className="ease-out-quint transition-transform duration-500 motion-safe:pointer-fine:group-hover/chip:scale-106"
                  />
                </span>
                <span
                  className={cn(
                    "line-clamp-2 text-center text-xs leading-snug md:text-sm",
                    active ? "font-medium" : "text-muted-foreground"
                  )}
                >
                  {chip.title}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/*
 * Stand-in for the collection page the chip would open, so choosing one
 * visibly does something. A real store navigates instead.
 */
function CollectionHeading({ chip }: { chip: Chip }) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 md:px-8 md:pt-10">
      <div className="border-t pt-6">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={chip.handle}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: duration.fast } }}
            transition={{ duration: duration.base, ease: ease.out }}
          >
            <p className="flex items-baseline gap-3">
              <span className="text-lg font-medium">{chip.title}</span>
              <span className="text-sm text-muted-foreground">
                {countLabel(chip.count, "product", "products")}
              </span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{chip.blurb}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default function Preview() {
  const [current, setCurrent] = React.useState(chips[0]!.handle)
  const chip = chips.find((candidate) => candidate.handle === current)

  return (
    <DemoPage store={store} hint="Swipe or use the arrows, then choose a chip.">
      <RoundChipsCollectionList current={current} onNavigate={setCurrent} />
      {chip ? <CollectionHeading chip={chip} /> : null}
      <p role="status" className="sr-only">
        {chip
          ? `${chip.title}, ${countLabel(chip.count, "product", "products")}`
          : null}
      </p>
    </DemoPage>
  )
}
