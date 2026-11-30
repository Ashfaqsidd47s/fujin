"use client"

import { stores } from "@/ecommerce/data"
import { PageFiller } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { publication, Wordmark } from "./wordmarks"

const store = stores.home
const featured = [
  "saturday-edit",
  "meridian",
  "field-and-fold",
  "northern-review",
  "loam",
].map(publication)

function PressRow() {
  return (
    <section
      data-slot="press-logos"
      aria-labelledby="press-row-heading"
      className="border-y px-4 py-10 md:px-8 md:py-12"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-7 lg:flex-row lg:gap-12">
        <h2
          id="press-row-heading"
          className="shrink-0 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase"
        >
          As featured in
        </h2>
        {/*
         * Wraps into centred lines on narrow screens rather than shrinking
         * the marks or scrolling: every name stays readable.
         */}
        <ul className="flex flex-1 flex-wrap items-center justify-center gap-x-10 gap-y-6 text-foreground/70 lg:justify-between lg:gap-x-8">
          {featured.map((item) => (
            <li key={item.id}>
              <Wordmark publication={item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Preview() {
  const hero = store.heroes[0]

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-7xl items-center px-4 md:px-8">
          <span className="font-serif text-xl">{store.name}</span>
        </div>
      </header>
      {hero ? (
        <div className="relative h-44 overflow-hidden md:h-56">
          <StoreImage image={hero} sizes="100vw" priority alt="" />
          <div className="absolute inset-0 bg-black/25" />
          <p className="absolute inset-x-4 bottom-6 mx-auto max-w-6xl font-serif text-3xl text-white md:inset-x-8 md:text-4xl">
            {store.tagline}
          </p>
        </div>
      ) : null}
      <PressRow />
      <PageFiller rows={1} />
    </div>
  )
}
