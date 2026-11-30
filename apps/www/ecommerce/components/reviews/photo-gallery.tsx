"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores, type Review } from "@/ecommerce/data"
import type {
  Product,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/registry/fujin/ui/dialog"

import { homeReviews } from "./review-data"
import {
  averageOf,
  cityOf,
  formatReviewDate,
  ReviewAvatar,
  stayOnPage,
  VerifiedMark,
} from "./review-parts"

const store = stores.home

type Source = ["product", number] | ["lifestyle", number]

/*
 * Which customer photo belongs to which review. The demo has no customer
 * uploads, so the store's own room shots stand in for them; every photo
 * shows the product the review is about.
 */
const plan: { review: string; product: string; photo: Source }[] = [
  { review: "home-5", product: "home-merino-throw", photo: ["lifestyle", 2] },
  {
    review: "home-1",
    product: "home-pebble-oak-mirror",
    photo: ["product", 1],
  },
  {
    review: "home-3",
    product: "home-column-table-lamp",
    photo: ["product", 1],
  },
  {
    review: "home-4",
    product: "home-arlo-boucle-lounge-chair",
    photo: ["product", 2],
  },
  {
    review: "home-2",
    product: "home-reclaimed-elm-coffee-table",
    photo: ["product", 1],
  },
  {
    review: "home-6",
    product: "home-paper-clay-vessels",
    photo: ["product", 1],
  },
  { review: "home-5", product: "home-merino-throw", photo: ["product", 1] },
  { review: "home-7", product: "home-round-jute-rug", photo: ["product", 1] },
  {
    review: "home-8",
    product: "home-speckled-dinner-plate",
    photo: ["product", 1],
  },
]

type Photo = {
  key: string
  image: StoreImageData
  review: Review
  product: Product
}

const photos: Photo[] = plan.flatMap((entry, index) => {
  const review = homeReviews.find((candidate) => candidate.id === entry.review)
  const product = store.products.find(
    (candidate) => candidate.id === entry.product
  )
  const [kind, at] = entry.photo
  const image = kind === "lifestyle" ? store.lifestyle[at] : product?.images[at]
  return review && product && image
    ? [{ key: `${entry.review}-${index}`, image, review, product }]
    : []
})

const reviewedCount = new Set(photos.map((photo) => photo.review.id)).size
const average = averageOf([
  ...new Map(photos.map((photo) => [photo.review.id, photo.review])).values(),
])

/* Every photo the same review shared, so the lightbox can show its siblings. */
function siblingsOf(photo: Photo) {
  return photos
    .map((candidate, index) => ({ candidate, index }))
    .filter(({ candidate }) => candidate.review.id === photo.review.id)
}

const stepClassName =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border bg-background transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"

function PhotoLightbox({
  index,
  onIndexChange,
  onClose,
  returnFocus,
}: {
  index: number | null
  onIndexChange: (index: number) => void
  onClose: () => void
  returnFocus: React.RefObject<HTMLElement | null>
}) {
  const [announcement, setAnnouncement] = React.useState("")
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const photo = index === null ? undefined : photos[index]

  const goTo = (next: number, from: 1 | -1) => {
    setDirection(from)
    onIndexChange(next)
    const target = photos[next]
    if (target) {
      setAnnouncement(
        `Photo ${next + 1} of ${photos.length}: ${target.review.author.name} on ${target.product.title}`
      )
    }
  }

  const step = (delta: 1 | -1) => {
    if (index === null) return
    goTo((index + delta + photos.length) % photos.length, delta)
  }

  const siblings = photo ? siblingsOf(photo) : []

  return (
    <Dialog
      open={index !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        data-slot="review-photo-dialog"
        showCloseButton={false}
        // Focus returns to the tile of the photo now on screen, which may not
        // be the one that opened the lightbox.
        finalFocus={returnFocus}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault()
            step(1)
          } else if (event.key === "ArrowLeft") {
            event.preventDefault()
            step(-1)
          }
        }}
        className="gap-0 overflow-y-auto p-0 sm:max-w-4xl md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:overflow-hidden"
      >
        {photo ? (
          <>
            <div
              data-slot="review-photo-stage"
              className="relative aspect-square overflow-hidden bg-muted md:aspect-auto md:h-[min(36rem,calc(100dvh-4rem))]"
            >
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={photo.key}
                  custom={direction}
                  variants={{
                    enter: (from: 1 | -1) => ({ opacity: 0, x: from * 24 }),
                    center: { opacity: 1, x: 0 },
                    exit: (from: 1 | -1) => ({ opacity: 0, x: from * -24 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: duration.base, ease: ease.out }}
                  className="absolute inset-0"
                >
                  <StoreImage
                    image={photo.image}
                    sizes="(min-width: 768px) 480px, 100vw"
                    maxWidth={1440}
                  />
                </motion.div>
              </AnimatePresence>
              <p className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white tabular-nums">
                {(index ?? 0) + 1} of {photos.length}
              </p>
            </div>

            <div className="flex min-h-0 flex-col md:h-[min(36rem,calc(100dvh-4rem))]">
              <div className="flex min-h-0 flex-1 flex-col gap-4 p-6 md:overflow-y-auto">
                <a
                  href="#"
                  onClick={stayOnPage}
                  data-slot="review-photo-product"
                  className="flex items-center gap-3 self-start rounded-lg border p-2 pr-4 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {photo.product.images[0] ? (
                    <span className="w-10 shrink-0 overflow-hidden rounded-md">
                      <StoreImage
                        image={photo.product.images[0]}
                        ratio={1}
                        sizes="40px"
                        alt=""
                      />
                    </span>
                  ) : null}
                  <span className="flex flex-col text-sm leading-tight">
                    <span className="font-medium">{photo.product.title}</span>
                    <Price
                      price={photo.product.price}
                      compareAtPrice={photo.product.compareAtPrice}
                      className="text-xs text-muted-foreground"
                    />
                  </span>
                </a>

                <div className="flex flex-col gap-2">
                  <Rating value={photo.review.rating} />
                  <DialogTitle className="text-lg leading-snug font-medium">
                    {photo.review.title}
                  </DialogTitle>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {photo.review.body}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <ReviewAvatar person={photo.review.author} />
                  <div className="flex flex-col gap-0.5 text-sm leading-tight">
                    <span className="font-medium">
                      {photo.review.author.name}{" "}
                      <span className="font-normal text-muted-foreground">
                        · {cityOf(photo.review.author)}
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                      {photo.review.verified ? <VerifiedMark /> : null}
                      <span>{photo.review.purchased}</span>
                      <time dateTime={photo.review.date}>
                        {formatReviewDate(photo.review.date)}
                      </time>
                    </span>
                  </div>
                </div>

                {siblings.length > 1 ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-xs text-muted-foreground">
                      {siblings.length} photos in this review
                    </p>
                    <ul className="flex gap-2">
                      {siblings.map(({ candidate, index: at }) => (
                        <li key={candidate.key}>
                          <button
                            type="button"
                            aria-label={`Photo ${at + 1} of ${photos.length}`}
                            aria-current={at === index ? "true" : undefined}
                            onClick={() => {
                              if (index !== null && at !== index) {
                                goTo(at, at > index ? 1 : -1)
                              }
                            }}
                            className={cn(
                              "block size-14 cursor-pointer overflow-hidden rounded-md opacity-60 ring-offset-2 ring-offset-background transition-opacity duration-150 outline-none hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring",
                              at === index &&
                                "opacity-100 ring-2 ring-foreground"
                            )}
                          >
                            <StoreImage
                              image={candidate.image}
                              ratio={1}
                              sizes="56px"
                              alt=""
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-3 border-t px-6 py-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => step(-1)}
                    className={stepClassName}
                  >
                    <ChevronLeftIcon aria-hidden className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => step(1)}
                    className={stepClassName}
                  >
                    <ChevronRightIcon aria-hidden className="size-4" />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Arrow keys also work
                </p>
              </div>
            </div>

            <DialogClose
              aria-label="Close"
              className="absolute top-3 right-3 inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-ring"
            >
              <XIcon aria-hidden className="size-4" />
            </DialogClose>
            <p role="status" className="sr-only">
              {announcement}
            </p>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function ReviewPhotoGallery() {
  const [index, setIndex] = React.useState<number | null>(null)
  const tiles = React.useRef<(HTMLButtonElement | null)[]>([])
  const returnFocus = React.useRef<HTMLElement | null>(null)

  const show = (next: number) => {
    setIndex(next)
    returnFocus.current = tiles.current[next] ?? null
  }

  return (
    <section
      data-slot="reviews"
      aria-labelledby="photos-heading"
      className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="flex flex-col gap-2">
          <h2 id="photos-heading" className="font-serif text-3xl md:text-4xl">
            In our customers’ homes
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            Photos shared with {reviewedCount} reviews. Open one to read what
            its owner wrote.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium tabular-nums">{average.toFixed(1)}</span>
          <Rating value={average} />
          <span className="text-muted-foreground">from photo reviews</span>
        </div>
      </div>

      <ul
        data-slot="review-photo-grid"
        className="mt-8 grid grid-flow-dense grid-cols-3 gap-2 md:grid-cols-4 md:gap-3 lg:grid-cols-6"
      >
        {photos.map((photo, position) => (
          <li
            key={photo.key}
            className={cn(
              position === 0 ? "col-span-2 row-span-2" : "aspect-square"
            )}
          >
            <button
              type="button"
              ref={(node) => {
                tiles.current[position] = node
              }}
              aria-label={`Photo ${position + 1} of ${photos.length}: ${photo.review.author.name}, ${photo.review.rating} stars, on ${photo.product.title}`}
              aria-haspopup="dialog"
              onClick={() => show(position)}
              className="group relative block size-full cursor-pointer overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <StoreImage
                image={photo.image}
                ratio={1}
                sizes={
                  position === 0
                    ? "(min-width: 1024px) 400px, (min-width: 768px) 50vw, 66vw"
                    : "(min-width: 1024px) 200px, (min-width: 768px) 25vw, 33vw"
                }
                alt=""
                className="ease-out-quint transition-transform duration-700 motion-reduce:transition-none motion-reduce:group-hover:scale-100 pointer-fine:group-hover:scale-[1.03]"
              />
            </button>
          </li>
        ))}
      </ul>

      <PhotoLightbox
        index={index}
        onIndexChange={show}
        onClose={() => setIndex(null)}
        returnFocus={returnFocus}
      />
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
        Open any photo, then use the arrows or the arrow keys to move between
        them. Escape closes and returns you to the photo you were on.
      </PreviewHint>
      <ReviewPhotoGallery />
      <PageFiller rows={1} />
    </div>
  )
}
