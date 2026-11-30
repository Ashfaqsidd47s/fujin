"use client"

import * as React from "react"
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { countLabel, DemoPage } from "./demo-page"

const store = stores.food
const collections = store.collections

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/*
 * Tracks which slide sits nearest the centre of a scroll-snap row and
 * centres a slide on request. The browser does the scrolling, so swipe,
 * trackpad and keyboard scrolling all keep working; this only reads the
 * position. (The shared `useSnapCarousel` measures from the start edge,
 * which is the wrong reference for a centred carousel.)
 */
function useCentredCarousel() {
  const ref = React.useRef<HTMLUListElement | null>(null)
  const [active, setActive] = React.useState(0)

  React.useEffect(() => {
    const scroller = ref.current
    if (!scroller) return

    let frame = 0
    const measure = () => {
      const centre = scroller.scrollLeft + scroller.clientWidth / 2
      let nearest = 0
      let distance = Number.POSITIVE_INFINITY
      Array.from(scroller.children).forEach((child, index) => {
        const slide = child as HTMLElement
        const offset = Math.abs(
          slide.offsetLeft + slide.offsetWidth / 2 - centre
        )
        if (offset < distance) {
          distance = offset
          nearest = index
        }
      })
      setActive(nearest)
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }

    schedule()
    scroller.addEventListener("scroll", schedule, { passive: true })
    const observer = new ResizeObserver(schedule)
    observer.observe(scroller)
    return () => {
      cancelAnimationFrame(frame)
      scroller.removeEventListener("scroll", schedule)
      observer.disconnect()
    }
  }, [])

  const goTo = React.useCallback((index: number) => {
    const scroller = ref.current
    if (!scroller) return
    const count = scroller.children.length
    const slide = scroller.children[Math.max(0, Math.min(index, count - 1))] as
      HTMLElement | undefined
    if (!slide) return
    scroller.scrollTo({
      left: slide.offsetLeft - (scroller.clientWidth - slide.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    })
  }, [])

  return { ref, active, goTo }
}

const controlClassName =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border bg-background transition-[opacity,background-color] duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:bg-background [&_svg]:size-4"

function FocusCarouselCollectionList() {
  const { ref: trackRef, active, goTo } = useCentredCarousel()
  const last = collections.length - 1

  return (
    <section
      data-slot="collection-list"
      aria-labelledby="collection-list-focus-title"
      className="pt-8 pb-12 md:pt-10 md:pb-16"
    >
      <div className="mx-auto max-w-7xl px-4 text-center md:px-8">
        <h2
          id="collection-list-focus-title"
          className="font-serif text-3xl tracking-tight md:text-4xl"
        >
          Stock the pantry
        </h2>
      </div>

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Collections"
        data-slot="collection-list-carousel"
        className="mt-6 md:mt-8"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault()
            goTo(active + 1)
          } else if (event.key === "ArrowLeft") {
            event.preventDefault()
            goTo(active - 1)
          }
        }}
      >
        {/*
         * Slides are a fixed share of the screen (`--slide`) and the track is
         * padded by half the remainder, so the first and last slides can
         * reach the centre too.
         */}
        <ul
          ref={trackRef}
          className="flex snap-x snap-mandatory scrollbar-none gap-3 overflow-x-auto px-[calc(50%-var(--slide)/2)] py-2 [--slide:74vw] md:gap-5 md:[--slide:60vw] lg:[--slide:min(50vw,42rem)]"
        >
          {collections.map((collection, index) => {
            const isActive = index === active
            return (
              <li
                key={collection.handle}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${collections.length}`}
                data-active={isActive || undefined}
                className="group/slide w-(--slide) shrink-0 snap-center"
              >
                <a
                  href="#"
                  onClick={(event) => {
                    event.preventDefault()
                    // A side slide comes to the centre first; only the centred
                    // one opens its collection.
                    if (!isActive) goTo(index)
                  }}
                  onFocus={() => {
                    if (!isActive) goTo(index)
                  }}
                  data-slot="collection-slide"
                  className={cn(
                    "relative block overflow-hidden rounded-xl bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    // The centre slide is full size; neighbours recede.
                    "ease-out-quint origin-center transition-[scale,opacity] duration-500",
                    "scale-[0.88] opacity-60 group-data-active/slide:scale-100 group-data-active/slide:opacity-100",
                    "motion-reduce:scale-100 motion-reduce:transition-opacity"
                  )}
                >
                  <div className="relative aspect-4/5 md:aspect-3/2 lg:aspect-16/10">
                    <StoreImage
                      image={collection.image}
                      sizes="(min-width: 1024px) min(50vw, 672px), (min-width: 768px) 60vw, 74vw"
                      maxWidth={1440}
                      alt=""
                      className="absolute inset-0"
                    />
                  </div>
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-2 p-5 text-white md:flex-row md:items-end md:justify-between md:gap-6 md:p-7">
                    <span className="flex max-w-md flex-col gap-1.5">
                      <span className="font-serif text-3xl leading-none md:text-4xl">
                        {collection.title}
                      </span>
                      <span className="text-sm text-white/85">
                        {collection.blurb}
                      </span>
                    </span>
                    {/* The call to action belongs to the centred slide only. */}
                    <span
                      aria-hidden
                      className="ease-out-quint inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-black opacity-0 transition-opacity duration-300 group-data-active/slide:opacity-100"
                    >
                      Shop {countLabel(collection.count, "item", "items")}
                      <ArrowRightIcon className="size-4" />
                    </span>
                  </div>
                </a>
              </li>
            )
          })}
        </ul>

        <div className="mx-auto mt-5 flex max-w-7xl items-center justify-center gap-4 px-4 md:mt-6 md:px-8">
          <button
            type="button"
            aria-label="Previous collection"
            className={controlClassName}
            disabled={active === 0}
            onClick={() => goTo(active - 1)}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
          <div className="flex items-center">
            {collections.map((collection, index) => (
              <button
                key={collection.handle}
                type="button"
                aria-label={`Show ${collection.title}`}
                aria-current={index === active ? "true" : undefined}
                className="group/dot inline-flex h-6 w-7 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => goTo(index)}
              >
                <span
                  className={cn(
                    "ease-out-quint h-1 w-5 rounded-full transition-[scale,background-color] duration-300",
                    index === active
                      ? "bg-foreground"
                      : "scale-x-40 bg-foreground/25 group-hover/dot:bg-foreground/50"
                  )}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label="Next collection"
            className={controlClassName}
            disabled={active === last}
            onClick={() => goTo(active + 1)}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="Swipe, use the arrows or press a side slide."
      filler={1}
    >
      <FocusCarouselCollectionList />
    </DemoPage>
  )
}
