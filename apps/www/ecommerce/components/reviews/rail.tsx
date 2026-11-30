"use client"

import * as React from "react"
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { stores, type Review } from "@/ecommerce/data"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { headphoneReviews } from "./review-data"
import {
  cityOf,
  formatReviewDate,
  ReviewAvatar,
  stayOnPage,
  VerifiedMark,
} from "./review-parts"
import { useRailPaging } from "./use-rail-paging"

const store = stores.tech
const product = store.products.find(
  (candidate) => candidate.id === "tech-h1-headphones"
)

/* A rail is a highlight reel: the most useful reviews lead. */
const reviews = [...headphoneReviews].sort((a, b) => b.helpful - a.helpful)

const arrowClassName =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border bg-background transition-[background-color,opacity] duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-35 disabled:hover:bg-background"

/*
 * The body is clamped to three lines so cards line up; "Read more" appears
 * only when the text really overflows, measured after layout and again on
 * resize, never guessed from the character count.
 */
function ClampedBody({ text }: { text: string }) {
  const ref = React.useRef<HTMLParagraphElement>(null)
  const [overflows, setOverflows] = React.useState(false)
  const [expanded, setExpanded] = React.useState(false)
  const bodyId = React.useId()

  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new ResizeObserver(() => {
      // Measured only while clamped; once expanded, the button must stay.
      if (node.dataset.expanded === "true") return
      setOverflows(node.scrollHeight > node.clientHeight + 1)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="flex flex-col items-start gap-1.5">
      <p
        ref={ref}
        id={bodyId}
        data-expanded={expanded}
        className={cn(
          "text-sm leading-relaxed text-pretty text-muted-foreground",
          !expanded && "line-clamp-3"
        )}
      >
        {text}
      </p>
      {overflows ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={bodyId}
          onClick={() => setExpanded((current) => !current)}
          className="-mx-1 inline-flex h-7 cursor-pointer items-center rounded-sm px-1 text-sm font-medium underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      ) : null}
    </div>
  )
}

function ReviewCard({
  review,
  position,
  total,
}: {
  review: Review
  position: number
  total: number
}) {
  const titleId = React.useId()

  return (
    <li
      data-slot="review-rail-item"
      aria-label={`${position} of ${total}`}
      className="flex w-[82%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2.5rem)/3)]"
    >
      <article
        data-slot="review-card"
        aria-labelledby={titleId}
        className="flex w-full flex-col gap-4 rounded-xl border bg-card p-5 text-card-foreground md:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <Rating value={review.rating} />
          <time
            dateTime={review.date}
            className="text-xs text-muted-foreground"
          >
            {formatReviewDate(review.date)}
          </time>
        </div>
        <div className="flex flex-col gap-2">
          <h3 id={titleId} className="font-medium text-pretty">
            {review.title}
          </h3>
          <ClampedBody text={review.body} />
        </div>
        <div className="mt-auto flex items-center gap-3 border-t pt-4">
          <ReviewAvatar person={review.author} />
          <div className="flex min-w-0 flex-col gap-0.5 text-sm leading-tight">
            <span className="font-medium">
              {review.author.name}{" "}
              <span className="font-normal text-muted-foreground">
                · {cityOf(review.author)}
              </span>
            </span>
            <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
              {review.verified ? <VerifiedMark /> : null}
              <span>Colour: {review.purchased}</span>
            </span>
          </div>
        </div>
      </article>
    </li>
  )
}

function ReviewRail() {
  const { ref: railRef, canPrev, canNext } = useSnapCarousel<HTMLUListElement>()
  const page = useRailPaging(railRef)
  const rating = product?.rating

  return (
    <section
      data-slot="reviews"
      aria-labelledby="rail-heading"
      className="mx-auto max-w-7xl py-10 md:py-14"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-4 md:px-8">
        <div className="flex flex-col gap-2">
          <h2 id="rail-heading" className="text-2xl font-medium tracking-tight">
            What owners say
          </h2>
          {rating ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="font-medium tabular-nums">
                {rating.average.toFixed(1)}
              </span>
              <Rating value={rating.average} count={rating.count} />
              <a
                href="#"
                onClick={stayOnPage}
                className="inline-flex h-7 items-center gap-1 rounded-sm font-medium underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                Read all {rating.count.toLocaleString("en-US")} reviews
                <ArrowRightIcon aria-hidden className="size-3.5" />
              </a>
            </div>
          ) : null}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous reviews"
            aria-controls="review-rail"
            disabled={!canPrev}
            onClick={() => page(-1)}
            className={arrowClassName}
          >
            <ChevronLeftIcon aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next reviews"
            aria-controls="review-rail"
            disabled={!canNext}
            onClick={() => page(1)}
            className={arrowClassName}
          >
            <ChevronRightIcon aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      {/*
       * Native scroll-snap: swipe, trackpad and the arrow keys (the rail is
       * focusable) all scroll it, and the buttons page by a screenful.
       */}
      <ul
        ref={railRef}
        id="review-rail"
        tabIndex={0}
        aria-label="Highlighted reviews"
        className="mt-6 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain px-4 pb-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:scroll-px-8 md:gap-5 md:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {reviews.map((review, index) => (
          <ReviewCard
            key={review.id}
            review={review}
            position={index + 1}
            total={reviews.length}
          />
        ))}
      </ul>
      <p className="mt-2 px-4 text-xs text-muted-foreground md:px-8">
        Showing the most helpful reviews first.
      </p>
    </section>
  )
}

export default function Preview() {
  const image = product?.images[0]

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-7xl items-center px-4 md:px-8">
          <span className="text-lg font-semibold tracking-tight">
            {store.name}
          </span>
        </div>
      </header>
      {product && image ? (
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 pt-8 md:px-8">
          <div className="w-14 shrink-0 overflow-hidden rounded-md bg-muted">
            <StoreImage image={image} ratio={1} sizes="56px" alt="" />
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="truncate text-sm font-medium">{product.title}</p>
            <p className="text-xs text-muted-foreground">{product.blurb}</p>
          </div>
        </div>
      ) : null}
      <PreviewHint className="mx-4 mt-6 md:mx-auto">
        Use the arrows, swipe, or focus the rail and press the arrow keys. Long
        reviews open with Read more.
      </PreviewHint>
      <ReviewRail />
      <PageFiller rows={1} />
    </div>
  )
}
