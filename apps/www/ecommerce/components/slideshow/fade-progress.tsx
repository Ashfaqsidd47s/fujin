"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage } from "./demo-page"
import { SlideLink } from "./slide-link"
import { usePageVisible, useSlideshow } from "./use-slideshow"

const store = stores.fashion

const slides = [
  {
    image: store.heroes[1]!,
    eyebrow: "Summer 2026",
    title: "The desert edit",
    body: "Ecru shirting and stone trousers, cut loose for the heat of the day and the cold that follows it.",
    cta: "Shop the edit",
    position: "object-[50%_40%]",
  },
  {
    image: store.heroes[3]!,
    eyebrow: "Linen",
    title: "Washed twice, worn for years",
    body: "Shirts and waistcoats in Portuguese linen, softened before they reach you.",
    cta: "Shop linen",
    position: "object-[68%_50%]",
  },
  {
    image: store.heroes[0]!,
    eyebrow: "Knitwear",
    title: "Shaped, never cut",
    body: "Mohair, merino and cashmere, fully fashioned on the machine so every seam is a knitted one.",
    cta: "Shop knitwear",
    position: "object-[70%_50%]",
  },
]

const SLIDE_MS = 6000

const controlClassName =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white transition-colors duration-150 outline-none hover:bg-black/60 focus-visible:ring-2 focus-visible:ring-white [&_svg]:size-4"

/*
 * Autoplay has three states. "auto" runs (unless hover, focus or a hidden
 * tab holds it); "paused" is the shopper's pause and resumes where it left
 * off; "stopped" follows any use of the arrows, bars, keys or swipe, and
 * lasts until the shopper presses play themselves.
 */
type Mode = "auto" | "paused" | "stopped"

function FadeProgressSlideshow() {
  const reducedMotion = useReducedMotion()
  const visible = usePageVisible()
  const [mode, setMode] = React.useState<Mode>("auto")
  // Reduced motion starts without autoplay; pressing play is a choice the
  // shopper is free to make.
  const [userStarted, setUserStarted] = React.useState(false)
  const [held, setHeld] = React.useState(false)

  const slideshow = useSlideshow({
    count: slides.length,
    onUserNavigate: () => setMode("stopped"),
  })
  const { index, advance } = slideshow

  const effectiveMode: Mode =
    reducedMotion && !userStarted && mode === "auto" ? "stopped" : mode
  const running = effectiveMode === "auto" && !held && visible

  /*
   * The active bar's fill is the timer: a Web Animation that scales it from
   * 0 to 1 over six seconds and advances the slide when it finishes. Pausing
   * it pauses the slideshow at exactly that point.
   */
  const fillRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const animation = React.useRef<Animation | null>(null)
  const stopped = effectiveMode === "stopped"

  React.useEffect(() => {
    const fill = fillRefs.current[index]
    if (!fill || stopped) return
    const timer = fill.animate(
      // `scale`, not `transform`: the bar's resting state is a Tailwind
      // `scale-x-*` class, and the animation must replace it, not multiply it.
      [{ scale: "0 1" }, { scale: "1 1" }],
      { duration: SLIDE_MS, easing: "linear", fill: "forwards" }
    )
    timer.pause()
    timer.onfinish = () => advance()
    animation.current = timer
    return () => {
      timer.onfinish = null
      timer.cancel()
      animation.current = null
    }
  }, [index, stopped, advance])

  React.useEffect(() => {
    const timer = animation.current
    if (!timer) return
    if (running) timer.play()
    else timer.pause()
  }, [running, index, stopped])

  const slide = slides[index]!

  return (
    <section
      data-slot="slideshow"
      aria-roledescription="carousel"
      aria-label="This season at Linnet & Oake"
      className="relative isolate h-[calc(100svh-3.5rem)] max-h-[52rem] min-h-[32rem] overflow-hidden bg-neutral-900 text-white"
      onKeyDown={slideshow.onKeyDown}
    >
      {/*
       * Hovering or focusing the slides holds autoplay. The control bar is
       * left out on purpose: pressing play there must start it at once.
       */}
      <div
        data-slot="slideshow-viewport"
        // Slide changes are read out only when the shopper made them.
        aria-live={effectiveMode === "auto" ? "off" : "polite"}
        className="absolute inset-0"
        {...slideshow.swipeProps}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHeld(true)
        }}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false)
        }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}`}
            data-slot="slideshow-slide"
            className="absolute inset-0 flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.slower, ease: ease.inOut }}
          >
            {/* Each new photograph settles from a slight zoom as it arrives. */}
            <motion.div
              className="absolute inset-0 -z-10"
              initial={{ scale: 1.05 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.4, ease: ease.out }}
            >
              <StoreImage
                image={slide.image}
                priority={index === 0}
                sizes="100vw"
                className={slide.position}
              />
            </motion.div>
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/25 via-50% to-transparent md:bg-linear-to-tr md:from-black/65 md:via-black/15"
            />
            <motion.div
              className="mx-auto mt-auto w-full max-w-7xl px-5 pb-28 md:px-10 md:pb-32"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: duration.slower,
                ease: ease.out,
                delay: 0.2,
              }}
            >
              <p className="text-xs font-medium tracking-[0.2em] text-white/80 uppercase">
                {slide.eyebrow}
              </p>
              <h2 className="mt-3 max-w-2xl font-serif text-5xl leading-[1] tracking-tight text-balance md:text-7xl">
                {slide.title}
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-white/85">
                {slide.body}
              </p>
              <SlideLink variant="solid-on-image" className="mt-6">
                {slide.cta}
              </SlideLink>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls: one progress bar per slide (each also a button), then
          pause and the arrows. */}
      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 pb-6 md:gap-6 md:px-10 md:pb-8">
          <ol className="flex flex-1 gap-2 md:max-w-md">
            {slides.map((item, position) => {
              const done = position < index
              const active = position === index
              return (
                <li key={item.title} className="flex-1">
                  <button
                    type="button"
                    aria-label={`Show slide ${position + 1} of ${slides.length}: ${item.title}`}
                    aria-current={active ? "true" : undefined}
                    data-slot="slideshow-progress"
                    className="group flex h-8 w-full cursor-pointer items-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-white"
                    onClick={() => slideshow.go(position)}
                  >
                    <span className="relative h-0.5 w-full overflow-hidden rounded-full bg-white/30 transition-[height] duration-150 group-hover:h-1">
                      <span
                        ref={(node) => {
                          fillRefs.current[position] = node
                        }}
                        className={cn(
                          "absolute inset-0 origin-left bg-white",
                          done || (active && stopped)
                            ? "scale-x-100"
                            : "scale-x-0"
                        )}
                      />
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              data-slot="slideshow-pause"
              aria-label={
                effectiveMode === "auto" ? "Pause slideshow" : "Play slideshow"
              }
              className={controlClassName}
              onClick={() => {
                if (effectiveMode === "auto") {
                  setMode("paused")
                } else {
                  setUserStarted(true)
                  setMode("auto")
                }
              }}
            >
              {effectiveMode === "auto" ? (
                <PauseIcon aria-hidden className="fill-current" />
              ) : (
                <PlayIcon aria-hidden className="fill-current" />
              )}
            </button>
            <button
              type="button"
              aria-label="Previous slide"
              className={controlClassName}
              onClick={slideshow.prev}
            >
              <ChevronLeftIcon aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              className={controlClassName}
              onClick={slideshow.next}
            >
              <ChevronRightIcon aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["New in", "Outerwear", "Knitwear", "Footwear", "Journal"]}
      hint="Slides advance every six seconds. Hovering or focusing holds them; pause, the bars or the arrows stop them."
    >
      <FadeProgressSlideshow />
    </DemoPage>
  )
}
