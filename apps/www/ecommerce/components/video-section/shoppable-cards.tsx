"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { videos } from "@/ecommerce/data"
import type { Product, StoreVideo } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage, store } from "./shared"

function product(id: string): Product {
  const found = store.products.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Missing demo product ${id}`)
  return found
}

type Clip = {
  id: string
  title: string
  video: StoreVideo
  product: Product
}

/* Each clip is paired with the product it shows being used. */
const clips: Clip[] = [
  {
    id: "pour",
    title: "The pour",
    video: videos[0]!,
    product: product("food-ceramic-cone-dripper"),
  },
  {
    id: "beans",
    title: "The beans",
    video: videos[1]!,
    product: product("food-hearth-espresso"),
  },
  {
    id: "dose",
    title: "The dose",
    video: videos[2]!,
    product: product("food-huila-pink-bourbon"),
  },
]

const iconButtonClassName =
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default disabled:opacity-40 disabled:hover:bg-background [&_svg]:size-4"

/* True for two seconds after `trigger()`; a second add restarts the clock. */
function useAddedFlag() {
  const [added, setAdded] = React.useState(false)
  const [token, setToken] = React.useState(0)
  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2000)
    return () => window.clearTimeout(timer)
  }, [added, token])
  const trigger = React.useCallback(() => {
    setAdded(true)
    setToken((current) => current + 1)
  }, [])
  return [added, trigger] as const
}

function ClipCard({
  clip,
  index,
  active,
  shouldPlay,
  onChoose,
  onAdd,
}: {
  clip: Clip
  index: number
  active: boolean
  shouldPlay: boolean
  onChoose: () => void
  onAdd: (product: Product) => void
}) {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = React.useState(false)
  const [started, setStarted] = React.useState(false)
  const [added, trigger] = useAddedFlag()

  // Only the active clip may play; every other one is stopped, so at most
  // one film downloads and moves at a time.
  React.useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (active && shouldPlay) {
      video.muted = true
      video.play().catch(() => undefined)
    } else if (!video.paused) {
      video.pause()
    }
  }, [active, shouldPlay])

  return (
    <li
      data-slot="shoppable-clip"
      data-active={active || undefined}
      data-playing={playing || undefined}
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${clips.length}: ${clip.title}`}
      className="relative w-[78%] shrink-0 snap-center sm:w-[45%] lg:w-[calc((100%-2*1.5rem)/3)] lg:snap-start"
    >
      <div className="relative isolate aspect-[3/4] overflow-hidden rounded-lg bg-neutral-900 lg:aspect-[4/5]">
        <video
          ref={videoRef}
          aria-hidden
          src={clip.video.src}
          // Nothing downloads until this clip is the one in view.
          preload="none"
          muted
          loop
          playsInline
          width={clip.video.width}
          height={clip.video.height}
          className="absolute inset-0 -z-10 size-full object-cover"
          onPlaying={() => {
            setPlaying(true)
            setStarted(true)
          }}
          onPause={() => setPlaying(false)}
        />
        {/* The poster covers the film until its frames are moving. */}
        <div
          aria-hidden
          className={cn(
            "ease-out-quint absolute inset-0 -z-10 transition-opacity duration-500 motion-reduce:transition-none",
            started ? "opacity-0" : "opacity-100"
          )}
        >
          <StoreImage
            image={clip.video.poster}
            alt=""
            ratio={4 / 5}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 45vw, 78vw"
            maxWidth={1080}
          />
        </div>
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-b from-black/35 via-transparent via-30% to-black/10"
        />

        <p className="absolute top-3 left-3 text-sm font-medium text-white">
          {clip.title}
        </p>

        {/* Any clip that is not playing offers to play itself. */}
        {active && playing ? null : (
          <button
            type="button"
            data-slot="shoppable-clip-play"
            aria-label={`Play clip: ${clip.title}`}
            className="absolute top-1/2 left-1/2 inline-flex size-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-950 shadow-md transition-colors duration-150 outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900"
            onClick={onChoose}
          >
            <PlayIcon aria-hidden className="ml-0.5 size-5 fill-current" />
          </button>
        )}

        <div
          data-slot="shoppable-clip-product"
          className="absolute inset-x-2 bottom-2 flex items-center gap-3 rounded-md bg-background p-2 text-foreground shadow-sm sm:inset-x-3 sm:bottom-3"
        >
          <div className="size-12 shrink-0 overflow-hidden rounded-sm bg-muted">
            <StoreImage
              image={clip.product.images[0]!}
              alt=""
              ratio={1}
              sizes="48px"
              maxWidth={320}
            />
          </div>
          <div className="min-w-0 flex-1">
            <a
              href="#"
              className="line-clamp-2 rounded-sm text-sm leading-snug font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              onClick={(event) => event.preventDefault()}
            >
              {clip.product.title}
            </a>
            <Price
              price={clip.product.price}
              compareAtPrice={clip.product.compareAtPrice}
              className="text-xs"
            />
          </div>
          <button
            type="button"
            data-slot="shoppable-clip-add"
            data-added={added || undefined}
            aria-label={`Add ${clip.product.title} to bag`}
            className={cn(
              iconButtonClassName,
              added &&
                "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
            )}
            onClick={() => {
              onAdd(clip.product)
              trigger()
            }}
          >
            <span aria-hidden className="relative size-4">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={added ? "added" : "add"}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: duration.fast, ease: ease.out }}
                  className="absolute inset-0"
                >
                  {added ? <CheckIcon /> : <PlusIcon />}
                </motion.span>
              </AnimatePresence>
            </span>
          </button>
        </div>
      </div>
    </li>
  )
}

function ShoppableClips({ onAdd }: { onAdd: (product: Product) => void }) {
  const reducedMotion = useReducedMotion()
  const sectionRef = React.useRef<HTMLElement>(null)
  const { ref, index, canPrev, canNext, prev, next } =
    useSnapCarousel<HTMLUListElement>()
  const [active, setActive] = React.useState(0)
  // The shopper's own pause always wins, and stays until they press play.
  const [paused, setPaused] = React.useState(false)
  // Under reduced motion nothing plays until the shopper asks.
  const [asked, setAsked] = React.useState(false)
  const [inView, setInView] = React.useState(false)

  // Scrolling the rail hands playback to the clip that is now in view.
  const [seenIndex, setSeenIndex] = React.useState(index)
  if (index !== seenIndex) {
    setSeenIndex(index)
    setActive(index)
  }

  // Off screen, nothing plays.
  React.useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.35 }
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  const shouldPlay = inView && !paused && (!reducedMotion || asked)

  return (
    <section
      ref={sectionRef}
      data-slot="video-section"
      aria-labelledby="video-shoppable-title"
      aria-roledescription="carousel"
      className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Brewed at home
          </p>
          <h2
            id="video-shoppable-title"
            className="mt-2 font-serif text-3xl leading-tight tracking-tight md:text-4xl"
          >
            Watch it made, then make it
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-slot="shoppable-toggle"
            aria-pressed={!shouldPlay}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border bg-background pr-4 pl-3 text-sm font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-4"
            onClick={() => {
              if (shouldPlay) {
                setPaused(true)
              } else {
                setPaused(false)
                setAsked(true)
              }
            }}
          >
            {shouldPlay ? (
              <PauseIcon aria-hidden className="fill-current" />
            ) : (
              <PlayIcon aria-hidden className="fill-current" />
            )}
            {shouldPlay ? "Pause clips" : "Play clips"}
          </button>
          {/* Hidden only when every clip already fits on screen. */}
          {canPrev || canNext ? (
            <>
              <button
                type="button"
                aria-label="Previous clip"
                className={iconButtonClassName}
                disabled={!canPrev}
                onClick={prev}
              >
                <ChevronLeftIcon aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Next clip"
                className={iconButtonClassName}
                disabled={!canNext}
                onClick={next}
              >
                <ChevronRightIcon aria-hidden />
              </button>
            </>
          ) : null}
        </div>
      </div>

      <ul
        ref={ref}
        data-slot="shoppable-rail"
        className="-mx-4 mt-6 flex snap-x snap-mandatory scroll-px-4 scrollbar-none gap-4 overflow-x-auto px-4 md:-mx-8 md:scroll-px-8 md:gap-6 md:px-8 lg:mx-0 lg:px-0"
      >
        {clips.map((clip, clipIndex) => (
          <ClipCard
            key={clip.id}
            clip={clip}
            index={clipIndex}
            active={clipIndex === active}
            shouldPlay={shouldPlay}
            onChoose={() => {
              setActive(clipIndex)
              setPaused(false)
              setAsked(true)
            }}
            onAdd={onAdd}
          />
        ))}
      </ul>
    </section>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [announcement, setAnnouncement] = React.useState("")

  const add = (product: Product) => {
    cart.add(product, 1, defaultOptions(product))
    const total = cart.count + 1
    setAnnouncement(
      `${product.title} added to your bag. ${total} ${total === 1 ? "item" : "items"} in your bag.`
    )
  }

  return (
    <DemoPage
      bagCount={cart.count}
      below={
        <>
          <PreviewHint>
            One clip plays at a time, muted. Press play on another to switch, or
            pause them all with the button above the rail.
          </PreviewHint>
          <p role="status" className="sr-only">
            {announcement}
          </p>
        </>
      }
    >
      <ShoppableClips onAdd={add} />
    </DemoPage>
  )
}
