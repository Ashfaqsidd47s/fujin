"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage } from "./demo-page"
import { SlideLink } from "./slide-link"

const store = stores.tech

const slides = [
  {
    image: store.heroes[0]!,
    eyebrow: "Lighting",
    title: "One lamp, after hours",
    body: "Warm, flicker-free task light that stays on the desk and off the screen.",
    cta: "Shop desk lamps",
  },
  {
    image: store.heroes[2]!,
    eyebrow: "Headphones",
    title: "Thirty hours of quiet",
    body: "Adaptive noise cancelling in a machined aluminium shell, tuned flat.",
    cta: "Shop headphones",
  },
  {
    image: store.heroes[4]!,
    eyebrow: "The late desk",
    title: "Built to disappear into the work",
    body: "Speakers, lamps and keyboards that stay out of the way until you need them.",
    cta: "Shop the desk",
  },
  {
    image: store.heroes[1]!,
    eyebrow: "Keyboards & input",
    title: "Fewer things on the desk",
    body: "A 65% keyboard, one sculpted mouse and a merino felt mat to set them on.",
    cta: "Shop keyboards",
  },
]

const arrowClassName =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border text-foreground transition-[color,background-color,opacity] duration-150 outline-none hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-transparent aria-disabled:hover:text-foreground [&_svg]:size-4"

function PeekSlideshow() {
  const { ref, index, count, canPrev, canNext, goTo } = useSnapCarousel()
  const total = count || slides.length

  // Steps one slide at a time; the hook's own `next` pages by a viewport,
  // which would skip slides here.
  const step = (delta: 1 | -1) => goTo(index + delta)

  return (
    <section
      data-slot="slideshow"
      aria-roledescription="carousel"
      aria-labelledby="slideshow-peek-title"
      className="py-10 md:py-14"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault()
          step(1)
        } else if (event.key === "ArrowLeft") {
          event.preventDefault()
          step(-1)
        }
      }}
    >
      <div className="mx-auto mb-6 flex max-w-7xl items-end justify-between gap-6 px-5 md:mb-8 md:px-10">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
            {store.name}
          </p>
          <h2
            id="slideshow-peek-title"
            className="mt-2 text-2xl font-medium tracking-tight md:text-3xl"
          >
            Made for long days at the desk
          </h2>
        </div>
        <Controls
          className="hidden md:flex"
          index={index}
          total={total}
          canPrev={canPrev}
          canNext={canNext}
          onStep={step}
        />
      </div>

      {/*
       * The browser does the scrolling (touch, trackpad and keyboard all work
       * natively) and snaps each slide to the page margin, so the next one
       * always peeks in from the right.
       */}
      <div
        ref={ref}
        data-slot="slideshow-viewport"
        className="flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-3 overflow-x-auto overscroll-x-contain px-5 md:scroll-px-10 md:gap-5 md:px-10 [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, position) => {
          const active = position === index
          return (
            <div
              key={slide.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${position + 1} of ${slides.length}: ${slide.title}`}
              data-slot="slideshow-slide"
              data-active={active || undefined}
              className="relative aspect-[4/5] w-[86%] shrink-0 snap-start overflow-hidden rounded-2xl bg-muted md:aspect-[16/9] md:w-[78%] lg:w-[72%]"
            >
              <StoreImage
                image={slide.image}
                // Phones crop these landscape photos to a tall 4:5 slide, so
                // they need a file about 1.8 times the slide's width.
                sizes="(min-width: 1024px) 72vw, (min-width: 768px) 78vw, 160vw"
                priority={position === 0}
                className="absolute inset-0"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-linear-to-t from-black/80 via-black/35 via-55% to-transparent"
              />
              {/* The slides that only peek are dimmed so the current one leads. */}
              <div
                aria-hidden
                className={cn(
                  "ease-out-quint absolute inset-0 bg-black/40 transition-opacity duration-400 motion-reduce:transition-none",
                  active ? "opacity-0" : "opacity-100"
                )}
              />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-10">
                <p className="text-xs font-medium tracking-[0.2em] text-white/80 uppercase">
                  {slide.eyebrow}
                </p>
                <h3 className="mt-2 max-w-lg text-2xl font-medium tracking-tight text-balance md:text-4xl">
                  {slide.title}
                </h3>
                <p className="mt-2 hidden max-w-md text-white/85 md:block">
                  {slide.body}
                </p>
                <SlideLink
                  variant="solid-on-image"
                  className="mt-5"
                  // A peeking slide's link is reachable by Tab; focusing it
                  // scrolls that slide into place.
                  onFocus={() => goTo(position)}
                >
                  {slide.cta}
                </SlideLink>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mx-auto mt-5 flex max-w-7xl justify-end px-5 md:hidden">
        <Controls
          index={index}
          total={total}
          canPrev={canPrev}
          canNext={canNext}
          onStep={step}
        />
      </div>
    </section>
  )
}

function Controls({
  index,
  total,
  canPrev,
  canNext,
  onStep,
  className,
}: {
  index: number
  total: number
  canPrev: boolean
  canNext: boolean
  onStep: (delta: 1 | -1) => void
  className?: string
}) {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <p
        data-slot="slideshow-counter"
        // Polite: the counter only changes when the shopper moves the slides.
        aria-live="polite"
        className="text-sm text-muted-foreground tabular-nums"
      >
        <span className="sr-only">Slide </span>
        <span className="text-foreground">{index + 1}</span> / {total}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          aria-label="Previous slide"
          // aria-disabled rather than disabled: a disabled button would drop
          // keyboard focus to the page when the last slide is reached.
          aria-disabled={!canPrev}
          className={arrowClassName}
          onClick={() => canPrev && onStep(-1)}
        >
          <ArrowLeftIcon aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          aria-disabled={!canNext}
          className={arrowClassName}
          onClick={() => canNext && onStep(1)}
        >
          <ArrowRightIcon aria-hidden />
        </button>
      </div>
    </div>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Headphones", "Speakers", "Keyboards", "Lighting", "Power"]}
      hint="Swipe or scroll sideways, use the arrows, or press the arrow keys. The counter follows along."
    >
      <PeekSlideshow />
    </DemoPage>
  )
}
