"use client"

import * as React from "react"
import { SlidersHorizontalIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { cn } from "@/lib/utils"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/fujin/ui/accordion"
import { Button } from "@/registry/fujin/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import {
  availableOptionValues,
  definedFacet,
  type Facet,
  groupedValues,
  toggleValue,
} from "./catalog"
import {
  CollectionShell,
  CrossFadeResults,
  EmptyResults,
  FacetControl,
  FilterChips,
  InStockSwitch,
  plural,
  PriceFilter,
} from "./parts"
import {
  type CollectionFilters,
  useCollectionFilters,
} from "./use-collection-filters"

const store = stores.fashion
const products = store.products

/*
 * Linnet & Oake has a dozen products, nearly all in one colour each. Exact
 * colour names would give fifteen values of one product apiece, so colours
 * are grouped into families, the way most fashion stores set up their
 * colour filter.
 */
const colourFamilies: Record<string, string> = {
  Ivory: "cream",
  Chalk: "cream",
  White: "cream",
  Natural: "cream",
  Sand: "sand",
  Oat: "sand",
  Stone: "sand",
  Honey: "sand",
  Camel: "camel",
  Cognac: "camel",
  Chestnut: "brown",
  Tortoise: "brown",
  "Rinse indigo": "indigo",
  "Gold vermeil": "gold",
  "Sterling silver": "silver",
}

// Combined sizes count for both: an "XS–S" dress fits a shopper asking for S.
const letterSizes: Record<string, string[]> = {
  XS: ["XS"],
  S: ["S"],
  M: ["M"],
  L: ["L"],
  XL: ["XL"],
  "XS–S": ["XS", "S"],
  "M–L": ["M", "L"],
}

function sizesOf(product: Product) {
  return availableOptionValues(product, "Size").flatMap(
    (label) => letterSizes[label] ?? []
  )
}

const facetList: Facet[] = [
  {
    id: "type",
    label: "Category",
    display: "list",
    values: [...new Set(products.map((product) => product.type))].map(
      (type) => ({ value: type, label: type })
    ),
    valuesOf: (product) => [product.type],
  },
  {
    id: "size",
    label: "Size",
    display: "size",
    values: ["XS", "S", "M", "L", "XL"].map((size) => ({
      value: size,
      label: size,
    })),
    valuesOf: sizesOf,
  },
  {
    id: "colour",
    label: "Colour",
    display: "swatch",
    values: [
      { value: "cream", label: "Cream", swatch: "#efe8da" },
      { value: "sand", label: "Sand and stone", swatch: "#d3c2a4" },
      { value: "camel", label: "Camel and tan", swatch: "#ad7449" },
      { value: "brown", label: "Brown", swatch: "#5a3524" },
      { value: "indigo", label: "Indigo", swatch: "#2f4a63" },
      { value: "gold", label: "Gold", swatch: "#c9a24a" },
      { value: "silver", label: "Silver", swatch: "#c7c9cc" },
    ],
    valuesOf: (product) =>
      groupedValues(
        [
          ...availableOptionValues(product, "Colour"),
          ...availableOptionValues(product, "Finish"),
        ],
        colourFamilies
      ),
  },
]

const facets = facetList.map((facet) => definedFacet(facet, products))

const SIZES =
  "(min-width: 1280px) 290px, (min-width: 1024px) 26vw, (min-width: 768px) 34vw, 46vw"

/* The facets themselves; used in the sidebar and, on phones, in a sheet. */
function FilterPanel({
  state,
  className,
}: {
  state: CollectionFilters
  className?: string
}) {
  const { filters, update } = state
  const priceActive = filters.price !== null

  return (
    <div data-slot="collection-filters-panel" className={className}>
      <InStockSwitch
        checked={filters.inStock}
        count={state.inStockCount}
        onCheckedChange={(inStock) =>
          update((current) => ({ ...current, inStock }))
        }
        className="border-b pb-3"
      />
      <Accordion multiple defaultValue={["type", "colour", "price"]}>
        {facets.map((facet) => {
          const selected = filters.values[facet.id] ?? []
          return (
            <AccordionItem key={facet.id} value={facet.id}>
              <AccordionTrigger className="hover:no-underline">
                <span className="flex items-center gap-2">
                  {facet.label}
                  {selected.length > 0 ? (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[0.6875rem] text-primary-foreground tabular-nums">
                      {selected.length}
                      <span className="sr-only"> selected</span>
                    </span>
                  ) : null}
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <FacetControl
                  facet={facet}
                  counts={state.countsFor(facet)}
                  selected={selected}
                  limit={5}
                  onToggle={(value) =>
                    update((current) => toggleValue(current, facet.id, value))
                  }
                />
              </AccordionContent>
            </AccordionItem>
          )
        })}
        <AccordionItem value="price">
          <AccordionTrigger className="hover:no-underline">
            <span className="flex items-center gap-2">
              Price
              {priceActive ? (
                <span
                  aria-hidden
                  className="size-1.5 rounded-full bg-primary"
                />
              ) : null}
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <PriceFilter
              bounds={state.bounds}
              draft={state.priceDraft}
              onDraftChange={state.setPriceDraft}
              onCommit={state.commitPrice}
            />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}

function SidebarFilters() {
  const state = useCollectionFilters({ products, facets })
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const { results, chips } = state

  return (
    <CollectionShell
      storeName={store.name}
      nav={["New in", "Clothing", "Shoes", "Bags", "Journal"]}
      crumb="Clothing"
      title="The autumn wardrobe"
      blurb="Coats, knitwear and the pieces worn under them, cut to last more than one season."
      resultCount={results.length}
      headingRef={headingRef}
      hint="Tick a category, pick a colour or drag the price: the grid updates as you go, and each chip above it takes one filter off."
    >
      <div className="mt-6 grid gap-8 md:mt-8 md:grid-cols-[13rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <aside
          aria-label="Filters"
          className="hidden md:block"
          data-slot="collection-filters"
        >
          {/*
           * Sticky, with its own scroll once the open facets outgrow the
           * window, so the bottom facet is never out of reach.
           */}
          <div className="sticky top-20 -mx-1 max-h-[calc(100svh-6rem)] overflow-y-auto px-1 pb-4">
            <h2 className="pb-3 text-sm font-medium">Filter</h2>
            <FilterPanel state={state} />
          </div>
        </aside>

        <section aria-label="Products" className="min-w-0">
          {/* Phones: the same panel, in a sheet from the start edge. */}
          <div className="mb-4 flex items-center justify-between gap-3 md:hidden">
            <Sheet>
              <SheetTrigger
                render={<Button variant="outline" className="h-11 px-4" />}
              >
                <SlidersHorizontalIcon aria-hidden />
                Filter
                {chips.length > 0 ? (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[0.6875rem] text-primary-foreground tabular-nums">
                    {chips.length}
                    <span className="sr-only"> applied</span>
                  </span>
                ) : null}
              </SheetTrigger>
              <SheetContent
                side="left"
                className="ease-out-quint data-[ending-style]:ease-in-quart w-[88%] gap-0 p-0 duration-400 data-[ending-style]:duration-250"
              >
                <div className="border-b px-5 py-4">
                  <SheetTitle className="font-serif text-xl font-normal">
                    Filter
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Results update as you choose.
                  </SheetDescription>
                </div>
                <FilterPanel
                  state={state}
                  className="flex-1 overflow-y-auto px-5 pt-3"
                />
                <div className="border-t bg-background p-4">
                  <SheetClose render={<Button className="h-12 w-full" />}>
                    Show {plural(results.length)}
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
            <p className="text-sm text-muted-foreground tabular-nums">
              {plural(results.length)}
            </p>
          </div>

          <div
            className={cn(
              "mb-5 flex-wrap items-center gap-x-4 gap-y-2 md:flex md:min-h-8",
              chips.length > 0 ? "flex" : "hidden"
            )}
          >
            <p className="hidden text-sm text-muted-foreground tabular-nums md:block">
              {plural(results.length)}
            </p>
            <FilterChips
              chips={chips}
              onRemove={(chip) => state.update(chip.remove)}
              onClearAll={state.clearAll}
              fallbackRef={headingRef}
            />
          </div>

          <CrossFadeResults
            resultsKey={state.resultsKey}
            products={results}
            sizes={SIZES}
            gridClassName="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:grid-cols-3 lg:gap-y-10"
            empty={<EmptyResults onClear={state.clearAll} />}
          />
        </section>
      </div>
    </CollectionShell>
  )
}

export default function Preview() {
  return <SidebarFilters />
}
