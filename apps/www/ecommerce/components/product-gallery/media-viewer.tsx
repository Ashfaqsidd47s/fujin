"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  type DialogContentProps,
} from "@/registry/fujin/ui/dialog"

/*
 * The full-screen shell shared by the gallery variants: counter, close,
 * previous/next, a thumbnail strip and arrow keys. What sits on the stage is
 * up to the caller, so the lightbox variant can drop in its zoomable stage
 * while thumbnails-left shows a plain, contained photograph.
 */

export const viewerControlClassName =
  "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white ring-1 ring-white/15 transition-colors outline-none hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white disabled:cursor-default disabled:opacity-40 disabled:hover:bg-black/50 [&_svg]:size-5"

type MediaViewerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Read out as the dialog's name, e.g. "Hale Belted Wrap Coat photos". */
  title: string
  images: StoreImageData[]
  index: number
  onIndexChange: (index: number) => void
  /** Replaces the default contained photograph. */
  renderStage?: (image: StoreImageData, index: number) => React.ReactNode
  /** Extra controls between the stage and the thumbnails (zoom buttons). */
  toolbar?: React.ReactNode
  /**
   * Gets first refusal on keys pressed inside the viewer. Return `true` to
   * stop the viewer acting on the key (a zoomed stage pans with the arrows).
   */
  onStageKeyDown?: (event: React.KeyboardEvent) => boolean
  /** Receives initial focus, so stage keys work straight away. */
  initialFocus?: DialogContentProps["initialFocus"]
}

export function MediaViewer({
  open,
  onOpenChange,
  title,
  images,
  index,
  onIndexChange,
  renderStage,
  toolbar,
  onStageKeyDown,
  initialFocus,
}: MediaViewerProps) {
  const count = images.length
  const image = images[index]

  // The slide direction is derived from how the index changed, so it is
  // right whoever changed it: these buttons, the keys or a swipe on the
  // caller's stage. Stepping past either end wraps and keeps its direction.
  const [shown, setShown] = React.useState({ index, direction: 1 as 1 | -1 })
  if (shown.index !== index) {
    const wrappedForward = shown.index === count - 1 && index === 0
    const wrappedBack = shown.index === 0 && index === count - 1
    setShown({
      index,
      direction:
        wrappedForward || (!wrappedBack && index > shown.index) ? 1 : -1,
    })
  }
  const direction = shown.direction

  const goTo = (next: number) => {
    const target = (next + count) % count
    if (target !== index) onIndexChange(target)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        initialFocus={initialFocus}
        className="top-0 left-0 flex h-dvh max-h-none w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none border-0 bg-black p-0 text-white shadow-none data-[ending-style]:scale-100 data-[starting-style]:scale-100 sm:max-w-none"
        onKeyDown={(event) => {
          if (onStageKeyDown?.(event)) return
          if (event.key === "ArrowRight") {
            event.preventDefault()
            goTo(index + 1)
          } else if (event.key === "ArrowLeft") {
            event.preventDefault()
            goTo(index - 1)
          }
        }}
      >
        <div
          data-slot="media-viewer-header"
          className="flex h-16 shrink-0 items-center justify-between px-4 md:px-6"
        >
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <p
            data-slot="media-viewer-counter"
            aria-live="polite"
            aria-atomic
            className="text-sm text-white/80 tabular-nums"
          >
            <span className="sr-only">Photo </span>
            {index + 1}
            <span aria-hidden> / </span>
            <span className="sr-only"> of </span>
            {count}
          </p>
          <DialogClose aria-label="Close" className={viewerControlClassName}>
            <XIcon aria-hidden />
          </DialogClose>
        </div>

        <div
          data-slot="media-viewer-stage"
          className="relative min-h-0 flex-1 overflow-hidden"
        >
          <AnimatePresence initial={false} custom={direction}>
            {image ? (
              <motion.div
                key={index}
                custom={direction}
                variants={{
                  enter: (from: 1 | -1) => ({ x: `${from * 6}%`, opacity: 0 }),
                  center: { x: 0, opacity: 1 },
                  exit: (from: 1 | -1) => ({ x: `${from * -6}%`, opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: duration.base, ease: ease.inOut }}
                className="absolute inset-0"
              >
                {renderStage ? (
                  renderStage(image, index)
                ) : (
                  <div className="flex size-full items-center justify-center px-4 md:px-20">
                    <StoreImage
                      image={image}
                      sizes="100vw"
                      maxWidth={2400}
                      className="size-full object-contain"
                      style={{ backgroundColor: "transparent" }}
                    />
                  </div>
                )}
              </motion.div>
            ) : null}
          </AnimatePresence>

          {count > 1 ? (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                className={cn(
                  viewerControlClassName,
                  "absolute top-1/2 left-3 -translate-y-1/2 md:left-6"
                )}
                onClick={() => goTo(index - 1)}
              >
                <ChevronLeftIcon aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                className={cn(
                  viewerControlClassName,
                  "absolute top-1/2 right-3 -translate-y-1/2 md:right-6"
                )}
                onClick={() => goTo(index + 1)}
              >
                <ChevronRightIcon aria-hidden />
              </button>
            </>
          ) : null}
        </div>

        {toolbar ? (
          <div
            data-slot="media-viewer-toolbar"
            className="flex shrink-0 justify-center px-4 pt-3"
          >
            {toolbar}
          </div>
        ) : null}

        <ul
          data-slot="media-viewer-thumbnails"
          aria-label="All photos"
          className="flex shrink-0 justify-start gap-2 overflow-x-auto px-4 py-4 sm:justify-center"
        >
          {images.map((thumbnail, position) => (
            <li key={thumbnail.src} className="shrink-0">
              <button
                type="button"
                aria-label={`Show photo ${position + 1}`}
                aria-current={position === index ? "true" : undefined}
                className={cn(
                  "block w-12 cursor-pointer overflow-hidden rounded-sm opacity-50 ring-offset-2 ring-offset-black transition-opacity outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-white md:w-14",
                  position === index && "opacity-100 ring-2 ring-white/80"
                )}
                onClick={() => goTo(position)}
              >
                <StoreImage
                  image={thumbnail}
                  ratio={4 / 5}
                  sizes="56px"
                  alt=""
                />
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
