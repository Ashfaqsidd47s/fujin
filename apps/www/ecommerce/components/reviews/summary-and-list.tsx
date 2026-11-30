"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  StarIcon,
  ThumbsUpIcon,
  XIcon,
} from "lucide-react"
import { motion } from "motion/react"

import { stores, type Review } from "@/ecommerce/data"
import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/fujin/ui/native-select"

import { fashionReviews } from "./review-data"
import {
  averageOf,
  cityOf,
  formatReviewDate,
  ReviewAvatar,
  VerifiedMark,
} from "./review-parts"

const store = stores.fashion
const product = store.products.find(
  (candidate) => candidate.id === "lo-lumen-mohair-crewneck"
)

const PAGE_SIZE = 4

const sorts = {
  recent: { label: "Most recent" },
  helpful: { label: "Most helpful" },
  highest: { label: "Highest rated" },
  lowest: { label: "Lowest rated" },
} as const

type SortId = keyof typeof sorts

const starWords = ["", "one", "two", "three", "four", "five"]

function sortReviews(
  reviews: Review[],
  sort: SortId,
  helpfulCount: (review: Review) => number
) {
  const sorted = [...reviews]
  // Ties fall back to the newest first, so the order never looks random.
  const byDate = (a: Review, b: Review) => b.date.localeCompare(a.date)
  switch (sort) {
    case "helpful":
      return sorted.sort((a, b) => helpfulCount(b) - helpfulCount(a))
    case "highest":
      return sorted.sort((a, b) => b.rating - a.rating || byDate(a, b))
    case "lowest":
      return sorted.sort((a, b) => a.rating - b.rating || byDate(a, b))
    default:
      return sorted.sort(byDate)
  }
}

/*
 * One row of the distribution. The whole row is the filter button, so the
 * target is the full width of the bar, not a tiny star label.
 */
function DistributionRow({
  stars,
  count,
  total,
  active,
  dimmed,
  order,
  onToggle,
}: {
  stars: number
  count: number
  total: number
  active: boolean
  dimmed: boolean
  order: number
  onToggle: () => void
}) {
  const share = total === 0 ? 0 : count / total
  const word = starWords[stars]

  return (
    <li>
      <button
        type="button"
        data-slot="review-distribution-row"
        aria-pressed={active}
        disabled={count === 0}
        aria-label={
          count === 0
            ? `No ${word}-star reviews`
            : `${active ? "Showing" : "Show"} ${count} ${word}-star ${count === 1 ? "review" : "reviews"}`
        }
        onClick={onToggle}
        className={cn(
          "group flex h-9 w-full cursor-pointer items-center gap-3 rounded-md px-2 text-sm transition-[opacity,background-color] duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:hover:bg-transparent",
          active && "bg-muted",
          dimmed && "opacity-45"
        )}
      >
        <span className="flex w-7 shrink-0 items-center gap-0.5 tabular-nums">
          {stars}
          <StarIcon aria-hidden className="size-3 fill-current" />
        </span>
        <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted group-hover:bg-background group-aria-pressed:bg-background">
          {/*
           * The fill is scaled, not sized, so it runs on the compositor.
           * MotionConfig drops the scale animation under reduced motion and
           * the bar simply appears at its final length.
           */}
          <motion.span
            aria-hidden
            className="absolute inset-0 origin-left rounded-full bg-foreground"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: share }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{
              duration: duration.slower,
              ease: ease.out,
              delay: order * stagger,
            }}
          />
        </span>
        <span className="w-6 shrink-0 text-right text-muted-foreground tabular-nums">
          {count}
        </span>
      </button>
    </li>
  )
}

/*
 * Fit, from the reviewers' own tags: runs small, true to size, runs large.
 * A marker on a three-point scale says more than a sentence alone.
 */
function FitScale({ reviews }: { reviews: Review[] }) {
  const tagged = reviews.filter((review) => review.tag)
  if (tagged.length === 0) return null
  const score = (tag?: string) =>
    tag === "Runs small" ? -1 : tag === "Runs large" ? 1 : 0
  const mean =
    tagged.reduce((sum, review) => sum + score(review.tag), 0) / tagged.length
  const trueToSize = tagged.filter((review) => score(review.tag) === 0).length
  const position = 50 + mean * 50

  return (
    <div data-slot="review-fit" className="flex flex-col gap-3">
      <h3 className="text-sm font-medium">How it fits</h3>
      <div
        role="img"
        aria-label={`${trueToSize} of ${tagged.length} reviewers say it is true to size`}
        className="relative h-1.5 rounded-full bg-muted"
      >
        <span
          aria-hidden
          className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground"
          style={{ left: `${position}%` }}
        />
      </div>
      <div
        aria-hidden
        className="flex justify-between text-xs text-muted-foreground"
      >
        <span>Runs small</span>
        <span>True to size</span>
        <span>Runs large</span>
      </div>
      <p className="text-xs text-muted-foreground">
        {trueToSize} of {tagged.length} reviewers say it is true to size.
      </p>
    </div>
  )
}

function ReviewItem({
  review,
  helpful,
  voted,
  onVote,
}: {
  review: Review
  helpful: number
  voted: boolean
  onVote: () => void
}) {
  const titleId = React.useId()

  return (
    <li>
      <article
        data-slot="review"
        aria-labelledby={titleId}
        className="flex flex-col gap-3 border-b py-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <Rating value={review.rating} className="text-sm" />
          <time
            dateTime={review.date}
            className="text-xs text-muted-foreground"
          >
            {formatReviewDate(review.date)}
          </time>
        </div>
        <h3 id={titleId} className="font-medium text-pretty">
          {review.title}
        </h3>
        <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
          {review.body}
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border px-2.5 py-1">
            <span className="text-muted-foreground">Bought: </span>
            {review.purchased}
          </span>
          {review.tag ? (
            <span className="rounded-full border px-2.5 py-1">
              <span className="text-muted-foreground">Fit: </span>
              {review.tag}
            </span>
          ) : null}
        </div>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ReviewAvatar person={review.author} className="size-8" />
            <div className="flex flex-col gap-0.5 text-sm leading-tight">
              <span className="font-medium">{review.author.name}</span>
              <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                {cityOf(review.author)}
                {review.verified ? <VerifiedMark /> : null}
              </span>
            </div>
          </div>
          <button
            type="button"
            data-slot="review-helpful"
            aria-pressed={voted}
            onClick={onVote}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
              voted &&
                "border-foreground bg-foreground text-background hover:bg-foreground/90"
            )}
          >
            <ThumbsUpIcon
              aria-hidden
              className={cn("size-3.5", voted && "fill-current")}
            />
            Helpful
            <span className="tabular-nums">({helpful})</span>
          </button>
        </div>
      </article>
    </li>
  )
}

function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number
  pages: number
  onChange: (page: number) => void
}) {
  if (pages <= 1) return null
  const stepClassName =
    "inline-flex size-9 cursor-pointer items-center justify-center rounded-md border transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"

  return (
    <nav
      data-slot="review-pagination"
      aria-label="Review pages"
      className="mt-6 flex items-center justify-center gap-1.5"
    >
      <button
        type="button"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className={stepClassName}
      >
        <ChevronLeftIcon aria-hidden className="size-4" />
      </button>
      <ol className="flex items-center gap-1.5">
        {Array.from({ length: pages }, (_, index) => index + 1).map(
          (number) => (
            <li key={number}>
              <button
                type="button"
                aria-label={`Page ${number}`}
                aria-current={number === page ? "page" : undefined}
                onClick={() => onChange(number)}
                className={cn(
                  stepClassName,
                  "text-sm tabular-nums",
                  number === page &&
                    "border-foreground bg-foreground text-background hover:bg-foreground"
                )}
              >
                {number}
              </button>
            </li>
          )
        )}
      </ol>
      <button
        type="button"
        aria-label="Next page"
        disabled={page === pages}
        onClick={() => onChange(page + 1)}
        className={stepClassName}
      >
        <ChevronRightIcon aria-hidden className="size-4" />
      </button>
    </nav>
  )
}

function ReviewSummaryAndList({ reviews }: { reviews: Review[] }) {
  const [filter, setFilter] = React.useState<number | null>(null)
  const [sort, setSort] = React.useState<SortId>("recent")
  const [page, setPage] = React.useState(1)
  const [votes, setVotes] = React.useState<ReadonlySet<string>>(new Set())
  // Only what the shopper changed is announced; nothing is read on load.
  const [announcement, setAnnouncement] = React.useState("")
  const listTopRef = React.useRef<HTMLHeadingElement>(null)

  const average = averageOf(reviews)
  const counts = [5, 4, 3, 2, 1].map(
    (stars) => reviews.filter((review) => review.rating === stars).length
  )
  const helpfulCount = (review: Review) =>
    review.helpful + (votes.has(review.id) ? 1 : 0)

  const matching =
    filter === null
      ? reviews
      : reviews.filter((review) => review.rating === filter)
  const sorted = sortReviews(matching, sort, helpfulCount)
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const shown = sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const first = (current - 1) * PAGE_SIZE + 1
  const last = first + shown.length - 1
  const scope =
    filter === null
      ? `${sorted.length} reviews`
      : `${sorted.length} ${starWords[filter]}-star ${sorted.length === 1 ? "review" : "reviews"}`

  const describe = (nextFilter: number | null, nextPage: number) => {
    const count =
      nextFilter === null
        ? reviews.length
        : reviews.filter((review) => review.rating === nextFilter).length
    const start = (nextPage - 1) * PAGE_SIZE + 1
    const end = Math.min(count, nextPage * PAGE_SIZE)
    const label =
      nextFilter === null
        ? `${count} reviews`
        : `${count} ${starWords[nextFilter]}-star reviews`
    return `Showing ${start} to ${end} of ${label}.`
  }

  const changeFilter = (stars: number) => {
    const next = filter === stars ? null : stars
    setFilter(next)
    setPage(1)
    setAnnouncement(describe(next, 1))
  }

  const changePage = (next: number) => {
    setPage(next)
    setAnnouncement(describe(filter, next))
    // Bring the start of the new page into view and put focus there, so a
    // keyboard user continues reading from the first new review.
    const heading = listTopRef.current
    if (!heading) return
    heading.focus({ preventScroll: true })
    if (heading.getBoundingClientRect().top < 0) {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      heading.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      })
    }
  }

  return (
    <section
      data-slot="reviews"
      aria-labelledby="reviews-heading"
      className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10 md:px-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16 lg:py-14"
    >
      <div
        data-slot="review-summary"
        className="flex flex-col gap-8 md:sticky md:top-8 md:self-start"
      >
        <div className="flex flex-col gap-3">
          <h2 id="reviews-heading" className="font-serif text-3xl">
            Customer reviews
          </h2>
          <div className="flex items-end gap-4">
            <p className="font-serif text-6xl leading-none tabular-nums">
              {average.toFixed(1)}
            </p>
            <div className="flex flex-col gap-1 pb-1">
              <Rating value={average} className="text-base" />
              <p className="text-sm text-muted-foreground">
                Based on {reviews.length} reviews
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="sr-only">Filter by rating</h3>
          <ul className="-mx-2 flex flex-col">
            {[5, 4, 3, 2, 1].map((stars, order) => (
              <DistributionRow
                key={stars}
                stars={stars}
                count={counts[order] ?? 0}
                total={reviews.length}
                active={filter === stars}
                dimmed={filter !== null && filter !== stars}
                order={order}
                onToggle={() => changeFilter(stars)}
              />
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Choose a rating to see only those reviews.
          </p>
        </div>

        <FitScale reviews={reviews} />
      </div>

      <div data-slot="review-list" className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div className="flex min-h-8 flex-wrap items-center gap-2">
            <h3
              ref={listTopRef}
              tabIndex={-1}
              className="scroll-mt-6 rounded-sm text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {sorted.length === 0
                ? "No reviews"
                : `${first}–${last} of ${scope}`}
            </h3>
            {filter !== null ? (
              <button
                type="button"
                onClick={() => changeFilter(filter)}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-muted pr-2 pl-3 text-xs outline-none hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring"
              >
                {filter} stars
                <XIcon aria-hidden className="size-3.5" />
                <span className="sr-only">, clear the rating filter</span>
              </button>
            ) : null}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Sort by</span>
            <NativeSelect
              size="sm"
              className="w-40"
              value={sort}
              onChange={(event) => {
                setSort(event.currentTarget.value as SortId)
                setPage(1)
                setAnnouncement(
                  `Sorted by ${sorts[event.currentTarget.value as SortId].label.toLowerCase()}. ${describe(filter, 1)}`
                )
              }}
            >
              {Object.entries(sorts).map(([id, option]) => (
                <NativeSelectOption key={id} value={id}>
                  {option.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
        </div>

        {/* A short fade says the list changed; the layout itself stays put. */}
        <motion.ol
          key={`${filter}-${sort}-${current}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: duration.base, ease: ease.out }}
        >
          {shown.map((review) => (
            <ReviewItem
              key={review.id}
              review={review}
              helpful={helpfulCount(review)}
              voted={votes.has(review.id)}
              onVote={() =>
                setVotes((currentVotes) => {
                  const next = new Set(currentVotes)
                  if (next.has(review.id)) next.delete(review.id)
                  else next.add(review.id)
                  return next
                })
              }
            />
          ))}
        </motion.ol>

        <Pagination page={current} pages={pages} onChange={changePage} />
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
        <div className="mx-auto flex h-14 max-w-6xl items-center px-4 md:px-8">
          <span className="font-serif text-xl">{store.name}</span>
        </div>
      </header>
      {product?.images[0] ? (
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 pt-8 md:px-8">
          <div className="w-14 shrink-0 overflow-hidden rounded-md">
            <StoreImage
              image={product.images[0]}
              ratio={4 / 5}
              sizes="56px"
              alt=""
            />
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="truncate text-sm font-medium">{product.title}</p>
            <p className="text-xs text-muted-foreground">{product.blurb}</p>
          </div>
        </div>
      ) : null}
      <PreviewHint className="mx-4 mt-6 md:mx-auto">
        Choose a rating bar to filter, change the sort, mark a review helpful or
        page through.
      </PreviewHint>
      <ReviewSummaryAndList reviews={fashionReviews} />
    </div>
  )
}
