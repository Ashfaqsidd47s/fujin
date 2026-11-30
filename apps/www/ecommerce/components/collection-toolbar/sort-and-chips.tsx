"use client"

import * as React from "react"
import {
  ArrowDownUpIcon,
  ChevronDownIcon,
  ListFilterIcon,
  XIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Button } from "@/registry/fujin/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/fujin/ui/dropdown-menu"

import {
  applyFilters,
  CollectionPage,
  countFor,
  type FilterDef,
  isAvailable,
  ProductTile,
  RollingNumber,
  type SortId,
  sortLabel,
  sortOptions,
  sortProducts,
} from "./shared"

const store = stores.food
const products = store.products

const ofType =
  (...types: string[]) =>
  (product: { type: string }) =>
    types.includes(product.type)

const filters: FilterDef[] = [
  {
    id: "coffee",
    label: "Coffee and tea",
    group: "Category",
    test: ofType("Coffee", "Matcha", "Tea"),
  },
  {
    id: "brew",
    label: "Brew gear",
    group: "Category",
    test: ofType("Brewer", "Mug"),
  },
  {
    id: "pantry",
    label: "Pantry",
    group: "Category",
    test: ofType("Chocolate", "Olive Oil", "Honey", "Granola"),
  },
  {
    id: "in-stock",
    label: "In stock",
    group: "Availability",
    test: isAvailable,
  },
  {
    id: "on-sale",
    label: "On sale",
    group: "Offers",
    test: (product) => product.badges.includes("sale"),
  },
  {
    id: "under-25",
    label: "Under $25",
    group: "Price",
    test: (product) => product.price < 25,
  },
]

const groups = [...new Set(filters.map((def) => def.group))]

// Arrives from a "Coffee and pantry" link, so a few filters are already on.
const INITIAL = ["coffee", "pantry", "in-stock"]

const SIZES =
  "(min-width: 1280px) 290px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw"

const toolbarButton =
  "h-10 gap-2 px-3 data-[popup-open]:bg-accent [&_svg:not([class*='size-'])]:size-4"

/**
 * Applied filters as chips. A removed chip shrinks and fades while the
 * ones after it slide into its place; focus moves to its neighbour.
 */
function AppliedChips({
  active,
  onRemove,
  onClearAll,
  fallbackRef,
}: {
  active: FilterDef[]
  onRemove: (id: string) => void
  onClearAll: () => void
  fallbackRef: React.RefObject<HTMLElement | null>
}) {
  const listRef = React.useRef<HTMLUListElement>(null)
  // With reduced motion chips only fade; they never snap to a smaller size.
  const chipScale = useReducedMotion() ? 1 : 0.85

  const focusNext = (id: string | undefined) => {
    requestAnimationFrame(() => {
      const target = id
        ? listRef.current?.querySelector<HTMLElement>(`[data-chip="${id}"]`)
        : null
      ;(target ?? fallbackRef.current)?.focus()
    })
  }

  return (
    <div
      data-slot="collection-toolbar-chips"
      className="flex min-h-8 flex-wrap items-center gap-2"
    >
      <h2 className="sr-only">Applied filters</h2>
      <ul ref={listRef} className="contents">
        <AnimatePresence initial={false} mode="popLayout">
          {active.map((def, index) => (
            <motion.li
              key={def.id}
              layout
              initial={{ opacity: 0, scale: chipScale }}
              animate={{
                opacity: 1,
                scale: 1,
                transition: { duration: duration.base, ease: ease.out },
              }}
              exit={{
                opacity: 0,
                scale: chipScale,
                transition: { duration: duration.fast, ease: ease.in },
              }}
              transition={{
                layout: { duration: duration.base, ease: ease.inOut },
              }}
            >
              <button
                type="button"
                data-chip={def.id}
                data-slot="collection-toolbar-chip"
                aria-label={`Remove ${def.group}: ${def.label}`}
                onClick={() => {
                  onRemove(def.id)
                  focusNext(active[index + 1]?.id ?? active[index - 1]?.id)
                }}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-secondary pr-2 pl-3 text-xs font-medium text-secondary-foreground transition-colors outline-none hover:bg-secondary/70 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="text-muted-foreground">{def.group}:</span>
                {def.label}
                <XIcon aria-hidden className="size-3.5" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <AnimatePresence initial={false}>
        {active.length > 1 ? (
          <motion.button
            key="clear"
            type="button"
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: duration.fast } }}
            transition={{
              duration: duration.base,
              layout: { duration: duration.base, ease: ease.inOut },
            }}
            onClick={() => {
              onClearAll()
              focusNext(undefined)
            }}
            className="inline-flex h-8 cursor-pointer items-center rounded-sm px-1 text-xs font-medium underline underline-offset-4 outline-none hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            Clear all
          </motion.button>
        ) : null}
      </AnimatePresence>
      {active.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          No filters applied. Showing the whole collection.
        </p>
      ) : null}
    </div>
  )
}

function SortAndChipsToolbar() {
  const [active, setActive] = React.useState<string[]>(INITIAL)
  const [sort, setSort] = React.useState<SortId>("featured")
  const headingRef = React.useRef<HTMLHeadingElement>(null)

  const results = sortProducts(applyFilters(products, filters, active), sort)
  const applied = filters.filter((def) => active.includes(def.id))
  const toggle = (id: string) =>
    setActive((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    )

  return (
    <CollectionPage
      storeName={store.name}
      nav={["Coffee", "Tea", "Brew gear", "Pantry", "Subscriptions"]}
      crumb="Pantry"
      title="Coffee and pantry"
      blurb="Single origins roasted twice a week, and the good things that sit beside them on the shelf."
      resultCount={results.length}
      headingRef={headingRef}
      hint="Take a chip off, then re-sort: the count rolls, chips close ranks, and the grid fades to the new order."
    >
      <div
        data-slot="collection-toolbar"
        role="group"
        aria-label="Sort and filter"
        className="sticky top-14 z-20 -mx-4 mt-6 border-b bg-background px-4 py-3 md:-mx-8 md:mt-8 md:px-8"
      >
        <div className="flex items-center justify-between gap-3">
          <p
            data-slot="collection-toolbar-count"
            className="text-sm text-muted-foreground"
          >
            <RollingNumber
              value={results.length}
              className="font-medium text-foreground"
            />{" "}
            {results.length === 1 ? "product" : "products"}
          </p>
          <div className="flex items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" className={toolbarButton} />}
              >
                <ListFilterIcon aria-hidden />
                Filter
                {applied.length > 0 ? (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[0.6875rem] text-primary-foreground tabular-nums">
                    {applied.length}
                    <span className="sr-only"> applied</span>
                  </span>
                ) : null}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                {groups.map((group, index) => (
                  <React.Fragment key={group}>
                    {index > 0 ? <DropdownMenuSeparator /> : null}
                    <DropdownMenuGroup>
                      <DropdownMenuLabel>{group}</DropdownMenuLabel>
                      {filters
                        .filter((def) => def.group === group)
                        .map((def) => {
                          const checked = active.includes(def.id)
                          const count = countFor(products, filters, active, def)
                          return (
                            <DropdownMenuCheckboxItem
                              key={def.id}
                              checked={checked}
                              disabled={count === 0 && !checked}
                              onCheckedChange={() => toggle(def.id)}
                              className="min-h-9"
                            >
                              <span className="flex-1">{def.label}</span>
                              <span className="text-xs text-muted-foreground tabular-nums">
                                {count}
                              </span>
                            </DropdownMenuCheckboxItem>
                          )
                        })}
                    </DropdownMenuGroup>
                  </React.Fragment>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" className={toolbarButton} />}
              >
                <ArrowDownUpIcon aria-hidden className="md:hidden" />
                <span className="sr-only md:not-sr-only">Sort by:</span>
                <span className="hidden font-normal text-muted-foreground md:inline">
                  {sortLabel(sort)}
                </span>
                <span className="md:hidden" aria-hidden>
                  Sort
                </span>
                <span className="sr-only md:hidden">{sortLabel(sort)}</span>
                <ChevronDownIcon
                  aria-hidden
                  className="ease-out-quint hidden size-4 transition-transform duration-200 in-data-[popup-open]:rotate-180 motion-reduce:transition-none md:block"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuRadioGroup
                  value={sort}
                  onValueChange={(value) => setSort(value as SortId)}
                >
                  {sortOptions.map((option) => (
                    <DropdownMenuRadioItem
                      key={option.id}
                      value={option.id}
                      closeOnClick
                      className="min-h-9"
                    >
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <AppliedChips
          active={applied}
          onRemove={toggle}
          onClearAll={() => setActive([])}
          fallbackRef={headingRef}
        />
      </div>

      {/*
       * The grid cross-fades to its new contents and order: old out in
       * 150ms (ease-in), new in over it in 250ms (ease-out).
       */}
      <div data-slot="collection-results" className="relative mt-6">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.ul
            key={`${[...active].sort().join()}|${sort}`}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: duration.base, ease: ease.out },
            }}
            exit={{
              opacity: 0,
              transition: { duration: duration.fast, ease: ease.in },
            }}
            className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10"
          >
            {results.map((product) => (
              <li key={product.id}>
                <ProductTile product={product} sizes={SIZES} />
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
    </CollectionPage>
  )
}

export default function Preview() {
  return <SortAndChipsToolbar />
}
