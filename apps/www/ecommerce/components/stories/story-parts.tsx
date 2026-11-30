"use client"

import type * as React from "react"
import { ChevronRightIcon, PauseIcon, PlayIcon } from "lucide-react"

import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { imageUrl } from "@/ecommerce/lib/image"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import type { Story, StorySlide } from "./data"
import { useHoldToPause } from "./use-story-player"

/*
 * The pieces both story surfaces are built from: the full-screen viewer and
 * the cards that play in place. They differ in the frame around a story,
 * not in how a story looks or behaves.
 */

export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

export const onMediaControlClassName =
  "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-white transition-colors duration-150 outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white [&_svg]:size-5"

/** One bar per slide: done bars full, the current one timed, the rest empty. */
export function StoryProgress({
  story,
  current,
  fillRef,
}: {
  story: Story
  current: number
  fillRef: React.Ref<HTMLSpanElement>
}) {
  return (
    <ol data-slot="story-progress" aria-hidden className="flex gap-1">
      {story.slides.map((slide, position) => (
        <li
          key={slide.id}
          className={cn(
            "relative h-0.5 flex-1 overflow-hidden rounded-full",
            position === current ? "bg-white/50" : "bg-white/30"
          )}
        >
          <span
            ref={position === current ? fillRef : undefined}
            className={cn(
              "absolute inset-0 origin-left bg-white",
              position < current ? "scale-x-100" : "scale-x-0"
            )}
          />
        </li>
      ))}
    </ol>
  )
}

/*
 * The current slide's photograph or clip, plus the next slide's photograph
 * loading out of sight. Each slide gets its own element (keyed by slide):
 * reusing one <img> would leave the old photo up under the new caption
 * until the new file arrived.
 */
export function StoryMedia({
  slide,
  upcoming,
  videoRef,
  sizes,
}: {
  slide: StorySlide
  /** The slide after this one, fetched ahead so stepping on is instant. */
  upcoming?: StorySlide
  videoRef: React.Ref<HTMLVideoElement>
  sizes: string
}) {
  return (
    <>
      <SlideMedia
        key={slide.id}
        slide={slide}
        videoRef={videoRef}
        sizes={sizes}
      />
      {upcoming?.kind === "image" ? (
        <StoreImage
          key={upcoming.id}
          image={upcoming.image}
          ratio={9 / 16}
          sizes={sizes}
          maxWidth={1080}
          alt=""
          aria-hidden
          loading="eager"
          className="pointer-events-none absolute inset-0 opacity-0"
        />
      ) : null}
    </>
  )
}

function SlideMedia({
  slide,
  videoRef,
  sizes,
}: {
  slide: StorySlide
  videoRef: React.Ref<HTMLVideoElement>
  sizes: string
}) {
  if (slide.kind === "video") {
    return (
      <video
        key={slide.id}
        ref={videoRef}
        data-slot="story-video"
        src={slide.video.src}
        poster={imageUrl(slide.video.poster, { width: 720, ratio: 9 / 16 })}
        aria-label={slide.video.poster.alt}
        muted
        playsInline
        preload="metadata"
        className="size-full object-cover"
        style={{
          backgroundColor: slide.video.poster.color,
          objectPosition: slide.focus,
        }}
      />
    )
  }
  return (
    <StoreImage
      image={slide.image}
      ratio={9 / 16}
      sizes={sizes}
      maxWidth={1080}
      style={{ objectPosition: slide.focus }}
    />
  )
}

/*
 * The transparent tap zones over the stage: the left third goes back, the
 * rest goes forward, as in every stories app. They are real buttons, so
 * they are reachable without a pointer; pressing and holding either one
 * pauses.
 */
export function TapZones({
  onPrev,
  onNext,
  setHeld,
  label,
}: {
  onPrev: () => void
  onNext: () => void
  setHeld: (held: boolean) => void
  /** Names the zones, e.g. "slide". */
  label: string
}) {
  const hold = useHoldToPause(setHeld)

  return (
    <div
      data-slot="story-tap-zones"
      className="absolute inset-0 flex touch-manipulation select-none [-webkit-touch-callout:none]"
      {...hold}
    >
      <button
        type="button"
        aria-label={`Previous ${label}`}
        className="h-full w-1/3 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-inset"
        onClick={onPrev}
      />
      <button
        type="button"
        aria-label={`Next ${label}`}
        className="h-full flex-1 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-inset"
        onClick={onNext}
      />
    </div>
  )
}

export function PlayPauseButton({
  ref,
  playing,
  onToggle,
  label,
  className,
}: {
  ref?: React.Ref<HTMLButtonElement>
  playing: boolean
  onToggle: () => void
  /** What is being paused, e.g. "story". */
  label: string
  className?: string
}) {
  return (
    <button
      ref={ref}
      type="button"
      data-slot="story-pause"
      aria-label={playing ? `Pause ${label}` : `Play ${label}`}
      className={cn(onMediaControlClassName, className)}
      onClick={onToggle}
    >
      {playing ? (
        <PauseIcon aria-hidden className="fill-current" />
      ) : (
        <PlayIcon aria-hidden className="fill-current" />
      )}
    </button>
  )
}

/** The product a slide is about, as a link that sits on the photograph. */
export function StoryProductLink({
  product,
  compact = false,
}: {
  product: Product
  compact?: boolean
}) {
  return (
    <a
      href="#"
      onClick={stayOnPage}
      data-slot="story-product"
      className={cn(
        "flex w-full items-center gap-3 rounded-lg bg-white text-left text-neutral-900 shadow-sm transition-colors duration-150 outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black",
        compact ? "p-1.5 pr-2" : "p-2 pr-3"
      )}
    >
      <span
        className={cn(
          "shrink-0 overflow-hidden rounded-md bg-neutral-100",
          compact ? "size-9" : "size-11"
        )}
      >
        <StoreImage image={product.images[0]!} ratio={1} sizes="44px" alt="" />
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-sm font-medium">
          <span className="sr-only">Shop </span>
          {product.title}
        </span>
        <span className="block text-xs text-neutral-600 tabular-nums">
          {formatMoney(product.price)}
        </span>
      </span>
      <span
        aria-hidden
        className={cn(
          "flex shrink-0 items-center gap-0.5 text-xs font-medium",
          compact && "sr-only"
        )}
      >
        Shop
        <ChevronRightIcon className="size-3.5" />
      </span>
    </a>
  )
}
