"use client"

import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage } from "./demo-page"
import { SlideLink } from "./slide-link"
import { useSlideshow } from "./use-slideshow"

const store = stores.home
const collection = (handle: string) =>
  store.collections.find((item) => item.handle === handle)!

const slides = [
  {
    collection: collection("seating"),
    title: "Sit low, stay long",
    body: "Deep seats, feather-wrapped cushions and frames built in beech and oak. Every piece is made to order in eight weeks.",
    cta: "Shop seating",
  },
  {
    collection: collection("lighting"),
    title: "Light for the hour after dusk",
    body: "Plaster, linen and turned wood, with warm bulbs that soften a room rather than fill it.",
    cta: "Shop lighting",
  },
  {
    collection: collection("textiles"),
    title: "Wool, linen and nothing synthetic",
    body: "Throws, cushions and rugs in undyed natural fibres, woven in Lancashire and the Douro valley.",
    cta: "Shop textiles",
  },
]

const pad = (value: number) => String(value).padStart(2, "0")

/*
 * The two halves travel in opposite directions: going forwards, the text
 * rises out of view while the next photograph drops in from above. Going
 * backwards reverses both.
 */
const textVariants = {
  enter: (direction: 1 | -1) => ({ y: `${direction * 100}%`, opacity: 0 }),
  center: { y: 0, opacity: 1 },
  exit: (direction: 1 | -1) => ({ y: `${direction * -100}%`, opacity: 0 }),
}
const imageVariants = {
  enter: (direction: 1 | -1) => ({ y: `${direction * -100}%` }),
  center: { y: 0 },
  exit: (direction: 1 | -1) => ({ y: `${direction * 100}%` }),
}
// Reduced motion: no travel at all, just a quick cross-fade in place.
const fadeVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
}
const transition = { duration: duration.slower, ease: ease.inOut }
const fadeTransition = { duration: duration.base, ease: ease.inOut }

const arrowClassName =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-foreground/20 text-foreground transition-colors duration-150 outline-none hover:border-foreground hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted [&_svg]:size-4"

function SplitScreenSlideshow() {
  const reducedMotion = useReducedMotion()
  const slideshow = useSlideshow({ count: slides.length })
  const { index, direction } = slideshow
  const slide = slides[index]!

  return (
    <section
      data-slot="slideshow"
      aria-roledescription="carousel"
      aria-label="Collections at Hollin & Ash"
      className="grid h-[calc(100svh-3.5rem)] max-h-[48rem] min-h-[38rem] grid-rows-[minmax(0,5fr)_minmax(0,7fr)] md:grid-cols-2 md:grid-rows-1"
      onKeyDown={slideshow.onKeyDown}
      {...slideshow.swipeProps}
    >
      {/* Text half. On phones it sits under the photograph. */}
      <div className="relative order-2 flex flex-col overflow-hidden bg-muted px-5 pt-6 pb-5 md:order-1 md:px-10 md:py-10 lg:px-16">
        <ol aria-label="Collections" className="hidden gap-6 text-sm md:flex">
          {slides.map((item, position) => (
            <li key={item.collection.handle}>
              <button
                type="button"
                aria-current={position === index ? "true" : undefined}
                className={cn(
                  "relative cursor-pointer rounded-sm py-1 tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  position === index
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
                onClick={() => slideshow.go(position)}
              >
                {pad(position + 1)} {item.collection.title}
                {position === index ? (
                  <motion.span
                    layoutId="split-screen-index"
                    transition={transition}
                    className="absolute inset-x-0 -bottom-px h-px bg-foreground"
                  />
                ) : null}
              </button>
            </li>
          ))}
        </ol>

        <div
          data-slot="slideshow-viewport"
          aria-live="polite"
          className="relative min-h-0 flex-1"
        >
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}`}
              data-slot="slideshow-slide"
              custom={direction}
              variants={reducedMotion ? fadeVariants : textVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={reducedMotion ? fadeTransition : transition}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
                {slide.collection.title}
              </p>
              <h2 className="mt-3 max-w-md font-serif text-4xl leading-[1.02] tracking-tight text-balance md:text-6xl">
                {slide.title}
              </h2>
              <p className="mt-4 line-clamp-3 max-w-sm text-base leading-relaxed text-muted-foreground md:line-clamp-none">
                {slide.body}
              </p>
              <SlideLink className="mt-6 self-start md:mt-8">
                {slide.cta}
              </SlideLink>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground tabular-nums">
            <span className="text-foreground">{pad(index + 1)}</span> /{" "}
            {pad(slides.length)}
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

      {/* Image half: moves against the text. */}
      <div className="relative order-1 overflow-hidden bg-muted md:order-2">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={index}
            custom={direction}
            variants={reducedMotion ? fadeVariants : imageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={reducedMotion ? fadeTransition : transition}
            className="absolute inset-0"
          >
            <StoreImage
              image={slide.collection.image}
              priority={index === 0}
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Seating", "Lighting", "Ceramics", "Table", "Textiles"]}
      hint="Use the arrows, the numbered list, the arrow keys or a swipe. The two halves move in opposite directions."
    >
      <SplitScreenSlideshow />
    </DemoPage>
  )
}
