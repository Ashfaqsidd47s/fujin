"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { cn } from "@/lib/utils"

import { type Facet, groupedValues, isAvailable, toggleValue } from "./catalog"
import { CollectionShell, EmptyResults, plural, ProductTile } from "./parts"
import { useCollectionFilters } from "./use-collection-filters"

const store = stores.tech
const products = store.products

const categoryByType: Record<string, string> = {
  Headphones: "audio",
  Earbuds: "audio",
  Speaker: "audio",
  Keyboard: "desk",
  "Desk Mat": "desk",
  Mouse: "desk",
  Lighting: "desk",
  Smartwatch: "wearables",
  Power: "power",
}

/*
 * The top facets as one-tap chips. Each shortcut is its own facet, so they
 * narrow together ("in stock" and "on sale"); the categories share one
 * facet, so "Audio" and "Desk" widen to either.
 */
const facets: Facet[] = [
  {
    id: "stock",
    label: "Availability",
    display: "list",
    values: [{ value: "in-stock", label: "In stock" }],
    valuesOf: (product) => (isAvailable(product) ? ["in-stock"] : []),
  },
  {
    id: "sale",
    label: "Offers",
    display: "list",
    values: [{ value: "sale", label: "On sale" }],
    valuesOf: (product) => (product.badges.includes("sale") ? ["sale"] : []),
  },
  {
    id: "new",
    label: "Arrivals",
    display: "list",
    values: [{ value: "new", label: "New" }],
    valuesOf: (product) => (product.badges.includes("new") ? ["new"] : []),
  },
  {
    id: "price",
    label: "Price",
    display: "list",
    values: [{ value: "under-200", label: "Under $200" }],
    valuesOf: (product) => (product.price < 200 ? ["under-200"] : []),
  },
  {
    id: "category",
    label: "Category",
    display: "list",
    values: [
      { value: "audio", label: "Audio" },
      { value: "desk", label: "Desk setup" },
      { value: "wearables", label: "Wearables" },
      { value: "power", label: "Power" },
    ],
    valuesOf: (product) => groupedValues([product.type], categoryByType),
  },
]

const chips = facets.flatMap((facet) =>
  facet.values.map((value) => ({ facet, value }))
)

const SIZES =
  "(min-width: 1280px) 290px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw"

const arrowClassName =
  "absolute top-1/2 z-10 hidden size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground shadow-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring md:inline-flex [&_svg]:size-4"

function QuickChipFilters() {
  const state = useCollectionFilters({ products, facets })
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const {
    ref: scrollerRef,
    canPrev,
    canNext,
    prev,
    next,
  } = useSnapCarousel<HTMLUListElement>()
  const { filters, results, update } = state
  // With reduced motion, icons and cards only fade, never scale.
  const reducedMotion = useReducedMotion()
  const iconScale = reducedMotion ? 1 : 0.5
  const tileScale = reducedMotion ? 1 : 0.96
  const applied = state.chips.length

  return (
    <CollectionShell
      storeName={store.name}
      nav={["Audio", "Desk", "Wearables", "Power", "Support"]}
      crumb="Shop all"
      title="Everything Halvard"
      blurb="Headphones, keyboards and the quiet tools around them. Tap a chip to narrow the grid; tap it again to undo."
      resultCount={results.length}
      headingRef={headingRef}
      hint="Tap a few chips: cards that no longer match fade away and the rest close the gap. Chips that would leave nothing are dimmed."
    >
      <div
        data-slot="collection-filters"
        role="group"
        aria-label="Quick filters"
        className="relative -mx-4 mt-6 md:mx-0 md:mt-8"
      >
        {/*
         * A native scroller: swipe on touch, Tab scrolls each chip into
         * view, and the arrow buttons page it for a mouse. It is
         * `relative` so the chips' screen-reader text is clipped with
         * them instead of widening the page.
         */}
        <ul
          ref={scrollerRef}
          className="relative flex snap-x scroll-px-4 [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 md:scroll-px-0 md:px-0"
        >
          {chips.map(({ facet, value }, index) => {
            const pressed = (filters.values[facet.id] ?? []).includes(
              value.value
            )
            const count = state.countsFor(facet)[value.value] ?? 0
            const disabled = count === 0 && !pressed
            const startsCategories =
              facet.id === "category" &&
              chips[index - 1]?.facet.id !== "category"
            return (
              <li
                key={`${facet.id}:${value.value}`}
                className={cn(
                  "flex shrink-0 snap-start items-center",
                  startsCategories && "ml-2 border-l pl-4"
                )}
              >
                <button
                  type="button"
                  data-slot="filter-chip-toggle"
                  aria-pressed={pressed}
                  disabled={disabled}
                  onClick={() =>
                    update((current) =>
                      toggleValue(current, facet.id, value.value)
                    )
                  }
                  className={cn(
                    "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border pr-4 pl-3 text-sm whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    pressed
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background hover:border-foreground/50",
                    "disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted-foreground disabled:hover:border-border"
                  )}
                >
                  <span aria-hidden className="relative size-4">
                    <AnimatePresence initial={false} mode="popLayout">
                      <motion.span
                        key={pressed ? "on" : "off"}
                        initial={{ scale: iconScale, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: iconScale, opacity: 0 }}
                        transition={{ duration: duration.fast, ease: ease.out }}
                        className="absolute inset-0"
                      >
                        {pressed ? (
                          <CheckIcon className="size-4" />
                        ) : (
                          <PlusIcon className="size-4" />
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  {value.label}
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      pressed
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    )}
                  >
                    {count}
                    <span className="sr-only">
                      {count === 1 ? " product" : " products"}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        {/* Edge fades keep the arrows off the chip text beneath them. */}
        {canPrev ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-16 bg-linear-to-r from-background from-40% to-transparent md:block"
          />
        ) : null}
        {canNext ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-16 bg-linear-to-l from-background from-40% to-transparent md:block"
          />
        ) : null}
        {canPrev ? (
          <button
            type="button"
            aria-label="Scroll filters back"
            onClick={prev}
            className={cn(arrowClassName, "left-0")}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
        ) : null}
        {canNext ? (
          <button
            type="button"
            aria-label="Scroll filters forward"
            onClick={next}
            className={cn(arrowClassName, "right-0")}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        ) : null}
      </div>

      <div className="mt-4 flex min-h-8 items-center gap-4 text-sm">
        <p className="text-muted-foreground tabular-nums">
          {results.length === products.length
            ? plural(products.length)
            : `${results.length} of ${plural(products.length)}`}
        </p>
        {applied > 0 ? (
          <button
            type="button"
            onClick={() => {
              state.clearAll()
              headingRef.current?.focus()
            }}
            className="inline-flex h-8 cursor-pointer items-center rounded-sm px-1 text-sm font-medium underline underline-offset-4 outline-none hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            Clear {applied === 1 ? "filter" : `${applied} filters`}
          </button>
        ) : null}
      </div>

      {results.length === 0 ? (
        <EmptyResults onClear={state.clearAll} className="mt-6" />
      ) : (
        /*
         * Each card is its own layout item: leavers fade and shrink a touch,
         * stayers glide to their new cell, so the shopper sees what went.
         */
        <ul
          data-slot="collection-results"
          className="relative mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {results.map((product) => (
              <motion.li
                key={product.id}
                layout
                initial={{ opacity: 0, scale: tileScale }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  transition: { duration: duration.base, ease: ease.out },
                }}
                exit={{
                  opacity: 0,
                  scale: tileScale,
                  transition: { duration: duration.fast, ease: ease.in },
                }}
                transition={{ layout: spring.soft }}
              >
                <ProductTile product={product} sizes={SIZES} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </CollectionShell>
  )
}

export default function Preview() {
  return <QuickChipFilters />
}
