"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { stagger } from "@/ecommerce/lib/motion"
import { Reveal } from "@/ecommerce/ui/reveal"
import { StoreImage } from "@/ecommerce/ui/store-image"

import {
  pickProducts,
  ProductTile,
  ShelfPage,
  stayOnPage,
  useShelfCart,
} from "./shared"

const store = stores.beauty
const banner = store.lifestyle[4]!

const products = pickProducts(store, [
  "beauty-neroli-toning-mist",
  "beauty-night-renewal-serum",
  "beauty-rich-night-cream",
  "beauty-amber-body-oil",
  "beauty-bergamot-candle",
  "beauty-evening-ritual-set",
])

const SIZES =
  "(min-width: 1280px) 330px, (min-width: 1024px) 27vw, (min-width: 768px) 45vw, 46vw"

function BannerAndGridFeaturedCollection({
  onAdd,
}: {
  onAdd: React.ComponentProps<typeof ProductTile>["onAdd"]
}) {
  return (
    <section
      data-slot="featured-collection"
      aria-labelledby="featured-banner-title"
      className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 pb-12 md:px-8 md:pt-10 md:pb-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10"
    >
      {/*
       * The feature image holds still beside the grid while the products
       * scroll past (sticky below the 56px header), so the story stays in
       * view for the whole shelf. On phones it is a banner above the grid.
       */}
      <div
        data-slot="featured-collection-banner"
        className="relative isolate flex aspect-square flex-col justify-end overflow-hidden rounded-xl bg-muted sm:aspect-16/10 lg:sticky lg:top-20 lg:aspect-auto lg:h-[min(calc(100svh-10rem),44rem)] lg:min-h-112 lg:self-start"
      >
        <StoreImage
          image={banner}
          sizes="(min-width: 1280px) 500px, (min-width: 1024px) 40vw, 100vw"
          maxWidth={1440}
          alt=""
          className="absolute inset-0 -z-10 object-[center_30%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-t from-black/70 via-black/20 to-transparent"
        />
        <div className="flex flex-col items-start gap-3 p-5 text-white md:p-8">
          <p className="text-xs font-medium tracking-[0.2em] text-white/80 uppercase">
            The evening edit
          </p>
          <h2
            id="featured-banner-title"
            className="max-w-sm font-serif text-3xl leading-tight tracking-tight md:text-4xl"
          >
            Slow hours, after dark
          </h2>
          <p className="max-w-sm text-sm text-white/85 md:text-base">
            From the bath to bed: a mist, a serum, a rich cream and something
            for the room.
          </p>
          <a
            href="#"
            onClick={stayOnPage}
            className="mt-2 inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-black outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            Shop the edit
            <ArrowRightIcon aria-hidden className="size-4" />
          </a>
        </div>
      </div>

      <ul
        aria-label="Products in the evening edit"
        className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:gap-y-10"
      >
        {products.map((product, index) => (
          <li key={product.id}>
            {/* Each row rises in as it is reached; the right column a beat later. */}
            <Reveal delay={(index % 2) * stagger * 2}>
              <ProductTile product={product} sizes={SIZES} onAdd={onAdd} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Preview() {
  const cart = useShelfCart()

  return (
    <ShelfPage
      store={store}
      bagCount={cart.count}
      announcement={cart.announcement}
      hint="On a wide screen, scroll: the photograph stays while products pass."
    >
      <BannerAndGridFeaturedCollection
        onAdd={(product) => cart.addToBag(product)}
      />
    </ShelfPage>
  )
}
