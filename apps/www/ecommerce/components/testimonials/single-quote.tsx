"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { beautyQuotes, cityOf, type Testimonial } from "./testimonial-data"

const store = stores.beauty

const arrowClassName =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-foreground/15 transition-colors duration-150 outline-none hover:border-foreground hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

function QuoteBody({ testimonial }: { testimonial: Testimonial }) {
  return (
    <>
      <blockquote className="font-serif text-[1.75rem] leading-[1.2] text-balance md:text-[2.75rem] md:leading-[1.15]">
        <p>
          <span aria-hidden>“</span>
          {testimonial.quote}
          <span aria-hidden>”</span>
        </p>
      </blockquote>
      <figcaption className="mt-8 flex items-center justify-center gap-3">
        <span className="size-12 shrink-0 overflow-hidden rounded-full">
          <StoreImage
            image={testimonial.person.avatar}
            ratio={1}
            sizes="48px"
            alt=""
          />
        </span>
        <span className="flex flex-col text-left text-sm leading-tight">
          <span className="font-medium">{testimonial.person.name}</span>
          <span className="text-muted-foreground">
            {cityOf(testimonial.person)}
          </span>
        </span>
      </figcaption>
    </>
  )
}

function SingleQuoteTestimonials({ quotes }: { quotes: Testimonial[] }) {
  const [index, setIndex] = React.useState(0)
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const [announcement, setAnnouncement] = React.useState("")
  const current = quotes[index]

  const step = (delta: 1 | -1) => {
    const next = (index + delta + quotes.length) % quotes.length
    setDirection(delta)
    setIndex(next)
    const target = quotes[next]
    if (target) {
      setAnnouncement(
        `Quote ${next + 1} of ${quotes.length}, from ${target.person.name}: ${target.quote}`
      )
    }
  }

  return (
    <section
      data-slot="testimonials"
      aria-roledescription="carousel"
      aria-label="What customers say"
      className="bg-muted/50 px-4 py-16 md:px-8 md:py-24"
      onKeyDown={(event) => {
        if (
          event.target instanceof HTMLElement &&
          event.target.closest("button")
        ) {
          if (event.key === "ArrowRight") step(1)
          if (event.key === "ArrowLeft") step(-1)
        }
      }}
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          In their words
        </p>

        {/*
         * Every quote sits invisibly in the same grid cell, so the stage is
         * always as tall as the longest one and the controls never jump.
         * The visible quote is layered on top and animated.
         */}
        <div className="relative mt-8 grid w-full">
          {quotes.map((testimonial) => (
            <figure
              key={testimonial.id}
              aria-hidden
              className="invisible col-start-1 row-start-1"
            >
              <QuoteBody testimonial={testimonial} />
            </figure>
          ))}
          <AnimatePresence initial={false} custom={direction}>
            {current ? (
              <motion.figure
                key={current.id}
                data-slot="testimonial"
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${quotes.length}`}
                custom={direction}
                variants={{
                  enter: (from: 1 | -1) => ({ opacity: 0, x: from * 32 }),
                  center: {
                    opacity: 1,
                    x: 0,
                    transition: {
                      duration: duration.slow,
                      ease: ease.out,
                      delay: duration.fast,
                    },
                  },
                  exit: (from: 1 | -1) => ({
                    opacity: 0,
                    x: from * -32,
                    transition: { duration: duration.fast, ease: ease.in },
                  }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                className="absolute inset-0 flex flex-col justify-center"
              >
                <QuoteBody testimonial={current} />
              </motion.figure>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="mt-10 flex items-center gap-6">
          <button
            type="button"
            aria-label="Previous quote"
            onClick={() => step(-1)}
            className={arrowClassName}
          >
            <ArrowLeftIcon aria-hidden className="size-4" />
          </button>
          <p
            aria-hidden
            className="min-w-14 font-mono text-xs text-muted-foreground tabular-nums"
          >
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(quotes.length).padStart(2, "0")}
          </p>
          <button
            type="button"
            aria-label="Next quote"
            onClick={() => step(1)}
            className={arrowClassName}
          >
            <ArrowRightIcon aria-hidden className="size-4" />
          </button>
        </div>
        <p role="status" className="sr-only">
          {announcement}
        </p>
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
      <PreviewHint className="mx-4 my-6 md:mx-auto">
        Step through with the arrows; with focus on an arrow, the arrow keys
        work too.
      </PreviewHint>
      <SingleQuoteTestimonials quotes={beautyQuotes} />
      <PageFiller rows={1} />
    </div>
  )
}
