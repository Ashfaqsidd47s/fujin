"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"
import { PaginationControls } from "@/registry/fujin/ui/pagination"

import { everything } from "./catalogue"
import { gridClassName, PageShell, ProductTile, StoreFooter } from "./parts"

const PAGE_SIZE = 8
const tiles = everything
const pageCount = Math.ceil(tiles.length / PAGE_SIZE)

function NumberedPagination() {
  const reducedMotion = useReducedMotion()
  const [page, setPage] = React.useState(1)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  // Set by a page change, so the first render does not scroll or steal focus.
  const pendingFocus = React.useRef(false)

  const first = (page - 1) * PAGE_SIZE
  const visible = tiles.slice(first, first + PAGE_SIZE)
  const last = first + visible.length

  React.useEffect(() => {
    if (!pendingFocus.current) return
    pendingFocus.current = false
    const heading = headingRef.current
    if (!heading) return
    /*
     * Back to the top of the grid, and focus on the heading that names the
     * new range: a keyboard or screen-reader user starts reading the new page
     * instead of sitting at the bottom of it.
     */
    heading.focus({ preventScroll: true })
    heading.scrollIntoView({
      block: "start",
      behavior: reducedMotion ? "auto" : "smooth",
    })
  }, [page, reducedMotion])

  return (
    <section data-slot="pagination" aria-labelledby="results-range">
      <div className="mt-6 flex items-baseline justify-between gap-4 border-b pb-3 md:mt-8">
        <h2
          id="results-range"
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-20 rounded-sm text-sm text-muted-foreground tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Products {first + 1}–{last} of {tiles.length}
        </h2>
        <p className="text-sm text-muted-foreground tabular-nums">
          Page {page} of {pageCount}
        </p>
      </div>

      <div className="relative mt-6 md:mt-8">
        {/* The old page fades out as the new one fades in over it. */}
        <AnimatePresence initial={false} mode="popLayout">
          <motion.ul
            key={page}
            aria-label={`Page ${page}`}
            className={gridClassName}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: duration.base, ease: ease.out },
            }}
            exit={{
              opacity: 0,
              transition: { duration: duration.fast, ease: ease.in },
            }}
          >
            {visible.map((tile, index) => (
              <li key={tile.id}>
                <ProductTile tile={tile} priority={page === 1 && index < 4} />
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>

      <PaginationControls
        aria-label="Pages"
        className="mt-12"
        page={page}
        pageCount={pageCount}
        siblings={1}
        onPageChange={(next) => {
          if (next === page) return
          pendingFocus.current = true
          setPage(next)
        }}
      />
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <PageShell
        crumb="Everything"
        title="Everything"
        blurb="Every piece from the five makers we stock, from linen shirts to single-origin coffee."
        hint="Scroll to the page numbers and pick one: the grid changes and you land back at its top."
      >
        <NumberedPagination />
      </PageShell>
      <StoreFooter />
    </>
  )
}
