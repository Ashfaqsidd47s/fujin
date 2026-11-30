"use client"

import * as React from "react"

import type { Product } from "@/ecommerce/data/types"

import {
  activeFilters,
  countInStock,
  countValues,
  type Facet,
  filterProducts,
  filtersKey,
  type Filters,
  noFilters,
  normalisePrice,
  priceBounds,
  type PriceRange,
  type SortId,
  sortProducts,
} from "./catalog"

/*
 * State for one filtered collection: what is applied, the price the shopper
 * is still dragging, the sort, and everything derived from them.
 *
 * The price has two values on purpose. `priceDraft` follows the slider
 * thumb and the typed digits; `filters.price` only changes when the shopper
 * lets go or leaves the field, so the grid does not churn mid-drag.
 */
export function useCollectionFilters({
  products,
  facets,
  initial = noFilters,
  initialSort = "featured",
}: {
  products: Product[]
  facets: Facet[]
  initial?: Filters
  initialSort?: SortId
}) {
  const bounds = React.useMemo(() => priceBounds(products), [products])
  const [filters, setFilters] = React.useState(initial)
  const [priceDraft, setPriceDraft] = React.useState<PriceRange>(
    initial.price ?? bounds
  )
  const [sort, setSort] = React.useState<SortId>(initialSort)

  // Every change goes through here, so a chip removed or "Clear all" also
  // moves the slider back: the draft never disagrees with what is applied.
  const update = React.useCallback(
    (change: (current: Filters) => Filters) => {
      const next = change(filters)
      setFilters(next)
      setPriceDraft(next.price ?? bounds)
    },
    [filters, bounds]
  )

  const commitPrice = React.useCallback(
    (range: PriceRange) => {
      const ordered: PriceRange = [
        Math.max(bounds[0], Math.min(range[0], range[1])),
        Math.min(bounds[1], Math.max(range[0], range[1])),
      ]
      update((current) => ({
        ...current,
        price: normalisePrice(ordered, bounds),
      }))
    },
    [bounds, update]
  )

  const results = React.useMemo(
    () => sortProducts(filterProducts(products, facets, filters), sort),
    [products, facets, filters, sort]
  )

  const countsFor = React.useCallback(
    (facet: Facet) => countValues(products, facets, filters, facet),
    [products, facets, filters]
  )

  const inStockCount = React.useMemo(
    () => countInStock(products, facets, filters),
    [products, facets, filters]
  )

  const chips = React.useMemo(
    () => activeFilters(filters, facets),
    [filters, facets]
  )

  return {
    filters,
    update,
    clearAll: () => update(() => noFilters),
    bounds,
    priceDraft,
    setPriceDraft,
    commitPrice,
    sort,
    setSort,
    results,
    countsFor,
    inStockCount,
    chips,
    /** Changes whenever the result set does; keys the grid transition. */
    resultsKey: `${filtersKey(filters)}#${sort}`,
  }
}

export type CollectionFilters = ReturnType<typeof useCollectionFilters>
