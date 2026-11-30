"use client"

import * as React from "react"
import { PauseIcon, PlayIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { cityOf, foodQuotes, type Testimonial } from "./testimonial-data"

const store = stores.food

const reducedQuery = "(prefers-reduced-motion: reduce)"

/*
 * Read through useSyncExternalStore with a server value of false, so the
 * first client render matches the server and then updates, and a change of
 * the system setting is picked up live.
 */
function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(reducedQuery)
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => window.matchMedia(reducedQuery).matches,
    () => false
  )
}
const half = Math.ceil(foodQuotes.length / 2)
const rows = [foodQuotes.slice(0, half), foodQuotes.slice(half)]

function WallCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure
      data-slot="testimonial"
      className="flex w-72 shrink-0 flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground md:w-80"
    >
      <Rating value={testimonial.rating} className="text-xs" />
      <blockquote className="text-[0.9375rem] leading-relaxed text-pretty">
        <p>{testimonial.quote}</p>
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-2.5 pt-1 text-sm">
        <span className="size-7 shrink-0 overflow-hidden rounded-full">
          <StoreImage
            image={testimonial.person.avatar}
            ratio={1}
            sizes="28px"
            alt=""
          />
        </span>
        <span className="font-medium">{testimonial.person.name}</span>
        <span className="text-muted-foreground">
          {cityOf(testimonial.person)}
        </span>
      </figcaption>
    </figure>
  )
}

/*
 * One drifting row. The track holds the cards twice and slides by exactly
 * one copy, so the loop is seamless; the copy is hidden from assistive tech.
 * Under reduced motion the track stands still, the copy is dropped and the
 * row becomes an ordinary scrollable list.
 */
function DriftRow({
  quotes,
  reverse,
  paused,
  reduced,
  label,
  seconds,
}: {
  quotes: Testimonial[]
  reverse: boolean
  paused: boolean
  reduced: boolean
  label: string
  seconds: number
}) {
  return (
    <div
      data-slot="testimonial-wall-row"
      role={reduced ? "region" : undefined}
      aria-label={reduced ? label : undefined}
      tabIndex={reduced ? 0 : undefined}
      className={cn(
        "overflow-hidden py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        // Soft edges, so cards slide in and out instead of being cut off.
        "[mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]",
        "motion-reduce:snap-x motion-reduce:[scrollbar-width:thin] motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]"
      )}
    >
      <div
        data-slot="testimonial-wall-track"
        data-paused={paused || undefined}
        style={{ "--marquee-duration": `${seconds}s` } as React.CSSProperties}
        className={cn(
          "animate-marquee flex w-max",
          reverse && "[animation-direction:reverse]",
          "group-hover/wall:[animation-play-state:paused] data-paused:[animation-play-state:paused]",
          "motion-reduce:animate-none motion-reduce:px-4 md:motion-reduce:px-8"
        )}
      >
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 || undefined}
            className={cn(
              "flex shrink-0 gap-4 pr-4",
              copy === 1 && "motion-reduce:hidden"
            )}
          >
            {quotes.map((testimonial) => (
              <li
                key={testimonial.id}
                className="flex motion-reduce:snap-start"
              >
                <WallCard testimonial={testimonial} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

function WallTestimonials() {
  const [paused, setPaused] = React.useState(false)
  const reduced = usePrefersReducedMotion()

  return (
    <section
      data-slot="testimonials"
      aria-labelledby="wall-heading"
      className="py-12 md:py-16"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-x-6 gap-y-4 px-4 md:px-8">
        <div className="flex flex-col gap-2">
          <h2 id="wall-heading" className="font-serif text-3xl md:text-4xl">
            Notes from the morning cup
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            What subscribers write to us, a line at a time.
          </p>
        </div>
        {/* Nothing moves under reduced motion, so there is nothing to pause. */}
        {reduced ? null : (
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((current) => !current)}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            {paused ? (
              <PlayIcon aria-hidden className="size-4" />
            ) : (
              <PauseIcon aria-hidden className="size-4" />
            )}
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> moving quotes</span>
          </button>
        )}
      </div>

      <div className="group/wall mt-8 flex flex-col gap-4">
        {rows.map((quotes, row) => (
          <DriftRow
            key={row}
            quotes={quotes}
            reverse={row === 1}
            paused={paused}
            reduced={reduced}
            label={`Customer quotes, row ${row + 1}`}
            seconds={row === 0 ? 70 : 84}
          />
        ))}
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
        The rows drift in opposite directions. Hover to hold them; the button
        stops them until you press it again.
      </PreviewHint>
      <WallTestimonials />
      <PageFiller rows={1} />
    </div>
  )
}
