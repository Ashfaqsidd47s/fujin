"use client"

import * as React from "react"
import { PlusIcon } from "lucide-react"

import { stores, type Product } from "@/ecommerce/data"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"

import { DemoPage, SectionLink } from "./demo-page"

const store = stores.fashion
const product = (handle: string) =>
  store.products.find((item) => item.handle === handle)!

type Bloom = {
  word: string
  heading: string
  link: string
  products: Product[]
}

const blooms = {
  coat: {
    word: "coat",
    heading: "Coats",
    link: "Shop outerwear",
    products: [
      product("hale-belted-wrap-coat"),
      product("arlo-single-breasted-overcoat"),
    ],
  },
  knitwear: {
    word: "knitwear",
    heading: "Knitwear",
    link: "Shop knitwear",
    products: [product("lumen-mohair-crewneck"), product("corso-knitted-polo")],
  },
  shoes: {
    word: "good shoes",
    heading: "Shoes for walking",
    link: "Shop footwear",
    products: [
      product("holt-leather-chelsea-boot"),
      product("fen-suede-court-sneaker"),
    ],
  },
  finishing: {
    word: "finishing touches",
    heading: "Finishing touches",
    link: "Shop accessories",
    products: [
      product("vela-top-handle-bag"),
      product("tessa-vermeil-set"),
      product("lido-acetate-sunglasses"),
    ],
  },
} satisfies Record<string, Bloom>

/*
 * A keyword is a real button inside the sentence. It opens a small card of
 * matching pieces anchored to the word; the Popover primitive brings focus
 * into the card, closes on Escape or an outside tap, and returns focus to
 * the word.
 */
function Keyword({ bloom }: { bloom: Bloom }) {
  return (
    <Popover>
      <PopoverTrigger
        data-slot="rich-text-keyword"
        className="group/keyword inline cursor-pointer rounded-md px-[0.04em] text-foreground underline decoration-foreground/30 decoration-1 underline-offset-[0.14em] transition-colors duration-150 outline-none hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-muted data-popup-open:no-underline"
      >
        {bloom.word}
        <PlusIcon
          aria-hidden
          className="ease-out-quint ml-[0.02em] inline size-[0.36em] -translate-y-[0.7em] text-muted-foreground transition-transform duration-250 group-data-popup-open/keyword:rotate-45 motion-reduce:transition-none"
        />
      </PopoverTrigger>
      <PopoverContent
        data-slot="rich-text-bloom"
        side="bottom"
        sideOffset={10}
        showClose
        className="ease-out-quint w-[min(20rem,calc(100vw-2rem))] p-0 font-sans duration-250"
      >
        <PopoverTitle className="px-4 pt-4 pr-10">{bloom.heading}</PopoverTitle>
        <ul className="mt-3 flex flex-col">
          {bloom.products.map((item) => (
            <li key={item.id}>
              <a
                href="#"
                onClick={(event) => event.preventDefault()}
                className="flex items-center gap-3 px-4 py-2 outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <span className="w-12 shrink-0 overflow-hidden rounded-sm bg-muted">
                  <StoreImage
                    image={item.images[0]!}
                    ratio={4 / 5}
                    alt=""
                    sizes="48px"
                    maxWidth={320}
                  />
                </span>
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block truncate font-medium">
                    {item.title}
                  </span>
                  <Price
                    price={item.price}
                    compareAtPrice={item.compareAtPrice}
                    className="text-muted-foreground"
                  />
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-2 border-t px-4 py-1">
          <SectionLink>{bloom.link}</SectionLink>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function WordBloomRichText() {
  return (
    <section
      data-slot="rich-text"
      aria-labelledby="rich-text-bloom-title"
      className="mx-auto w-full max-w-4xl px-5 py-16 md:px-10 md:py-24"
    >
      <h2
        id="rich-text-bloom-title"
        className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase"
      >
        Dressing for the in-between season
      </h2>
      <p className="mt-6 font-serif text-[2rem] leading-[1.3] tracking-tight md:text-5xl md:leading-[1.25]">
        Layer a <Keyword bloom={blooms.coat} /> over soft{" "}
        <Keyword bloom={blooms.knitwear} /> when the mornings turn cold, step
        out in <Keyword bloom={blooms.shoes} />, and keep the{" "}
        <Keyword bloom={blooms.finishing} /> for the evening.
      </p>
      <p className="mt-8 max-w-md text-base leading-relaxed text-muted-foreground">
        Tap an underlined word to see the pieces behind it.
      </p>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="Tap or press Enter on an underlined word: a card of matching pieces opens beside it. Escape closes it."
    >
      <WordBloomRichText />
    </DemoPage>
  )
}
