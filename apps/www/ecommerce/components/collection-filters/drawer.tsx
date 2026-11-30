"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import { RadioGroup, RadioGroupItem } from "@/registry/fujin/ui/radio-group"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"
import { Switch } from "@/registry/fujin/ui/switch"

import {
  availableOptionValues,
  definedFacet,
  type Facet,
  formatRange,
  groupedValues,
  type SortId,
  sortOptions,
  toggleValue,
} from "./catalog"
import {
  CheckboxFacet,
  CollectionShell,
  CrossFadeResults,
  EmptyResults,
  FilterChips,
  plural,
  PriceFilter,
} from "./parts"
import {
  type CollectionFilters,
  useCollectionFilters,
} from "./use-collection-filters"

const store = stores.beauty
const products = store.products

const categoryByType: Record<string, string> = {
  "Face Oil": "face",
  Serum: "face",
  Toner: "face",
  Moisturiser: "face",
  Mask: "face",
  "Lip Care": "lips",
  "Body Oil": "body",
  "Hand Wash": "body",
  Candle: "home",
  "Gift Set": "gifts",
}

const scentFamilies: Record<string, string> = {
  "Amber & Tonka": "warm",
  "Smoked Amber": "warm",
  "Cedar & Vetiver": "woody",
  "Fig & Cedar": "woody",
  Neroli: "citrus",
  Bergamot: "citrus",
  "Fig Leaf": "green",
  Unscented: "unscented",
}

const facetList: Facet[] = [
  {
    id: "category",
    label: "Category",
    display: "list",
    values: [
      { value: "face", label: "Face" },
      { value: "lips", label: "Lips" },
      { value: "body", label: "Body and hands" },
      { value: "home", label: "Home fragrance" },
      { value: "gifts", label: "Gift sets" },
    ],
    valuesOf: (product) => groupedValues([product.type], categoryByType),
  },
  {
    id: "scent",
    label: "Scent",
    display: "list",
    values: [
      { value: "warm", label: "Warm and amber" },
      { value: "woody", label: "Woody" },
      { value: "citrus", label: "Citrus and neroli" },
      { value: "green", label: "Green" },
      { value: "unscented", label: "Unscented" },
    ],
    valuesOf: (product) =>
      groupedValues(availableOptionValues(product, "Scent"), scentFamilies),
  },
]

const facets = facetList.map((facet) => definedFacet(facet, products))

type PanelId = "root" | "sort" | "price" | (typeof facets)[number]["id"]

const SIZES =
  "(min-width: 1280px) 290px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw"

/* The result count rolls when it changes, so the shopper sees it react. */
function RollingCount({ value }: { value: number }) {
  const reducedMotion = useReducedMotion()
  return (
    <span className="relative inline-flex overflow-hidden tabular-nums">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: reducedMotion ? 0 : "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: reducedMotion ? 0 : "-100%", opacity: 0 }}
          transition={{ duration: duration.base, ease: ease.out }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function summarise(labels: string[], empty = "All") {
  if (labels.length === 0) return empty
  if (labels.length <= 2) return labels.join(", ")
  return `${labels.slice(0, 2).join(", ")} +${labels.length - 2}`
}

/** A row on the first screen that drills into one facet. */
function DrillRow({
  label,
  summary,
  active,
  onOpen,
  rowRef,
}: {
  label: string
  summary: string
  active: boolean
  onOpen: () => void
  rowRef: (node: HTMLButtonElement | null) => void
}) {
  return (
    <li>
      <button
        ref={rowRef}
        type="button"
        onClick={onOpen}
        className="flex min-h-14 w-full cursor-pointer items-center gap-4 px-5 text-left outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <span className="flex-1 text-sm font-medium">{label}</span>
        <span
          className={cn(
            "max-w-[55%] truncate text-sm",
            active ? "text-foreground" : "text-muted-foreground"
          )}
        >
          {summary}
        </span>
        <ChevronRightIcon
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground"
        />
      </button>
    </li>
  )
}

function FilterDrawer({ state }: { state: CollectionFilters }) {
  const { filters, update, results, chips } = state
  const [panel, setPanel] = React.useState<PanelId>("root")
  const [direction, setDirection] = React.useState<1 | -1>(1)
  // MotionConfig does not reliably drop the x of an exiting variant, so
  // reduced motion is applied here: screens swap in place, the old fading.
  const reducedMotion = useReducedMotion()
  const shift = (amount: string) => (reducedMotion ? 0 : amount)
  const rowRefs = React.useRef(new Map<PanelId, HTMLButtonElement>())
  const backRef = React.useRef<HTMLButtonElement>(null)
  const returnTo = React.useRef<PanelId | null>(null)

  const open = (id: PanelId) => {
    setDirection(1)
    setPanel(id)
  }
  const back = () => {
    returnTo.current = panel
    setDirection(-1)
    setPanel("root")
  }

  // Focus follows the drill: into a facet, the back button takes focus;
  // back out, focus returns to the row that was opened.
  React.useEffect(() => {
    if (panel === "root") {
      const id = returnTo.current
      if (id) rowRefs.current.get(id)?.focus()
      returnTo.current = null
    } else {
      backRef.current?.focus()
    }
  }, [panel])

  const sortLabel =
    sortOptions.find((option) => option.id === state.sort)?.label ?? ""
  const facetSummary = (facet: Facet) =>
    summarise(
      facet.values
        .filter((value) => filters.values[facet.id]?.includes(value.value))
        .map((value) => value.label)
    )
  const current = facets.find((facet) => facet.id === panel)
  const title =
    panel === "root"
      ? "Filter and sort"
      : panel === "sort"
        ? "Sort by"
        : panel === "price"
          ? "Price"
          : (current?.label ?? "")

  return (
    <SheetContent
      data-slot="collection-filters"
      side="right"
      showCloseButton={false}
      className="ease-out-quint data-[ending-style]:ease-in-quart w-full gap-0 overflow-hidden p-0 duration-400 data-[ending-style]:duration-250 sm:max-w-md"
    >
      <div className="flex h-16 shrink-0 items-center gap-2 border-b px-3">
        {panel === "root" ? (
          <span aria-hidden className="size-10" />
        ) : (
          <button
            ref={backRef}
            type="button"
            onClick={back}
            aria-label="Back to all filters"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronLeftIcon aria-hidden className="size-5" />
          </button>
        )}
        <SheetTitle className="flex-1 text-center font-serif text-xl font-normal">
          {title}
        </SheetTitle>
        <SheetClose
          aria-label="Close filters"
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          <XIcon aria-hidden className="size-5" />
        </SheetClose>
      </div>
      <SheetDescription className="sr-only">
        Choices apply as you make them. {plural(results.length)} match.
      </SheetDescription>

      {/*
       * Panels slide like pages in a stack: a facet comes in from the end
       * edge and the list moves a little the other way, so the drill reads
       * as going deeper; Back reverses it.
       */}
      <div className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          <motion.div
            key={panel}
            data-slot="filter-drawer-panel"
            custom={direction}
            variants={{
              enter: (from: 1 | -1) => ({
                x: shift(from === 1 ? "100%" : "-30%"),
                opacity: from === 1 && !reducedMotion ? 1 : 0,
              }),
              center: { x: 0, opacity: 1 },
              exit: (from: 1 | -1) => ({
                x: shift(from === 1 ? "-30%" : "100%"),
                opacity: from === 1 || reducedMotion ? 0 : 1,
              }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: duration.base, ease: ease.inOut }}
            className="w-full bg-background"
          >
            {panel === "root" ? (
              <ul className="divide-y border-b">
                <DrillRow
                  label="Sort by"
                  summary={sortLabel}
                  active={state.sort !== "featured"}
                  onOpen={() => open("sort")}
                  rowRef={(node) => {
                    if (node) rowRefs.current.set("sort", node)
                  }}
                />
                {facets.map((facet) => (
                  <DrillRow
                    key={facet.id}
                    label={facet.label}
                    summary={facetSummary(facet)}
                    active={(filters.values[facet.id]?.length ?? 0) > 0}
                    onOpen={() => open(facet.id)}
                    rowRef={(node) => {
                      if (node) rowRefs.current.set(facet.id, node)
                    }}
                  />
                ))}
                <DrillRow
                  label="Price"
                  summary={filters.price ? formatRange(filters.price) : "Any"}
                  active={filters.price !== null}
                  onOpen={() => open("price")}
                  rowRef={(node) => {
                    if (node) rowRefs.current.set("price", node)
                  }}
                />
                <li>
                  <label className="flex min-h-14 cursor-pointer items-center gap-4 px-5">
                    <span className="flex-1 text-sm font-medium">
                      In stock only
                    </span>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {state.inStockCount}
                      <span className="sr-only"> products</span>
                    </span>
                    <Switch
                      checked={filters.inStock}
                      onCheckedChange={(inStock) =>
                        update((applied) => ({ ...applied, inStock }))
                      }
                    />
                  </label>
                </li>
              </ul>
            ) : panel === "sort" ? (
              <RadioGroup
                aria-label="Sort by"
                value={state.sort}
                onValueChange={(value) => state.setSort(value as SortId)}
                className="gap-0 px-5 py-2"
              >
                {sortOptions.map((option) => (
                  <label
                    key={option.id}
                    className="flex min-h-12 cursor-pointer items-center gap-3 text-sm"
                  >
                    <RadioGroupItem value={option.id} />
                    {option.label}
                  </label>
                ))}
              </RadioGroup>
            ) : panel === "price" ? (
              <PriceFilter
                bounds={state.bounds}
                draft={state.priceDraft}
                onDraftChange={state.setPriceDraft}
                onCommit={state.commitPrice}
                className="px-5 py-5"
              />
            ) : current ? (
              <CheckboxFacet
                facet={current}
                counts={state.countsFor(current)}
                selected={filters.values[current.id] ?? []}
                onToggle={(value) =>
                  update((applied) => toggleValue(applied, current.id, value))
                }
                className="px-5 py-3 [&_label]:min-h-12"
              />
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pinned: the count and the way out never scroll away. */}
      <div className="flex shrink-0 gap-3 border-t bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button
          variant="outline"
          className="h-12 flex-1"
          disabled={chips.length === 0}
          onClick={state.clearAll}
        >
          Clear all
        </Button>
        <SheetClose
          render={<Button className="h-12 flex-[2]" />}
          disabled={results.length === 0}
        >
          {results.length === 0 ? (
            "No products match"
          ) : (
            // One flex item, so the button's gap does not space the words.
            <span>
              View <RollingCount value={results.length} />{" "}
              {results.length === 1 ? "product" : "products"}
            </span>
          )}
        </SheetClose>
      </div>
    </SheetContent>
  )
}

function DrawerFilters() {
  const state = useCollectionFilters({ products, facets })
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const [open, setOpen] = React.useState(false)
  const [drawerKey, setDrawerKey] = React.useState(0)
  const { results, chips } = state

  return (
    <CollectionShell
      storeName={store.name}
      nav={["Face", "Body", "Home", "Gifts", "Rituals"]}
      crumb="Shop all"
      title="Everything we make"
      blurb={store.tagline}
      resultCount={results.length}
      headingRef={headingRef}
      hint="Open Filter and sort, step into a facet and back: the button at the bottom counts the results as you choose."
    >
      <div className="mt-6 flex items-center justify-between gap-4 border-y py-3 md:mt-8">
        <Sheet
          open={open}
          onOpenChange={(next) => {
            // A fresh drawer always opens on its first screen.
            if (next) setDrawerKey((key) => key + 1)
            setOpen(next)
          }}
        >
          <SheetTrigger
            render={<Button variant="outline" className="h-11 gap-2.5 px-4" />}
          >
            <SlidersHorizontalIcon aria-hidden />
            Filter and sort
            {chips.length > 0 ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[0.6875rem] text-primary-foreground tabular-nums">
                {chips.length}
                <span className="sr-only"> applied</span>
              </span>
            ) : null}
          </SheetTrigger>
          <FilterDrawer key={drawerKey} state={state} />
        </Sheet>
        <p className="text-sm text-muted-foreground tabular-nums">
          {plural(results.length)}
        </p>
      </div>

      <FilterChips
        chips={chips}
        onRemove={(chip) => state.update(chip.remove)}
        onClearAll={state.clearAll}
        fallbackRef={headingRef}
        className={cn("mt-4", chips.length === 0 && "hidden")}
      />

      <div className="mt-6">
        <CrossFadeResults
          resultsKey={state.resultsKey}
          products={results}
          sizes={SIZES}
          gridClassName="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10"
          empty={<EmptyResults onClear={state.clearAll} />}
        />
      </div>
    </CollectionShell>
  )
}

export default function Preview() {
  return <DrawerFilters />
}
