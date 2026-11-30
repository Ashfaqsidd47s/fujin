"use client"

import * as React from "react"
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"

import {
  findProduct,
  ProductCard,
  ProductPage,
  stayOnPage,
  useBag,
} from "./shared"

const store = stores.home
const current = findProduct(store, "home-arlo-boucle-lounge-chair")

/*
 * Hand-picked to sit with the chair, each with the reason it was picked:
 * a recommendation that explains itself is easier to trust than "You may
 * also like" alone.
 */
const picks = [
  { id: "home-merino-throw", reason: "Folds over the arm" },
  { id: "home-column-table-lamp", reason: "Reading light beside it" },
  { id: "home-reclaimed-elm-coffee-table", reason: "Same low height" },
  { id: "home-round-jute-rug", reason: "Grounds it on a hard floor" },
  { id: "home-paper-clay-vessels", reason: "For the side table" },
  { id: "home-haven-sofa", reason: "The same deep seat, for three" },
  { id: "home-pebble-oak-mirror", reason: "Oak to match the legs" },
  { id: "home-turned-oak-planter", reason: "A green corner" },
].map((pick) => ({ ...pick, product: findProduct(store, pick.id) }))

const SIZES =
  "(min-width: 1280px) 270px, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 62vw"

const arrowClassName =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border bg-background transition-[opacity,background-color] duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-background [&_svg]:size-4"

function RailRelatedProducts({
  onAdd,
}: {
  onAdd: React.ComponentProps<typeof ProductCard>["onAdd"]
}) {
  const {
    ref: railRef,
    canPrev,
    canNext,
    prev,
    next,
  } = useSnapCarousel<HTMLUListElement>()

  return (
    <section
      data-slot="related-products"
      aria-labelledby="related-rail-title"
      className="mx-auto max-w-7xl py-8 md:py-12"
    >
      <div className="flex items-end justify-between gap-6 px-4 md:px-8">
        <div>
          <h2
            id="related-rail-title"
            className="font-serif text-3xl leading-tight md:text-4xl"
          >
            You may also like
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Chosen to sit with the {current.title}.
          </p>
        </div>
        {/*
         * Arrows stay focusable at either end (aria-disabled, not disabled),
         * so focus never drops to the page from under the keyboard.
         */}
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            aria-label="Previous products"
            aria-disabled={!canPrev}
            className={arrowClassName}
            onClick={() => {
              if (canPrev) prev()
            }}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next products"
            aria-disabled={!canNext}
            className={arrowClassName}
            onClick={() => {
              if (canNext) next()
            }}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </div>
      </div>

      {/*
       * Native scroll with snap points: swipe, trackpad and Shift+wheel work
       * without script, and Tab walks the cards in order. A slice of the
       * next card always shows, so the row reads as scrollable.
       */}
      <ul
        ref={railRef}
        data-slot="related-products-rail"
        aria-label={`${picks.length} products chosen for the ${current.title}`}
        className="mt-6 flex snap-x snap-mandatory scroll-px-4 scrollbar-none gap-3 overflow-x-auto px-4 pb-2 md:mt-8 md:scroll-px-8 md:gap-5 md:px-8"
      >
        {picks.map(({ product, reason }) => (
          <li
            key={product.id}
            className="flex w-[62vw] shrink-0 snap-start flex-col gap-2 sm:w-[40vw] md:w-[calc((100%-2*1.25rem)/3.3)] lg:w-[calc((100%-3*1.25rem)/4.4)]"
          >
            <ProductCard product={product} sizes={SIZES} onAdd={onAdd} />
            <p
              data-slot="related-products-reason"
              className="text-xs text-muted-foreground"
            >
              <span aria-hidden>— </span>
              {reason}
            </p>
          </li>
        ))}
        <li className="flex w-[40vw] shrink-0 snap-start sm:w-[28vw] md:w-[calc((100%-2*1.25rem)/4)] lg:w-[calc((100%-3*1.25rem)/5.5)]">
          <a
            href="#"
            onClick={stayOnPage}
            className="flex aspect-4/5 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-center text-sm font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowRightIcon aria-hidden className="size-5" />
            Shop the living room
          </a>
        </li>
      </ul>
    </section>
  )
}

export default function Preview() {
  const bag = useBag()

  return (
    <ProductPage
      store={store}
      bagCount={bag.count}
      announcement={bag.announcement}
      hint="Swipe the row or use the arrows; the plus adds a piece to the bag."
    >
      <RailRelatedProducts onAdd={bag.addToBag} />
    </ProductPage>
  )
}
