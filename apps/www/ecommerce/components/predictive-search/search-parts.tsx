"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/registry/fujin/ui/skeleton"

import { describeResults, tokenize, type SearchResults } from "./search-index"

/*
 * Pieces shared by the predictive-search variants: highlighted text, result
 * rows, the skeleton, the no-results state and the live region.
 */

/**
 * Marks the part of each word that the shopper typed, so they can see why
 * a result matched. "lin" in "Marin Linen Shirt" marks "Lin".
 */
export function Highlight({ text, term }: { text: string; term: string }) {
  const tokens = tokenize(term)
  if (tokens.length === 0) return <>{text}</>
  const parts = text.split(/(\s+)/)
  return (
    <>
      {parts.map((part, index) => {
        const plain = part.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
        const token = tokens.find((candidate) => plain.startsWith(candidate))
        if (!token) return <React.Fragment key={index}>{part}</React.Fragment>
        return (
          <React.Fragment key={index}>
            <mark className="bg-transparent font-semibold text-inherit">
              {part.slice(0, token.length)}
            </mark>
            {part.slice(token.length)}
          </React.Fragment>
        )
      })}
    </>
  )
}

/**
 * A query completion. The opposite emphasis to `Highlight`: what the shopper
 * typed stays plain and the words they would gain are set heavier, the way
 * search engines show completions.
 */
export function Completion({ text, term }: { text: string; term: string }) {
  const lower = term.toLowerCase()
  const typed = lower && text.startsWith(lower) ? lower.length : 0
  // One wrapping span: inside a flex chip, a leading space in a separate
  // flex item would collapse and run the words together.
  return (
    <span>
      {text.slice(0, typed)}
      <span className="font-semibold">{text.slice(typed)}</span>
    </span>
  )
}

export function Thumb({
  product,
  className,
  sizes = "56px",
}: {
  product: Product
  className?: string
  sizes?: string
}) {
  const image = product.images[0]
  return (
    <span
      className={cn(
        "block shrink-0 overflow-hidden rounded-md bg-muted",
        className
      )}
    >
      {image ? (
        <StoreImage
          image={image}
          ratio={1}
          sizes={sizes}
          maxWidth={320}
          alt=""
        />
      ) : null}
    </span>
  )
}

/** Product row used by the dropdown and drawer variants. */
export function ProductRowContent({
  product,
  term,
}: {
  product: Product
  term: string
}) {
  return (
    <>
      <Thumb product={product} className="size-14" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm">
          <Highlight text={product.title} term={term} />
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {product.type}
        </span>
      </span>
      <Price
        price={product.price}
        compareAtPrice={product.compareAtPrice}
        className="shrink-0 text-sm"
      />
    </>
  )
}

export function RowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div
      data-slot="predictive-search-skeleton"
      aria-hidden
      className="flex flex-col gap-3"
    >
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="size-14 shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-3/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="h-3.5 w-10" />
        </div>
      ))}
    </div>
  )
}

/**
 * The polite live region. It only changes when an answer arrives, so typing
 * fast announces the final count once rather than every intermediate one.
 */
export function SearchStatus({ results }: { results: SearchResults | null }) {
  return (
    <p
      data-slot="predictive-search-status"
      role="status"
      aria-live="polite"
      className="sr-only"
    >
      {results ? describeResults(results) : ""}
    </p>
  )
}

const chipClassName =
  "inline-flex h-9 cursor-pointer items-center rounded-full border px-3.5 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"

/**
 * Nothing matched. Never a dead end: a spelling that would work, then
 * searches that do. Every option is a real button.
 */
export function NoResults({
  results,
  fallback,
  onSearch,
  className,
}: {
  results: SearchResults
  fallback: string[]
  onSearch: (query: string) => void
  className?: string
}) {
  return (
    <div
      data-slot="predictive-search-empty"
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex flex-col gap-1">
        <p className="font-medium">
          No results for “<span className="break-all">{results.term}</span>”
        </p>
        {results.correction ? (
          <p className="text-sm text-muted-foreground">
            Did you mean{" "}
            <button
              type="button"
              className="cursor-pointer rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => onSearch(results.correction ?? "")}
            >
              {results.correction}
            </button>
            ?
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Check the spelling, or try one of these.
          </p>
        )}
      </div>
      <ul className="flex flex-wrap gap-2">
        {fallback.map((term) => (
          <li key={term}>
            <button
              type="button"
              className={chipClassName}
              onClick={() => onSearch(term)}
            >
              {term}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Preview scaffolding: the storefront would navigate here. A small notice
 * says where the shopper would have gone, so opening a result is visible.
 */
export function OpenedNotice({ message }: { message: string | null }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4"
    >
      <AnimatePresence>
        {message ? (
          <motion.p
            key={message}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-lg"
          >
            {message}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

/** Shows a notice for a few seconds, replacing any previous one. */
export function useOpenedNotice() {
  const [message, setMessage] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(null), 3200)
    return () => window.clearTimeout(timer)
  }, [message])

  return [message, setMessage] as const
}

export { chipClassName }
