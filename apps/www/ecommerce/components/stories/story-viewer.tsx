"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"
import { motion } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/registry/fujin/ui/dialog"

import type { Story } from "./data"
import {
  onMediaControlClassName,
  PlayPauseButton,
  StoryMedia,
  StoryProductLink,
  StoryProgress,
  TapZones,
} from "./story-parts"
import { useSlideTimer, useStoryPlayer } from "./use-story-player"

const storyArrowClassName =
  "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition-colors duration-150 outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white [&_svg]:size-5"

type StoryViewerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  stories: Story[]
  /** The story to start from when the viewer opens. */
  startAt: number
  /** Shown before the story title, e.g. the store or product name. */
  owner: string
  /** Reports each story as it is shown, so the caller can mark it seen. */
  onStoryShown?: (index: number) => void
  /**
   * A product whose page this is: slides about it carry no product link,
   * since the shopper is already there.
   */
  currentProductId?: string
}

/*
 * The full-screen story viewer. On a phone the story fills the screen; on
 * larger screens it is a 9:16 column on black with previous and next story
 * buttons either side. Built on the Fujin Dialog, so focus is trapped
 * while it is open, Escape closes it and focus returns to the trigger.
 */
export function StoryViewer(props: StoryViewerProps) {
  const { open, onOpenChange } = props
  // Focus starts on pause, so Space stops the story straight away.
  const pauseRef = React.useRef<HTMLButtonElement | null>(null)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="story-viewer"
        showCloseButton={false}
        initialFocus={pauseRef}
        className="top-0 left-0 flex h-dvh max-h-none w-screen max-w-none translate-x-0 translate-y-0 items-center justify-center gap-0 overflow-hidden rounded-none border-0 bg-black p-0 text-white shadow-none data-[ending-style]:scale-100 data-[starting-style]:scale-100 sm:max-w-none"
      >
        {/* Mounted only while open, so every opening starts fresh at the
            chosen story. */}
        {open ? <ViewerBody {...props} pauseRef={pauseRef} /> : null}
      </DialogContent>
    </Dialog>
  )
}

function ViewerBody({
  pauseRef,
  onOpenChange,
  stories,
  startAt,
  owner,
  onStoryShown,
  currentProductId,
}: StoryViewerProps & {
  pauseRef: React.Ref<HTMLButtonElement>
}) {
  const player = useStoryPlayer({
    stories,
    initialStory: startAt,
    onFinish: () => onOpenChange(false),
  })
  const { story, slide, position, slideKey, running, playing, announce } =
    player
  const { fillRef, videoRef } = useSlideTimer({
    slideKey,
    kind: slide?.kind,
    running,
    onComplete: player.advance,
  })

  React.useEffect(() => {
    onStoryShown?.(position.story)
  }, [onStoryShown, position.story])

  if (!story || !slide) return null

  const product =
    slide.product && slide.product.id !== currentProductId
      ? slide.product
      : undefined

  return (
    <div
      className="relative flex size-full items-center justify-center md:gap-8"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault()
          player.next()
        } else if (event.key === "ArrowLeft") {
          event.preventDefault()
          player.prev()
        }
      }}
    >
      <DialogTitle className="sr-only">
        {owner} stories: {story.title}
      </DialogTitle>

      <button
        type="button"
        aria-label="Previous story"
        className={cn(storyArrowClassName, "hidden md:inline-flex")}
        onClick={player.prevStory}
      >
        <ChevronLeftIcon aria-hidden />
      </button>

      <div
        data-slot="story-viewer-stage"
        className="relative isolate h-full w-full overflow-hidden bg-neutral-900 md:aspect-[9/16] md:h-[min(calc(100dvh-2rem),52rem)] md:w-auto md:rounded-xl"
      >
        <motion.div
          key={story.id}
          className="absolute inset-0 -z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: duration.base, ease: ease.out }}
        >
          <StoryMedia
            slide={slide}
            upcoming={story.slides[position.slide + 1]}
            videoRef={videoRef}
            sizes="(min-width: 768px) 470px, 100vw"
          />
        </motion.div>

        <TapZones
          label="slide"
          onPrev={player.prev}
          onNext={player.next}
          setHeld={player.setHeld}
        />

        {/* While held, the chrome steps aside so the photo can be seen
            whole, as in every stories app. */}
        <div
          data-slot="story-viewer-chrome"
          className={cn(
            "pointer-events-none absolute inset-0 flex flex-col justify-between transition-opacity duration-150",
            player.held && "opacity-0"
          )}
        >
          <div className="bg-linear-to-b from-black/55 to-transparent px-3 pt-3 pb-10">
            <StoryProgress
              story={story}
              current={position.slide}
              fillRef={fillRef}
            />
            <div className="mt-3 flex items-center gap-2">
              <span className="size-8 shrink-0 overflow-hidden rounded-full ring-1 ring-white/40">
                <StoreImage image={story.cover} ratio={1} sizes="32px" alt="" />
              </span>
              <p className="min-w-0 flex-1 truncate text-sm">
                <span className="text-white/75">{owner} · </span>
                <span className="font-medium">{story.title}</span>
              </p>
              <PlayPauseButton
                ref={pauseRef}
                playing={playing}
                onToggle={player.togglePlaying}
                label="story"
                className="pointer-events-auto"
              />
              <DialogClose
                aria-label="Close stories"
                className={cn(onMediaControlClassName, "pointer-events-auto")}
              >
                <XIcon aria-hidden />
              </DialogClose>
            </div>
          </div>

          <div className="flex flex-col gap-3 bg-linear-to-t from-black/65 to-transparent px-4 pt-16 pb-5">
            <p
              aria-live={announce ? "polite" : "off"}
              aria-atomic
              className="text-[0.9375rem] leading-snug text-balance [text-shadow:0_1px_2px_rgb(0_0_0/0.4)]"
            >
              <span className="sr-only">
                {story.title}, slide {position.slide + 1} of{" "}
                {story.slides.length}.{" "}
              </span>
              {slide.caption}
            </p>
            {product ? (
              <div className="pointer-events-auto">
                <StoryProductLink product={product} />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-label="Next story"
        className={cn(storyArrowClassName, "hidden md:inline-flex")}
        onClick={player.nextStory}
      >
        <ChevronRightIcon aria-hidden />
      </button>
    </div>
  )
}
