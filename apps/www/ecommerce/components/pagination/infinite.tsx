"use client"

import * as React from "react"
import { motion } from "motion/react"

import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import { Button } from "@/registry/fujin/ui/button"

import { mostLoved } from "./catalogue"
import {
  gridClassName,
  NETWORK_DELAY_MS,
  PageShell,
  ProductTile,
  StoreFooter,
  TileSkeleton,
} from "./parts"

const BATCH = 12
/*
 * After this many automatic loads the list stops growing on its own and
 * offers a button instead, so the footer (delivery, returns, contact) can
 * actually be reached.
 */
const AUTO_LOADS = 2
const tiles = mostLoved
const total = tiles.length

function InfinitePagination() {
  const [shown, setShown] = React.useState(Math.min(BATCH, total))
  const [loading, setLoading] = React.useState(false)
  const [autoLoads, setAutoLoads] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")
  const sentinelRef = React.useRef<HTMLDivElement>(null)
  const linkRefs = React.useRef<(HTMLAnchorElement | null)[]>([])
  const focusIndex = React.useRef<number | null>(null)
  const timer = React.useRef<number | undefined>(undefined)

  const remaining = total - shown
  const nextBatch = Math.min(BATCH, remaining)
  const automatic = autoLoads < AUTO_LOADS

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const load = React.useCallback(
    (trigger: "scroll" | "button") => {
      const from = shown
      setLoading(true)
      if (trigger === "scroll") setAutoLoads((count) => count + 1)
      timer.current = window.setTimeout(() => {
        const next = Math.min(from + BATCH, total)
        // Only a button press moves focus; scrolling shoppers keep their place.
        if (trigger === "button") focusIndex.current = from
        setShown(next)
        setLoading(false)
        setAnnouncement(
          `${next - from} more products loaded. Showing ${next} of ${total}.`
        )
      }, NETWORK_DELAY_MS)
    },
    [shown]
  )

  React.useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !automatic || loading || remaining <= 0) return
    // Start fetching a little before the end comes into view.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect()
          load("scroll")
        }
      },
      { rootMargin: "0px 0px 320px 0px" }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [automatic, loading, remaining, load])

  React.useEffect(() => {
    if (focusIndex.current === null) return
    linkRefs.current[focusIndex.current]?.focus()
    focusIndex.current = null
  }, [shown])

  return (
    <section data-slot="pagination" aria-label="Most loved">
      <ul aria-busy={loading} className={`mt-8 md:mt-10 ${gridClassName}`}>
        {tiles.slice(0, shown).map((tile, index) => (
          <motion.li
            key={tile.id}
            initial={index >= BATCH ? { opacity: 0, y: 16 } : false}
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
        ))}
        {loading
          ? Array.from({ length: nextBatch }, (_, index) => (
              <li key={`skeleton-${index}`}>
                <TileSkeleton />
              </li>
            ))
          : null}
      </ul>

      <div ref={sentinelRef} aria-hidden className="h-px" />

      <div
        data-slot="pagination-status"
        className="mx-auto mt-12 flex max-w-xs flex-col items-center gap-3 text-center"
      >
        <p className="text-sm text-muted-foreground tabular-nums">
          {remaining > 0
            ? `Showing ${shown} of ${total} products`
            : `That is all ${total} products`}
        </p>
        {remaining > 0 && !automatic ? (
          <Button
            variant="outline"
            className="h-11 w-full"
            loading={loading}
            loadingText="Loading"
            onClick={() => {
              if (!loading) load("button")
            }}
          >
            Load {nextBatch} more
          </Button>
        ) : null}
        {remaining > 0 && automatic ? (
          <p className="text-xs text-muted-foreground">
            More products load as you scroll.
          </p>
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
        crumb="Most loved"
        title="Most loved"
        blurb="Every product we stock, ordered by how many people have taken the time to review it."
        hint="Scroll down: two more pages load on their own, then a button takes over so the footer stays reachable."
      >
        <InfinitePagination />
      </PageShell>
      <StoreFooter />
    </>
  )
}
