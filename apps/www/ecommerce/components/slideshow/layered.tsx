"use client"

import type * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage } from "./demo-page"
import { SlideLink } from "./slide-link"
import { useSlideshow } from "./use-slideshow"

const store = stores.beauty
const panels = ["oils-and-serums", "body", "bath-and-hand", "home-fragrance"]
  .map((handle) => store.collections.find((item) => item.handle === handle)!)
  .map((collection) => ({
    collection,
    cta: `Shop ${collection.title.toLowerCase()}`,
  }))

const pad = (value: number) => String(value).padStart(2, "0")

const arrowClassName =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border text-foreground transition-colors duration-150 outline-none hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-4"

function LayeredSlideshow() {
  const slideshow = useSlideshow({ count: panels.length })
  const { index } = slideshow

  /*
   * The open panel takes seven parts of the row, the others one part each.
   * Grid tracks interpolate, so the panels open and close like a
   * horizontal accordion, and each photograph re-crops as it goes instead of
   * being stretched by a transform.
   */
  const tracks = panels.map((_, i) => (i === index ? "7fr" : "1fr")).join(" ")

  return (
    <section
      data-slot="slideshow"
      aria-roledescription="carousel"
      aria-labelledby="slideshow-layered-title"
      className="mx-auto w-full max-w-7xl px-5 py-10 md:px-10 md:py-14"
      onKeyDown={slideshow.onKeyDown}
    >
      <div className="mb-6 flex items-end justify-between gap-6 md:mb-8">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
            {store.name}
          </p>
          <h2
            id="slideshow-layered-title"
            className="mt-2 font-serif text-4xl tracking-tight md:text-5xl"
          >
            Shop by ritual
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <p className="hidden text-sm text-muted-foreground tabular-nums sm:block">
            <span className="text-foreground">{pad(index + 1)}</span> /{" "}
            {pad(panels.length)}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous collection"
              className={arrowClassName}
              onClick={slideshow.prev}
            >
              <ArrowLeftIcon aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next collection"
              className={arrowClassName}
              onClick={slideshow.next}
            >
              <ArrowRightIcon aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div
        data-slot="slideshow-viewport"
        aria-live="polite"
        {...slideshow.swipeProps}
        style={
          {
            ...slideshow.swipeProps.style,
            "--tracks": tracks,
          } as React.CSSProperties
        }
        className={cn(
          // Phones stack the panels vertically; from md they sit side by side.
          "grid h-[34rem] grid-rows-[var(--tracks)] md:h-[30rem] md:grid-cols-[var(--tracks)] md:grid-rows-1",
          "ease-in-out-cubic transition-[grid-template-rows,grid-template-columns] duration-500 motion-reduce:transition-none"
        )}
      >
        {panels.map((panel, position) => {
          const active = position === index
          const { collection } = panel
          return (
            <div
              key={collection.handle}
              role="group"
              aria-roledescription="slide"
              aria-label={`${position + 1} of ${panels.length}: ${collection.title}`}
              data-slot="slideshow-slide"
              data-active={active || undefined}
              // Each panel overlaps the one before it, with a band of page
              // colour between them, like cards laid on a table.
              className={cn(
                "relative min-h-0 min-w-0 overflow-hidden rounded-3xl bg-muted ring-4 ring-background",
                position > 0 && "-mt-4 md:mt-0 md:-ml-4"
              )}
              style={{ zIndex: position + 1 }}
            >
              <StoreImage
                image={collection.image}
                alt={active ? undefined : ""}
                sizes="(min-width: 768px) 70vw, 100vw"
                priority={position === 0}
                className="absolute inset-0"
              />
              <div
                aria-hidden
                className={cn(
                  "absolute inset-0 transition-colors duration-500 motion-reduce:transition-none",
                  active
                    ? "bg-linear-to-t from-black/70 via-black/15 via-55% to-transparent"
                    : "bg-black/45"
                )}
              />

              {active ? (
                <motion.div
                  key={collection.handle}
                  className="absolute inset-x-0 bottom-0 p-6 text-white md:p-10"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: duration.slow,
                    ease: ease.out,
                    delay: 0.25,
                  }}
                >
                  <p className="text-xs font-medium tracking-[0.2em] text-white/80 uppercase">
                    {pad(position + 1)} · {collection.count}{" "}
                    {collection.count === 1 ? "product" : "products"}
                  </p>
                  <h3 className="mt-2 font-serif text-4xl tracking-tight md:text-6xl">
                    {collection.title}
                  </h3>
                  <p className="mt-2 max-w-sm text-white/85">
                    {collection.blurb}
                  </p>
                  <SlideLink variant="solid-on-image" className="mt-5">
                    {panel.cta}
                  </SlideLink>
                </motion.div>
              ) : (
                <button
                  type="button"
                  aria-label={`Show ${collection.title}`}
                  className="absolute inset-0 flex cursor-pointer items-center justify-between gap-3 px-6 text-left text-white outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset md:flex-col-reverse md:items-center md:justify-start md:px-0 md:py-8"
                  onClick={() => slideshow.go(position)}
                >
                  {/* Vertical on desktop, a plain row on phones. */}
                  <span className="font-serif text-2xl md:rotate-180 md:[writing-mode:vertical-rl]">
                    {collection.title}
                  </span>
                  <span className="text-xs tracking-[0.2em] text-white/80 tabular-nums">
                    {pad(position + 1)}
                  </span>
                </button>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Face", "Body", "Bath & Hand", "Home Fragrance", "Gifts"]}
      hint="Choose a closed panel to open it, or use the arrows, arrow keys or a swipe."
    >
      <LayeredSlideshow />
    </DemoPage>
  )
}
