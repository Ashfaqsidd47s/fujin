"use client"

import * as React from "react"
import { motion } from "motion/react"

import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import { Button } from "@/registry/fujin/ui/button"

import { giftsUnder200 } from "./catalogue"
import {
  gridClassName,
  NETWORK_DELAY_MS,
  PageShell,
  ProductTile,
  StoreFooter,
  TileSkeleton,
} from "./parts"

const BATCH = 12
const tiles = giftsUnder200
const total = tiles.length

function LoadMorePagination() {
  const [shown, setShown] = React.useState(Math.min(BATCH, total))
  const [loading, setLoading] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")
  const linkRefs = React.useRef<(HTMLAnchorElement | null)[]>([])
  // Index of the first tile of the batch that just arrived, if any.
  const focusIndex = React.useRef<number | null>(null)
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  React.useEffect(() => {
    if (focusIndex.current === null) return
    // Focus lands on the first new product, so the shopper carries on
    // reading where the list grew instead of at the button below it.
    linkRefs.current[focusIndex.current]?.focus()
    focusIndex.current = null
  }, [shown])

  const remaining = total - shown
  const nextBatch = Math.min(BATCH, remaining)

  const loadMore = () => {
    if (loading || remaining <= 0) return
    setLoading(true)
    timer.current = window.setTimeout(() => {
      const next = Math.min(shown + BATCH, total)
      focusIndex.current = shown
      setShown(next)
      setLoading(false)
      setAnnouncement(
        `${next - shown} more gifts loaded. Showing ${next} of ${total}.`
      )
    }, NETWORK_DELAY_MS)
  }

  return (
    <section data-slot="pagination" aria-label="Gifts">
      <ul aria-busy={loading} className={`mt-8 md:mt-10 ${gridClassName}`}>
        {tiles.slice(0, shown).map((tile, index) => {
          const isNew = index >= BATCH
          return (
            <motion.li
              key={tile.id}
              // Only tiles that arrive later rise in; the first batch is
              // simply there, so nothing above the fold waits on motion.
              initial={isNew ? { opacity: 0, y: 16 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: duration.slow,
                ease: ease.out,
                delay: Math.min(index % BATCH, 7) * stagger,
              }}
            >
              <ProductTile
                tile={tile}
                priority={index < 4}
                linkRef={(node) => {
                  linkRefs.current[index] = node
                }}
              />
            </motion.li>
          )
        })}
        {loading
          ? Array.from({ length: nextBatch }, (_, index) => (
              <li key={`skeleton-${index}`}>
                <TileSkeleton />
              </li>
            ))
          : null}
      </ul>

      <div
        data-slot="pagination-load-more"
        className="mx-auto mt-14 flex max-w-xs flex-col items-center gap-4 text-center"
      >
        <p className="text-sm text-muted-foreground tabular-nums">
          {remaining > 0
            ? `Showing ${shown} of ${total} gifts`
            : `You have seen all ${total} gifts`}
        </p>
        {/* Decorative: the sentence above says the same thing in words. */}
        <div
          aria-hidden
          className="h-0.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <motion.div
            className="h-full origin-left rounded-full bg-foreground"
            initial={false}
            animate={{ scaleX: shown / total }}
            transition={{ duration: duration.slow, ease: ease.out }}
          />
        </div>
        {remaining > 0 ? (
          <Button
            variant="outline"
            className="mt-2 h-11 w-full"
            loading={loading}
            loadingText="Loading"
            onClick={loadMore}
          >
            Load {nextBatch} more
          </Button>
        ) : null}
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <PageShell
        crumb="Gifts"
        title="Gifts under $200"
        blurb="Small, well-made things from all five makers, cheapest first. Everything here is in stock and ships within two days."
        hint="Scroll down and load more: skeletons hold the space, then focus moves to the first new product."
      >
        <LoadMorePagination />
      </PageShell>
      <StoreFooter />
    </>
  )
}
