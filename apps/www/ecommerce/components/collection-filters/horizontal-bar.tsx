"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"

import {
  availableOptionValues,
  clearFacet,
  definedFacet,
  type Facet,
  groupedValues,
  isAvailable,
  toggleValue,
} from "./catalog"
import {
  CollectionShell,
  CrossFadeResults,
  EmptyResults,
  FacetControl,
  FilterChips,
  plural,
} from "./parts"
import { useCollectionFilters } from "./use-collection-filters"

/*
 * Two stores that sit together as one shop: Hollin & Ash's furniture and
 * ceramics beside Ochre & Oat's coffee and pantry, twenty products in all.
 */
const products = [...stores.home.products, ...stores.food.products]

const categoryByType: Record<string, string> = {
  "Lounge Chair": "furniture",
  Sofa: "furniture",
  "Coffee Table": "furniture",
  Lighting: "lighting",
  Mirror: "lighting",
  Throw: "textiles",
  Rug: "textiles",
  Vases: "ceramics",
  Planter: "ceramics",
  Tableware: "ceramics",
  Coffee: "coffee",
  Matcha: "coffee",
  Tea: "coffee",
  Brewer: "brewing",
  Mug: "brewing",
  Chocolate: "pantry",
  "Olive Oil": "pantry",
  Honey: "pantry",
  Granola: "pantry",
}

const colourFamilies: Record<string, string> = {
  "Ivory Bouclé": "ivory",
  Ivory: "ivory",
  "Chalk Linen": "ivory",
  "Porcelain white": "ivory",
  Chalk: "ivory",
  "Oat Bouclé": "oat",
  "Raw Clay": "oat",
  Oat: "oat",
  "Oatmeal Linen": "oat",
  "Natural Linen": "oat",
  Stone: "stone",
  Ash: "stone",
  Olive: "sage",
  "Sage Speckle": "sage",
  "Sage Linen": "sage",
  "Charcoal Bouclé": "charcoal",
  "Charcoal Linen": "charcoal",
  "Matte charcoal": "charcoal",
}

const colourOptions = ["Fabric", "Colour", "Finish", "Glaze", "Shade"]

const priceBands = [
  {
    value: "under-25",
    label: "Under $25",
    test: (price: number) => price < 25,
  },
  {
    value: "25-100",
    label: "$25 to $100",
    test: (price: number) => price >= 25 && price < 100,
  },
  {
    value: "100-500",
    label: "$100 to $500",
    test: (price: number) => price >= 100 && price < 500,
  },
  {
    value: "500-up",
    label: "$500 and over",
    test: (price: number) => price >= 500,
  },
]

const facetList: Facet[] = [
  {
    id: "category",
    label: "Category",
    display: "list",
    values: [
      { value: "furniture", label: "Furniture" },
      { value: "lighting", label: "Lighting and mirrors" },
      { value: "textiles", label: "Throws and rugs" },
      { value: "ceramics", label: "Ceramics" },
      { value: "coffee", label: "Coffee and tea" },
      { value: "brewing", label: "Brewing" },
      { value: "pantry", label: "Pantry" },
    ],
    valuesOf: (product) => groupedValues([product.type], categoryByType),
  },
  {
    id: "colour",
    label: "Colour",
    display: "swatch",
    values: [
      { value: "ivory", label: "Ivory and chalk", swatch: "#ede8de" },
      { value: "oat", label: "Oat and clay", swatch: "#d8cab2" },
      { value: "stone", label: "Stone and ash", swatch: "#c6c1b7" },
      { value: "sage", label: "Sage and olive", swatch: "#8f9876" },
      { value: "charcoal", label: "Charcoal", swatch: "#4a4744" },
    ],
    valuesOf: (product) =>
      groupedValues(
        colourOptions.flatMap((name) => availableOptionValues(product, name)),
        colourFamilies
      ),
  },
  {
    id: "price",
    label: "Price",
    display: "list",
    values: priceBands.map(({ value, label }) => ({ value, label })),
    valuesOf: (product) =>
      priceBands
        .filter((band) => band.test(product.price))
        .map((band) => band.value),
  },
  {
    id: "stock",
    label: "Availability",
    display: "list",
    values: [
      { value: "in-stock", label: "In stock" },
      { value: "sold-out", label: "Sold out" },
    ],
    valuesOf: (product: Product) => [
      isAvailable(product) ? "in-stock" : "sold-out",
    ],
  },
]

const facets = facetList.map((facet) => definedFacet(facet, products))

const SIZES =
  "(min-width: 1280px) 290px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw"

function HorizontalBarFilters() {
  const state = useCollectionFilters({ products, facets })
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const { filters, results, chips, update } = state

  return (
    <CollectionShell
      storeName={stores.home.name}
      nav={["Living", "Kitchen", "Pantry", "Coffee", "Journal"]}
      crumb="Shop all"
      title="House and pantry"
      blurb="Our furniture and ceramics, with coffee and pantry goods from our neighbours at Ochre & Oat. One shop for the rooms you live in."
      resultCount={results.length}
      headingRef={headingRef}
      hint="Open any filter in the bar: choices apply at once, and the button names the result count before you close it."
    >
      {/*
       * The bar sticks under the header so filters stay one tap away while
       * scrolling. On narrow screens it scrolls sideways instead of wrapping.
       */}
      <div
        data-slot="collection-filters"
        role="group"
        aria-label="Filters"
        className="sticky top-14 z-20 -mx-4 mt-6 border-b bg-background md:-mx-8 md:mt-8"
      >
        <div className="relative flex [scrollbar-width:none] items-center gap-2 overflow-x-auto px-4 py-3 md:px-8">
          {facets.map((facet) => {
            const selected = filters.values[facet.id] ?? []
            const counts = state.countsFor(facet)
            return (
              <Popover key={facet.id}>
                <PopoverTrigger
                  data-slot="facet-trigger"
                  data-active={selected.length > 0 || undefined}
                  className={cn(
                    "inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm transition-colors outline-none hover:border-foreground/50 focus-visible:ring-2 focus-visible:ring-ring",
                    "data-[popup-open]:border-foreground data-active:border-foreground"
                  )}
                >
                  {facet.label}
                  {selected.length > 0 ? (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[0.6875rem] text-primary-foreground tabular-nums">
                      {selected.length}
                      <span className="sr-only"> selected</span>
                    </span>
                  ) : null}
                  <ChevronDownIcon
                    aria-hidden
                    className="ease-out-quint size-4 text-muted-foreground transition-transform duration-200 in-data-[popup-open]:rotate-180 motion-reduce:transition-none"
                  />
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  className="ease-out-quint data-[ending-style]:ease-in-quart w-72 p-0 duration-200 data-[ending-style]:duration-150 motion-reduce:transition-none"
                >
                  <div className="flex items-center justify-between border-b px-4 py-3">
                    <PopoverTitle>{facet.label}</PopoverTitle>
                    <button
                      type="button"
                      disabled={selected.length === 0}
                      onClick={() =>
                        update((current) => clearFacet(current, facet.id))
                      }
                      className="inline-flex h-7 cursor-pointer items-center rounded-sm px-1 text-xs font-medium underline underline-offset-4 outline-none hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:text-muted-foreground disabled:no-underline"
                    >
                      Clear
                    </button>
                  </div>
                  <FacetControl
                    facet={facet}
                    counts={counts}
                    selected={selected}
                    onToggle={(value) =>
                      update((current) => toggleValue(current, facet.id, value))
                    }
                    className="max-h-72 overflow-y-auto px-4 py-2"
                  />
                  <div className="border-t p-3">
                    <PopoverClose render={<Button className="h-10 w-full" />}>
                      View {plural(results.length)}
                    </PopoverClose>
                  </div>
                </PopoverContent>
              </Popover>
            )
          })}
          <p className="ml-auto shrink-0 pl-4 text-sm whitespace-nowrap text-muted-foreground tabular-nums">
            {plural(results.length)}
          </p>
        </div>
      </div>

      <div
        className={cn("mt-3 min-h-8", chips.length === 0 && "hidden md:block")}
      >
        <FilterChips
          chips={chips}
          onRemove={(chip) => update(chip.remove)}
          onClearAll={state.clearAll}
          fallbackRef={headingRef}
        />
      </div>

      <div className="mt-3">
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
  return <HorizontalBarFilters />
}
