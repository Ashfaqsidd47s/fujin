"use client"

import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Collection } from "@/ecommerce/data/types"
import { stagger } from "@/ecommerce/lib/motion"
import { Reveal } from "@/ecommerce/ui/reveal"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { countLabel, DemoPage, stayOnPage } from "./demo-page"

const store = stores.fashion

const SIZES =
  "(min-width: 1280px) 395px, (min-width: 1024px) 31vw, (min-width: 768px) 47vw, 46vw"

function CollectionTile({ collection }: { collection: Collection }) {
  return (
    <a
      href="#"
      onClick={stayOnPage}
      data-slot="collection-tile"
      className="group/tile relative block overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {/*
       * The slow zoom (1.5s, ease-out) is a hover nicety for fine pointers
       * only; keyboard focus gets it too. Reduced motion keeps the image still.
       */}
      {/* Portrait on phones; a touch squarer on desktop so a row fits a screen. */}
      <div className="relative aspect-4/5 lg:aspect-6/7">
        <StoreImage
          image={collection.image}
          sizes={SIZES}
          maxWidth={1080}
          alt=""
          data-slot="collection-tile-image"
          className="ease-out-quint absolute inset-0 transition-transform duration-1500 motion-safe:group-focus-visible/tile:scale-105 motion-safe:pointer-fine:group-hover/tile:scale-105"
        />
      </div>
      {/* A scrim only under the label, so the rest of the photograph stays clean. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/60 via-black/20 to-transparent"
      />
      <div
        data-slot="collection-tile-label"
        className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 text-white md:p-5"
      >
        <span className="flex min-w-0 flex-col">
          <span className="font-serif text-lg leading-tight md:text-2xl">
            {collection.title}
          </span>
          <span className="mt-0.5 text-xs text-white/80 md:text-sm">
            {countLabel(collection.count, "style", "styles")}
          </span>
        </span>
        <span
          aria-hidden
          className="ease-out-quint hidden size-9 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform duration-200 motion-safe:group-hover/tile:translate-x-0.5 motion-safe:group-hover/tile:-translate-y-0.5 md:inline-flex"
        >
          <ArrowUpRightIcon className="size-4" />
        </span>
      </div>
    </a>
  )
}

function GridTilesCollectionList() {
  return (
    <section
      data-slot="collection-list"
      aria-labelledby="collection-list-grid-title"
      className="mx-auto max-w-7xl px-4 pt-8 pb-12 md:px-8 md:pt-10 md:pb-16"
    >
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
            Autumn / Winter
          </p>
          <h2
            id="collection-list-grid-title"
            className="mt-2 font-serif text-3xl tracking-tight md:text-4xl"
          >
            Shop by category
          </h2>
        </div>
        <a
          href="#"
          onClick={stayOnPage}
          className="group/all inline-flex min-h-6 shrink-0 items-center gap-1.5 rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          View all
          <ArrowRightIcon
            aria-hidden
            className="size-4 transition-transform duration-200 motion-safe:group-hover/all:translate-x-0.5"
          />
        </a>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3 md:mt-8 md:gap-5 lg:grid-cols-3">
        {store.collections.map((collection, index) => (
          <li key={collection.handle}>
            <Reveal delay={index * stagger}>
              <CollectionTile collection={collection} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="Hover or tab to a tile: the photograph zooms slowly."
    >
      <GridTilesCollectionList />
    </DemoPage>
  )
}
