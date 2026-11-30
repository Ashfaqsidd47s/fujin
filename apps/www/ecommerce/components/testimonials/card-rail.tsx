"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { cityOf, fashionQuotes, type Testimonial } from "./testimonial-data"
import { useRailPaging } from "./use-rail-paging"

const store = stores.fashion

const arrowClassName =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border transition-[background-color,opacity] duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"

/*
 * Where the rail is, as a thumb on a hairline: its width is the share of
 * cards on screen, its offset follows the scroll exactly. Read from scroll
 * and resize events, never during render.
 */
function useScrollProgress(ref: React.RefObject<HTMLElement | null>) {
  const [progress, setProgress] = React.useState({ size: 1, offset: 0 })

  React.useEffect(() => {
    const scroller = ref.current
    if (!scroller) return
    let frame = 0
    const measure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const { scrollLeft, scrollWidth, clientWidth } = scroller
        const size = scrollWidth > 0 ? clientWidth / scrollWidth : 1
        // Offset in units of the thumb's own width, for translateX(%).
        const offset = clientWidth > 0 ? scrollLeft / clientWidth : 0
        setProgress((current) =>
          current.size === size && current.offset === offset
            ? current
            : { size, offset }
        )
      })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(scroller)
    scroller.addEventListener("scroll", measure, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      scroller.removeEventListener("scroll", measure)
    }
  }, [ref])

  return progress
}

function PortraitCard({
  testimonial,
  position,
  total,
}: {
  testimonial: Testimonial
  position: number
  total: number
}) {
  return (
    <li
      data-slot="testimonial-rail-item"
      aria-label={`${position} of ${total}`}
      className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)]"
    >
      <figure data-slot="testimonial" className="flex flex-col gap-5">
        <div className="overflow-hidden rounded-xl bg-muted">
          <StoreImage
            image={testimonial.person.avatar}
            // Landscape crop: the face reads at a glance and the quote
            // stays above the fold.
            ratio={4 / 3}
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 78vw"
            className="object-[50%_30%]"
            alt={testimonial.person.avatar.alt}
          />
        </div>
        <blockquote className="font-serif text-xl leading-snug text-pretty md:text-[1.375rem]">
          <p>
            <span aria-hidden>“</span>
            {testimonial.quote}
            <span aria-hidden>”</span>
          </p>
        </blockquote>
        <figcaption className="mt-auto text-sm">
          <span className="font-medium">{testimonial.person.name}</span>
          <span className="text-muted-foreground">
            {" "}
            · {cityOf(testimonial.person)}
          </span>
        </figcaption>
      </figure>
    </li>
  )
}

function CardRailTestimonials({ quotes }: { quotes: Testimonial[] }) {
  const { ref: railRef, canPrev, canNext } = useSnapCarousel<HTMLUListElement>()
  const page = useRailPaging(railRef)
  const progress = useScrollProgress(railRef)

  return (
    <section
      data-slot="testimonials"
      aria-labelledby="card-rail-heading"
      className="mx-auto max-w-7xl py-12 md:py-16"
    >
      <div className="flex items-end justify-between gap-6 px-4 md:px-8">
        <div className="flex flex-col gap-2">
          <h2
            id="card-rail-heading"
            className="font-serif text-3xl text-balance md:text-4xl"
          >
            Worn, and worn again
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            From people who have kept our pieces for years.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            aria-label="Previous quotes"
            aria-controls="testimonial-rail"
            disabled={!canPrev}
            onClick={() => page(-1)}
            className={arrowClassName}
          >
            <ArrowLeftIcon aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next quotes"
            aria-controls="testimonial-rail"
            disabled={!canNext}
            onClick={() => page(1)}
            className={arrowClassName}
          >
            <ArrowRightIcon aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      <ul
        ref={railRef}
        id="testimonial-rail"
        tabIndex={0}
        aria-label="Customer quotes"
        className="mt-8 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-5 overflow-x-auto overscroll-x-contain px-4 pb-2 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:scroll-px-8 md:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {quotes.map((testimonial, index) => (
          <PortraitCard
            key={testimonial.id}
            testimonial={testimonial}
            position={index + 1}
            total={quotes.length}
          />
        ))}
      </ul>

      <div className="mt-8 px-4 md:px-8">
        <div
          aria-hidden
          data-slot="testimonial-rail-progress"
          className="relative h-0.5 overflow-hidden rounded-full bg-border"
        >
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-foreground"
            style={{
              width: `${progress.size * 100}%`,
              transform: `translateX(${progress.offset * 100}%)`,
            }}
          />
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <div className="min-h-svh bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-7xl items-center px-4 md:px-8">
          <span className="font-serif text-xl">{store.name}</span>
        </div>
      </header>
      <PreviewHint className="mx-4 mt-6 md:mx-auto">
        Swipe, use the arrows, or focus the rail and press the arrow keys. The
        line underneath shows where you are.
      </PreviewHint>
      <CardRailTestimonials quotes={fashionQuotes} />
      <PageFiller rows={1} />
    </div>
  )
}
