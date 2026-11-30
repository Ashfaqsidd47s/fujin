"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlayIcon,
  XIcon,
} from "lucide-react"

import { stores } from "@/ecommerce/data"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { foodStories, type Story } from "./data"
import { DemoPage } from "./demo-page"
import {
  onMediaControlClassName,
  PlayPauseButton,
  StoryMedia,
  StoryProductLink,
  StoryProgress,
  TapZones,
} from "./story-parts"
import { useSlideTimer, useStoryPlayer } from "./use-story-player"

const store = stores.food
const stories = foodStories

const arrowClassName =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border bg-background transition-[color,background-color,opacity] duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-background [&_svg]:size-4"

function describe(story: Story) {
  const clips = story.slides.filter((slide) => slide.kind === "video").length
  const parts = [`${story.slides.length} slides`]
  if (clips > 0) parts.push(clips === 1 ? "1 clip" : `${clips} clips`)
  return parts.join(" · ")
}

/*
 * A card while it plays. It pauses itself when scrolled mostly out of view
 * or when the tab is hidden, and hands focus to its pause button when it
 * starts, because the button that started it has just been replaced.
 */
function PlayingCard({
  story,
  onStop,
}: {
  story: Story
  onStop: (reason: "finished" | "stopped") => void
}) {
  const cardRef = React.useRef<HTMLDivElement | null>(null)
  const focusTaken = React.useRef(false)
  const [inView, setInView] = React.useState(true)

  const player = useStoryPlayer({
    stories: [story],
    active: inView,
    onFinish: () => onStop("finished"),
  })
  const { slide, position, slideKey, running, playing, announce } = player
  const { fillRef, videoRef } = useSlideTimer({
    slideKey,
    kind: slide?.kind,
    running,
    onComplete: player.advance,
  })

  React.useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView((entry?.intersectionRatio ?? 0) >= 0.5),
      { threshold: [0, 0.5, 1] }
    )
    observer.observe(card)
    return () => observer.disconnect()
  }, [])

  if (!slide) return null

  return (
    <div
      ref={cardRef}
      role="group"
      aria-roledescription="story"
      aria-label={story.title}
      className="absolute inset-0 isolate text-white"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault()
          player.next()
        } else if (event.key === "ArrowLeft") {
          event.preventDefault()
          player.prev()
        } else if (event.key === "Escape") {
          event.preventDefault()
          onStop("stopped")
        }
      }}
    >
      <div className="absolute inset-0 -z-10">
        <StoryMedia
          slide={slide}
          upcoming={story.slides[position.slide + 1]}
          videoRef={videoRef}
          sizes="(min-width: 1024px) 240px, (min-width: 640px) 38vw, 62vw"
        />
      </div>

      <TapZones
        label="slide"
        onPrev={player.prev}
        onNext={player.next}
        setHeld={player.setHeld}
      />

      <div
        className={cn(
          "pointer-events-none absolute inset-0 flex flex-col justify-between transition-opacity duration-150",
          player.held && "opacity-0"
        )}
      >
        <div className="bg-linear-to-b from-black/55 to-transparent px-2.5 pt-2.5 pb-8">
          <StoryProgress
            story={story}
            current={position.slide}
            fillRef={fillRef}
          />
          <div className="mt-1.5 flex items-center gap-1">
            <p className="min-w-0 flex-1 truncate pl-0.5 text-sm font-medium">
              {story.title}
            </p>
            <PlayPauseButton
              ref={(node) => {
                // Take focus from the cover button this card replaced.
                if (node && !focusTaken.current) {
                  focusTaken.current = true
                  node.focus({ preventScroll: true })
                }
              }}
              playing={playing}
              onToggle={player.togglePlaying}
              label={`${story.title} story`}
              className="pointer-events-auto size-9 [&_svg]:size-4"
            />
            <button
              type="button"
              aria-label={`Stop ${story.title} story`}
              className={cn(
                onMediaControlClassName,
                "pointer-events-auto size-9 [&_svg]:size-4"
              )}
              onClick={() => onStop("stopped")}
            >
              <XIcon aria-hidden />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 bg-linear-to-t from-black/65 to-transparent px-2.5 pt-12 pb-2.5">
          <p
            aria-live={announce ? "polite" : "off"}
            aria-atomic
            className="text-sm leading-snug text-balance [text-shadow:0_1px_2px_rgb(0_0_0/0.4)]"
          >
            <span className="sr-only">
              Slide {position.slide + 1} of {story.slides.length}.{" "}
            </span>
            {slide.caption}
          </p>
          {slide.product ? (
            <div className="pointer-events-auto">
              <StoryProductLink product={slide.product} compact />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function StoryCard({
  story,
  active,
  onPlay,
  onStop,
}: {
  story: Story
  active: boolean
  onPlay: () => void
  onStop: () => void
}) {
  // Set when the card stops while focus is inside it, so the cover button
  // that comes back can take focus instead of leaving it on the page.
  const returnFocus = React.useRef(false)
  const frameRef = React.useRef<HTMLDivElement | null>(null)

  return (
    <div
      ref={frameRef}
      data-slot="story-card"
      data-playing={active ? "" : undefined}
      className="relative aspect-[9/16] overflow-hidden rounded-xl bg-muted"
    >
      {active ? (
        <PlayingCard
          story={story}
          onStop={() => {
            returnFocus.current =
              frameRef.current?.contains(document.activeElement) ?? false
            onStop()
          }}
        />
      ) : (
        <button
          ref={(node) => {
            if (node && returnFocus.current) {
              returnFocus.current = false
              node.focus({ preventScroll: true })
            }
          }}
          type="button"
          aria-label={`Play ${story.title} story, ${describe(story)}`}
          className="group absolute inset-0 cursor-pointer text-left text-white outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={onPlay}
        >
          <StoreImage
            image={story.cover}
            ratio={9 / 16}
            sizes="(min-width: 1024px) 240px, (min-width: 640px) 38vw, 62vw"
            className="ease-out-quint transition-[scale] duration-700 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-black/70 to-transparent p-3 pt-16"
          >
            <span className="min-w-0">
              <span className="block font-serif text-xl leading-tight">
                {story.title}
              </span>
              <span className="mt-0.5 block text-xs text-white/80">
                {describe(story)}
              </span>
            </span>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-neutral-900 transition-[scale] duration-150 group-hover:scale-105 motion-reduce:transition-none">
              <PlayIcon className="size-4 translate-x-px fill-current" />
            </span>
          </span>
        </button>
      )}
    </div>
  )
}

function StoryCards() {
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const { ref, canPrev, canNext, prev, next } =
    useSnapCarousel<HTMLUListElement>()
  const scrollable = canPrev || canNext

  return (
    <section
      data-slot="stories"
      aria-labelledby="story-cards-title"
      className="mx-auto w-full max-w-7xl pt-10 pb-4 md:pt-12"
    >
      <div className="flex items-end justify-between gap-6 px-4 md:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            From the roastery
          </p>
          <h2
            id="story-cards-title"
            className="mt-2 font-serif text-3xl tracking-tight text-balance md:text-4xl"
          >
            Watch, then brew
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Short guides from Ochre &amp; Oat. Choose one and it plays here, one
            slide at a time.
          </p>
        </div>
        <div className={cn("flex shrink-0 gap-2", !scrollable && "invisible")}>
          <button
            type="button"
            aria-label="Previous stories"
            aria-disabled={!canPrev}
            tabIndex={scrollable ? undefined : -1}
            className={arrowClassName}
            onClick={() => {
              if (canPrev) prev()
            }}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next stories"
            aria-disabled={!canNext}
            tabIndex={scrollable ? undefined : -1}
            className={arrowClassName}
            onClick={() => {
              if (canNext) next()
            }}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </div>
      </div>

      <ul
        ref={ref}
        className="relative mt-6 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto overscroll-x-contain px-4 pb-2 md:scroll-px-8 md:gap-4 md:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {stories.map((story) => (
          <li
            key={story.id}
            className="w-[62%] shrink-0 snap-start sm:w-[38%] md:w-[30%] lg:w-[calc((100%-4*1rem)/5)]"
          >
            <StoryCard
              story={story}
              active={activeId === story.id}
              onPlay={() => setActiveId(story.id)}
              onStop={() =>
                setActiveId((current) =>
                  current === story.id ? null : current
                )
              }
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Coffee", "Tea", "Pantry", "Brewing", "Subscriptions"]}
      hint="Choose a story to play it in place. Hold the card or use pause to stop it; the arrow keys step through it."
    >
      <StoryCards />
    </DemoPage>
  )
}
