"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Collection } from "@/ecommerce/data/types"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage, stayOnPage } from "./shared"

const store = stores.tech

const roundButtonClassName =
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-4"

function DriftCard({
  collection,
  hidden = false,
}: {
  collection: Collection
  hidden?: boolean
}) {
  return (
    <li
      data-slot="drift-card"
      className="w-[17rem] shrink-0 snap-start md:w-[21rem]"
    >
      <a
        href="#"
        tabIndex={hidden ? -1 : undefined}
        className="group/tile relative isolate flex aspect-[4/3] overflow-hidden rounded-lg bg-neutral-900 text-white outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        onClick={stayOnPage}
      >
        <StoreImage
          image={collection.image}
          alt=""
          sizes="(min-width: 768px) 336px, 272px"
          maxWidth={828}
          className="ease-out-quint absolute inset-0 -z-10 transition-transform duration-700 motion-safe:group-focus-visible/tile:scale-[1.03] motion-safe:pointer-fine:group-hover/tile:scale-[1.03]"
        />
        <span
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/20 via-50% to-transparent"
        />
        <span className="mt-auto flex flex-col p-4 md:p-5">
          <span className="flex items-center gap-1.5 text-lg font-semibold tracking-tight">
            {collection.title}
            <ArrowRightIcon
              aria-hidden
              className="ease-out-quint size-4 transition-transform duration-250 motion-safe:group-hover/tile:translate-x-0.5"
            />
          </span>
          <span className="mt-1 line-clamp-2 text-sm text-white/80">
            {collection.blurb}
          </span>
        </span>
      </a>
    </li>
  )
}

/*
 * The cards drift left in a seamless loop: the track holds them twice and
 * slides by exactly one copy. The second copy is hidden from assistive tech
 * and taken out of the tab order. Hovering or focusing anything in the
 * track holds it still, and the pause button stops it until pressed again.
 * Under reduced motion it does not move at all: it becomes an ordinary
 * scrolling row with previous and next buttons.
 */
function DriftingCards() {
  const [paused, setPaused] = React.useState(false)
  const scrollerRef = React.useRef<HTMLDivElement>(null)

  const scrollByPage = (direction: 1 | -1) => {
    const scroller = scrollerRef.current
    if (!scroller) return
    scroller.scrollBy({ left: direction * scroller.clientWidth * 0.8 })
  }

  return (
    <section
      data-slot="promo-tiles"
      aria-labelledby="drifting-cards-title"
      className="py-10 md:py-12"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-x-6 gap-y-3 px-4 md:px-8">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Shop by kit
          </p>
          <h2
            id="drifting-cards-title"
            className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl"
          >
            Everything for the desk
          </h2>
        </div>
        <button
          type="button"
          data-slot="drift-toggle"
          aria-pressed={paused}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border bg-background pr-4 pl-3 text-sm font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:hidden [&_svg]:size-4"
          onClick={() => setPaused((current) => !current)}
        >
          {paused ? (
            <PlayIcon aria-hidden className="fill-current" />
          ) : (
            <PauseIcon aria-hidden className="fill-current" />
          )}
          {paused ? "Play" : "Pause"}
        </button>
        <div className="hidden gap-2 motion-reduce:flex">
          <button
            type="button"
            aria-label="Previous cards"
            className={roundButtonClassName}
            onClick={() => scrollByPage(-1)}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next cards"
            className={roundButtonClassName}
            onClick={() => scrollByPage(1)}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </div>
      </div>

      <div className="relative mt-6 md:mt-8">
        <div
          ref={scrollerRef}
          data-slot="drift-viewport"
          className="scrollbar-none overflow-hidden motion-reduce:snap-x motion-reduce:snap-mandatory motion-reduce:scroll-px-4 motion-reduce:overflow-x-auto md:motion-reduce:scroll-px-8"
        >
          <div
            data-slot="drift-track"
            data-paused={paused || undefined}
            className={cn(
              "animate-marquee flex w-max [--marquee-duration:80s]",
              "focus-within:[animation-play-state:paused] hover:[animation-play-state:paused] data-paused:[animation-play-state:paused]",
              "motion-reduce:animate-none motion-reduce:px-4 md:motion-reduce:px-8"
            )}
          >
            <ul className="flex shrink-0 gap-4 pr-4">
              {store.collections.map((collection) => (
                <DriftCard key={collection.handle} collection={collection} />
              ))}
            </ul>
            <ul
              aria-hidden
              className="flex shrink-0 gap-4 pr-4 motion-reduce:hidden"
            >
              {store.collections.map((collection) => (
                <DriftCard
                  key={collection.handle}
                  collection={collection}
                  hidden
                />
              ))}
            </ul>
          </div>
        </div>
        {/* Soft edges, so cards slide out of view instead of being cut. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-linear-to-r from-background to-transparent md:w-16"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-background to-transparent md:w-16"
        />
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Headphones", "Earbuds & Speakers", "Keyboards", "Lighting"]}
      below={
        <PreviewHint>
          The row holds still under the pointer or keyboard focus; Pause stops
          it until you press Play.
        </PreviewHint>
      }
    >
      <DriftingCards />
    </DemoPage>
  )
}
