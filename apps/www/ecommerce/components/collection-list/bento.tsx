"use client"

import { ArrowRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Collection } from "@/ecommerce/data/types"
import { stagger } from "@/ecommerce/lib/motion"
import { Reveal } from "@/ecommerce/ui/reveal"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { DemoPage, stayOnPage } from "./demo-page"

const store = stores.home
const [feature, ...others] = store.collections

/* Sub-departments of the feature tile, named after the store's product types. */
const featureLinks = ["Sofas", "Lounge chairs"]

const zoomClassName = "ease-out-quint transition-transform duration-1000"

function FeatureTile({ collection }: { collection: Collection }) {
  return (
    <article
      data-slot="collection-tile"
      data-feature=""
      className="group/tile relative isolate flex h-full min-h-104 flex-col justify-end overflow-hidden rounded-xl bg-muted ring-offset-2 ring-offset-background has-[[data-slot=collection-tile-link]:focus-visible]:ring-2 has-[[data-slot=collection-tile-link]:focus-visible]:ring-ring md:min-h-112 lg:min-h-0"
    >
      <StoreImage
        image={collection.image}
        sizes="(min-width: 1280px) 608px, (min-width: 1024px) 50vw, 100vw"
        maxWidth={1440}
        alt=""
        className={`absolute inset-0 -z-10 object-[center_65%] motion-safe:pointer-fine:group-hover/tile:scale-104 ${zoomClassName}`}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-black/70 via-black/25 to-transparent"
      />
      <div className="flex flex-col items-start gap-4 p-5 text-white md:p-8">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-white/80 uppercase">
            Department
          </p>
          <h3 className="mt-2 font-serif text-4xl leading-none md:text-5xl">
            {/*
             * The title's link stretches over the whole tile, so the photo is
             * a target too; the sub-links sit above it.
             */}
            <a
              href="#"
              onClick={stayOnPage}
              data-slot="collection-tile-link"
              // The ring is drawn on the whole tile (`has-[]` above).
              className="outline-none after:absolute after:inset-0"
            >
              {collection.title}
            </a>
          </h3>
          <p className="mt-3 max-w-sm text-sm text-white/85 md:text-base">
            {collection.blurb}
          </p>
        </div>
        <ul className="relative z-10 flex flex-wrap gap-2">
          {featureLinks.map((label) => (
            <li key={label}>
              <a
                href="#"
                onClick={stayOnPage}
                className="inline-flex h-9 items-center rounded-full border border-white/50 px-4 text-sm transition-colors duration-150 outline-none hover:bg-white hover:text-black focus-visible:ring-2 focus-visible:ring-white"
              >
                {label}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#"
              onClick={stayOnPage}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-black outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              Shop all {collection.title.toLowerCase()}
              <ArrowRightIcon aria-hidden className="size-4" />
            </a>
          </li>
        </ul>
      </div>
    </article>
  )
}

function SmallTile({ collection }: { collection: Collection }) {
  return (
    <a
      href="#"
      onClick={stayOnPage}
      data-slot="collection-tile"
      className="group/tile relative block h-full overflow-hidden rounded-xl bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="relative aspect-square h-full w-full md:aspect-4/3 lg:aspect-auto">
        <StoreImage
          image={collection.image}
          sizes="(min-width: 1280px) 296px, (min-width: 1024px) 24vw, 48vw"
          maxWidth={828}
          alt=""
          className={`absolute inset-0 motion-safe:group-focus-visible/tile:scale-104 motion-safe:pointer-fine:group-hover/tile:scale-104 ${zoomClassName}`}
        />
      </div>
      {/* A solid label card: legible on any photograph, no scrim needed. */}
      <span className="absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-2 rounded-lg bg-background px-3 py-2 text-sm font-medium text-foreground md:bottom-3 md:left-3">
        <span className="truncate">{collection.title}</span>
        <ArrowRightIcon
          aria-hidden
          className="ease-out-quint size-4 shrink-0 transition-transform duration-200 motion-safe:group-hover/tile:translate-x-0.5"
        />
      </span>
    </a>
  )
}

function BentoCollectionList() {
  if (!feature) return null

  return (
    <section
      data-slot="collection-list"
      aria-labelledby="collection-list-bento-title"
      className="mx-auto max-w-7xl px-4 pt-8 pb-12 md:px-8 md:pt-10 md:pb-16"
    >
      <div className="flex items-end justify-between gap-6">
        <h2
          id="collection-list-bento-title"
          className="font-serif text-3xl tracking-tight md:text-4xl"
        >
          Furnish it room by room
        </h2>
        <a
          href="#"
          onClick={stayOnPage}
          className="hidden min-h-6 shrink-0 items-center gap-1.5 rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
        >
          All departments
          <ArrowRightIcon aria-hidden className="size-4" />
        </a>
      </div>

      {/*
       * Phones: the feature tile, then the rest two by two. Desktop: the
       * feature takes the left half at double height and the others fill
       * the right half.
       */}
      <ul className="mt-6 grid grid-cols-2 gap-3 md:mt-8 md:gap-4 lg:grid-cols-4 lg:grid-rows-[repeat(2,14.5rem)]">
        <li className="col-span-2 lg:row-span-2">
          <Reveal className="h-full">
            <FeatureTile collection={feature} />
          </Reveal>
        </li>
        {others.map((collection, index) => (
          <li key={collection.handle}>
            <Reveal className="h-full" delay={(index + 1) * stagger}>
              <SmallTile collection={collection} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage store={store}>
      <BentoCollectionList />
    </DemoPage>
  )
}
