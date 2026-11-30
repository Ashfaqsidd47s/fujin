import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"

/*
 * The filtering model every collection-filters variant shares. No React and
 * no markup: facets, the shopper's choices, and the pure functions that turn
 * the two into a result list and per-value counts.
 *
 * The rules are Shopify's: values inside one facet are OR-ed ("Camel or
 * Cream"), facets are AND-ed ("Camel, in size M"), and a value's count is
 * what the shopper would get by adding it to everything else they chose.
 */

export type FacetValue = {
  value: string
  label: string
  /** CSS colour for a swatch facet. */
  swatch?: string
}

export type Facet = {
  id: string
  label: string
  /** How the values are drawn: rows with checkboxes, colour swatches or size boxes. */
  display: "list" | "swatch" | "size"
  values: FacetValue[]
  /** The facet values a product carries. */
  valuesOf: (product: Product) => string[]
}

export type PriceRange = [number, number]

export type Filters = {
  /** Facet id -> selected values. */
  values: Record<string, string[]>
  /** `null` means the whole range. */
  price: PriceRange | null
  inStock: boolean
}

export const noFilters: Filters = { values: {}, price: null, inStock: false }

export function isAvailable(product: Product) {
  return product.inventory > 0 && !product.badges.includes("sold-out")
}

/**
 * The values of one option that can actually be bought. A shopper who asks
 * for size M wants an M they can order, so sold-out sizes do not count.
 */
export function availableOptionValues(product: Product, optionName: string) {
  const option = product.options.find((item) => item.name === optionName)
  return (option?.values ?? [])
    .filter((value) => value.available !== false)
    .map((value) => value.label)
}

/** A product matches when it passes every facet except, optionally, `skip`. */
function matches(
  product: Product,
  facets: Facet[],
  filters: Filters,
  skip?: string
) {
  if (filters.inStock && skip !== "availability" && !isAvailable(product)) {
    return false
  }
  if (filters.price && skip !== "price") {
    const [min, max] = filters.price
    if (product.price < min || product.price > max) return false
  }
  for (const facet of facets) {
    if (facet.id === skip) continue
    const selected = filters.values[facet.id]
    if (!selected?.length) continue
    const own = facet.valuesOf(product)
    if (!selected.some((value) => own.includes(value))) return false
  }
  return true
}

export function filterProducts(
  products: Product[],
  facets: Facet[],
  filters: Filters
) {
  return products.filter((product) => matches(product, facets, filters))
}

/**
 * How many results each value of `facet` would give. The facet's own
 * selection is ignored, so choosing "Camel" does not zero out "Cream":
 * within a facet the shopper is widening, not narrowing.
 */
export function countValues(
  products: Product[],
  facets: Facet[],
  filters: Filters,
  facet: Facet
) {
  const counts: Record<string, number> = {}
  for (const value of facet.values) counts[value.value] = 0
  for (const product of products) {
    if (!matches(product, facets, filters, facet.id)) continue
    for (const value of new Set(facet.valuesOf(product))) {
      if (value in counts) counts[value] = (counts[value] ?? 0) + 1
    }
  }
  return counts
}

/** Results the in-stock switch would leave, given everything else chosen. */
export function countInStock(
  products: Product[],
  facets: Facet[],
  filters: Filters
) {
  return products.filter(
    (product) =>
      isAvailable(product) && matches(product, facets, filters, "availability")
  ).length
}

/**
 * Drops values no product carries, so a facet never offers a dead end the
 * catalogue could not fill even with every other filter cleared.
 */
export function definedFacet(facet: Facet, products: Product[]): Facet {
  return {
    ...facet,
    values: facet.values.filter((value) =>
      products.some((product) => facet.valuesOf(product).includes(value.value))
    ),
  }
}

/** The catalogue's price span, widened to round tens for the slider. */
export function priceBounds(products: Product[]): PriceRange {
  const prices = products.map((product) => product.price)
  return [
    Math.floor(Math.min(...prices) / 10) * 10,
    Math.ceil(Math.max(...prices) / 10) * 10,
  ]
}

export function toggleValue(
  filters: Filters,
  facetId: string,
  value: string
): Filters {
  const current = filters.values[facetId] ?? []
  const next = current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value]
  return { ...filters, values: { ...filters.values, [facetId]: next } }
}

export function clearFacet(filters: Filters, facetId: string): Filters {
  return { ...filters, values: { ...filters.values, [facetId]: [] } }
}

/** A range that spans the whole catalogue is no filter at all. */
export function normalisePrice(
  range: PriceRange,
  bounds: PriceRange
): PriceRange | null {
  const [min, max] = range
  return min <= bounds[0] && max >= bounds[1] ? null : [min, max]
}

export function formatRange([min, max]: PriceRange) {
  return `${formatMoney(min)}–${formatMoney(max)}`
}

export type ActiveFilter = {
  key: string
  /** Visible chip text: "Camel", "$200–$400", "In stock". */
  label: string
  /** Facet name for screen readers: "Remove Colour: Camel". */
  group: string
  remove: (filters: Filters) => Filters
}

/** Every applied choice as a removable chip, in facet order. */
export function activeFilters(
  filters: Filters,
  facets: Facet[]
): ActiveFilter[] {
  const chips: ActiveFilter[] = []
  for (const facet of facets) {
    for (const value of facet.values) {
      if (!filters.values[facet.id]?.includes(value.value)) continue
      chips.push({
        key: `${facet.id}:${value.value}`,
        label: value.label,
        group: facet.label,
        remove: (current) => toggleValue(current, facet.id, value.value),
      })
    }
  }
  if (filters.price) {
    chips.push({
      key: "price",
      label: formatRange(filters.price),
      group: "Price",
      remove: (current) => ({ ...current, price: null }),
    })
  }
  if (filters.inStock) {
    chips.push({
      key: "availability",
      label: "In stock",
      group: "Availability",
      remove: (current) => ({ ...current, inStock: false }),
    })
  }
  return chips
}

/** A stable string for "what is applied", used to key result transitions. */
export function filtersKey(filters: Filters) {
  const values = Object.entries(filters.values)
    .filter(([, selected]) => selected.length > 0)
    .map(([facet, selected]) => `${facet}=${[...selected].sort().join(",")}`)
    .sort()
  return [
    ...values,
    filters.price ? `price=${filters.price.join("-")}` : "",
    filters.inStock ? "stock" : "",
  ].join("|")
}

export type SortId = "featured" | "best-selling" | "price-asc" | "price-desc"

export const sortOptions: { id: SortId; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "best-selling", label: "Best selling" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
]

/** Featured keeps the merchant's order; the rest are stable sorts. */
export function sortProducts(products: Product[], sort: SortId) {
  const list = [...products]
  if (sort === "best-selling") {
    list.sort((a, b) => b.rating.count - a.rating.count)
  } else if (sort === "price-asc") {
    list.sort((a, b) => a.price - b.price)
  } else if (sort === "price-desc") {
    list.sort((a, b) => b.price - a.price)
  }
  return list
}

/**
 * Builds a facet from a lookup table: `groups` maps a raw data value (a
 * product type, an option label) to the facet value it belongs to. Small
 * catalogues read better grouped ("Ivory, Chalk, White" -> "Cream").
 */
export function groupedValues(
  raw: string[],
  groups: Record<string, string>
): string[] {
  const out = new Set<string>()
  for (const value of raw) {
    const group = groups[value]
    if (group) out.add(group)
  }
  return [...out]
}
