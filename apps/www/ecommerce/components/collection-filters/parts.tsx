"use client"

import * as React from "react"
import { CheckIcon, SearchIcon, ShoppingBagIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import type { Badge, Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import { Checkbox } from "@/registry/fujin/ui/checkbox"
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"
import { Slider } from "@/registry/fujin/ui/slider"
import { Switch } from "@/registry/fujin/ui/switch"

import {
  type ActiveFilter,
  type Facet,
  formatRange,
  isAvailable,
  type PriceRange,
} from "./catalog"

/*
 * Markup shared by the collection-filters variants: the page around the
 * grid, a small product tile, the facet controls and the chip row.
 */

export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

export function plural(count: number, word = "product") {
  return `${count} ${count === 1 ? word : `${word}s`}`
}

/* ------------------------------------------------------------------------ */
/* Page                                                                      */
/* ------------------------------------------------------------------------ */

/**
 * Preview scaffolding: a plain store header and the collection heading. The
 * live region reads the new result count once per change, so a screen
 * reader hears the effect of a filter without leaving the control.
 */
export function CollectionShell({
  storeName,
  nav,
  crumb,
  title,
  blurb,
  resultCount,
  hint,
  headingRef,
  children,
  className,
}: {
  storeName: string
  nav: string[]
  crumb: string
  title: string
  blurb?: string
  resultCount: number
  hint?: string
  headingRef?: React.Ref<HTMLHeadingElement>
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("min-h-svh bg-background", className)}>
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
          <span className="font-serif text-xl whitespace-nowrap">
            {storeName}
          </span>
          <div
            aria-hidden
            className="hidden flex-1 justify-center gap-7 text-sm text-muted-foreground lg:flex"
          >
            {nav.map((item) => (
              <span
                key={item}
                className={cn(item === crumb && "text-foreground")}
              >
                {item}
              </span>
            ))}
          </div>
          <div aria-hidden className="flex gap-4 text-muted-foreground">
            <SearchIcon className="size-5" />
            <ShoppingBagIcon className="size-5" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-16 md:px-8 md:pt-8">
        <p className="text-xs text-muted-foreground">
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Home
          </a>
          <span aria-hidden className="px-1.5">
            /
          </span>
          {crumb}
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <div className="max-w-xl">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="font-serif text-3xl outline-none md:text-4xl"
            >
              {title}
            </h1>
            {blurb ? (
              <p className="mt-2 text-sm text-pretty text-muted-foreground">
                {blurb}
              </p>
            ) : null}
          </div>
        </div>
        {hint ? (
          <PreviewHint className="mx-0 mt-4 text-left">{hint}</PreviewHint>
        ) : null}
        {children}
      </main>
      <p role="status" className="sr-only">
        {`${plural(resultCount)} shown`}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------------ */
/* Product tile                                                              */
/* ------------------------------------------------------------------------ */

const badgeLabels: Record<Badge, string> = {
  new: "New",
  sale: "Sale",
  bestseller: "Bestseller",
  "low-stock": "Low stock",
  "sold-out": "Sold out",
  preorder: "Pre-order",
  limited: "Limited",
}

/* One badge, the most decisive one, so the photograph stays the loudest. */
function tileBadge(product: Product): Badge | null {
  if (!isAvailable(product)) return "sold-out"
  if (product.badges.includes("sale")) return "sale"
  return product.badges[0] ?? null
}

/** The colours a product comes in, for the dots under the title. */
function swatchColours(product: Product) {
  const option = product.options.find((item) =>
    item.values.some((value) => value.color)
  )
  return option?.values.filter((value) => value.color) ?? []
}

export function ProductTile({
  product,
  sizes,
  ratio = 4 / 5,
}: {
  product: Product
  sizes: string
  ratio?: number
}) {
  const badge = tileBadge(product)
  const colours = swatchColours(product)
  const [image] = product.images

  return (
    <article data-slot="product-tile" className="group/tile relative">
      <div className="relative overflow-hidden rounded-md bg-muted">
        {image ? (
          <StoreImage
            image={image}
            ratio={ratio}
            sizes={sizes}
            className={cn(
              "ease-out-quint transition-transform duration-500 motion-reduce:transition-none pointer-fine:group-hover/tile:scale-[1.03]",
              badge === "sold-out" && "opacity-70"
            )}
          />
        ) : null}
        {badge ? (
          <span
            data-slot="product-tile-badge"
            className={cn(
              "absolute top-2 left-2 inline-flex h-6 items-center rounded-full px-2.5 text-[0.6875rem] font-medium tracking-wide",
              badge === "sale"
                ? "bg-destructive text-destructive-foreground"
                : badge === "sold-out"
                  ? "bg-muted text-muted-foreground"
                  : "bg-background text-foreground"
            )}
          >
            {badgeLabels[badge]}
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex flex-col gap-1 text-sm">
        <h3 className="leading-snug">
          {/* The link covers the whole tile, so the image is a target too. */}
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.title}
          </a>
        </h3>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-muted-foreground"
        />
        {colours.length > 1 ? (
          <span className="mt-0.5 flex items-center gap-1.5">
            <span className="sr-only">{colours.length} colours</span>
            {colours.map((colour) => (
              <span
                key={colour.label}
                aria-hidden
                className="size-3 rounded-full border border-foreground/15"
                style={{ backgroundColor: colour.color }}
              />
            ))}
          </span>
        ) : null}
      </div>
    </article>
  )
}

/* ------------------------------------------------------------------------ */
/* Results                                                                   */
/* ------------------------------------------------------------------------ */

/**
 * The grid cross-fades as a whole when the result set changes: the old set
 * fades out (150ms, ease-in) while the new one fades in on top of it (250ms,
 * ease-out). Opacity only, so it reads the same under reduced motion.
 */
export function CrossFadeResults({
  resultsKey,
  products,
  sizes,
  gridClassName,
  empty,
}: {
  resultsKey: string
  products: Product[]
  sizes: string
  gridClassName: string
  empty: React.ReactNode
}) {
  return (
    <div data-slot="collection-results" className="relative">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={resultsKey}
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
          {products.length === 0 ? (
            empty
          ) : (
            <ul className={gridClassName}>
              {products.map((product) => (
                <li key={product.id}>
                  <ProductTile product={product} sizes={sizes} />
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export function EmptyResults({
  onClear,
  className,
}: {
  onClear: () => void
  className?: string
}) {
  return (
    <div
      data-slot="collection-empty"
      className={cn(
        "flex flex-col items-center rounded-lg border border-dashed px-6 py-14 text-center",
        className
      )}
    >
      <p className="font-serif text-xl">Nothing matches all of these</p>
      <p className="mt-2 max-w-xs text-sm text-muted-foreground">
        Remove a filter or two, or start again from the full collection.
      </p>
      <Button variant="outline" className="mt-5" onClick={onClear}>
        Clear all filters
      </Button>
    </div>
  )
}

/* ------------------------------------------------------------------------ */
/* Applied filters                                                           */
/* ------------------------------------------------------------------------ */

/**
 * Applied filters as chips. Removing one moves focus to its neighbour (or
 * to `fallbackRef` when it was the last), so keyboard users are never
 * dropped back at the top of the page.
 */
export function FilterChips({
  chips,
  onRemove,
  onClearAll,
  fallbackRef,
  className,
}: {
  chips: ActiveFilter[]
  onRemove: (chip: ActiveFilter) => void
  onClearAll: () => void
  fallbackRef: React.RefObject<HTMLElement | null>
  className?: string
}) {
  const listRef = React.useRef<HTMLUListElement>(null)
  // Motion's reduced-motion mode would still snap a leaving chip to its
  // exit scale; with reduced motion chips only fade.
  const chipScale = useReducedMotion() ? 1 : 0.9

  const focusAfterRemoval = (nextKey: string | undefined) => {
    requestAnimationFrame(() => {
      const target = nextKey
        ? listRef.current?.querySelector<HTMLElement>(
            `[data-chip-key="${nextKey}"]`
          )
        : null
      ;(target ?? fallbackRef.current)?.focus()
    })
  }

  return (
    <div
      data-slot="filter-chips"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      <h2 className="sr-only">Applied filters</h2>
      <ul ref={listRef} className="contents">
        <AnimatePresence initial={false} mode="popLayout">
          {chips.map((chip, index) => (
            <motion.li
              key={chip.key}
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
                data-slot="filter-chip"
                data-chip-key={chip.key}
                aria-label={`Remove ${chip.group}: ${chip.label}`}
                onClick={() => {
                  onRemove(chip)
                  focusAfterRemoval(
                    chips[index + 1]?.key ?? chips[index - 1]?.key
                  )
                }}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border bg-background pr-2 pl-3 text-xs font-medium transition-colors outline-none hover:border-foreground/40 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                {chip.label}
                <XIcon aria-hidden className="size-3.5 text-muted-foreground" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {chips.length > 1 ? (
        <button
          type="button"
          onClick={() => {
            onClearAll()
            focusAfterRemoval(undefined)
          }}
          className="inline-flex h-8 cursor-pointer items-center rounded-sm px-1 text-xs font-medium underline underline-offset-4 outline-none hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          Clear all
        </button>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------------ */
/* Facet controls                                                            */
/* ------------------------------------------------------------------------ */

function Count({ value }: { value: number }) {
  return (
    <span className="text-xs text-muted-foreground tabular-nums">
      <span aria-hidden>{value}</span>
      <span className="sr-only">, {plural(value)}</span>
    </span>
  )
}

type FacetControlProps = {
  facet: Facet
  counts: Record<string, number>
  selected: string[]
  onToggle: (value: string) => void
  /** Values past this many sit behind "Show all". */
  limit?: number
  className?: string
}

/**
 * Checkbox rows with result counts. A value that would empty the grid is
 * disabled rather than hidden, so the list does not reflow under the pointer.
 */
export function CheckboxFacet({
  facet,
  counts,
  selected,
  onToggle,
  limit,
  className,
}: FacetControlProps) {
  const [expanded, setExpanded] = React.useState(false)
  const collapsible = limit !== undefined && facet.values.length > limit + 1
  // Never hide a chosen value behind "Show all".
  const visible =
    collapsible && !expanded
      ? facet.values.filter(
          (value, index) => index < limit || selected.includes(value.value)
        )
      : facet.values

  return (
    <div className={className}>
      <ul className="flex flex-col gap-0.5">
        {visible.map((value) => {
          const count = counts[value.value] ?? 0
          const checked = selected.includes(value.value)
          const disabled = count === 0 && !checked
          return (
            <li key={value.value}>
              <label
                data-slot="facet-option"
                className={cn(
                  "flex min-h-9 cursor-pointer items-center gap-3 rounded-md text-sm",
                  disabled && "cursor-not-allowed text-muted-foreground"
                )}
              >
                <Checkbox
                  checked={checked}
                  disabled={disabled}
                  onCheckedChange={() => onToggle(value.value)}
                />
                <span className="flex-1">{value.label}</span>
                <Count value={count} />
              </label>
            </li>
          )
        })}
      </ul>
      {collapsible ? (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
          className="mt-1 inline-flex h-8 cursor-pointer items-center rounded-sm text-xs font-medium underline underline-offset-4 outline-none hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          {expanded ? "Show fewer" : `Show all ${facet.values.length}`}
        </button>
      ) : null}
    </div>
  )
}

/* A tick on a swatch must contrast with the swatch, not with the theme. */
function isLight(hex = "#ffffff") {
  const value = Number.parseInt(hex.replace("#", ""), 16)
  const r = (value >> 16) & 255
  const g = (value >> 8) & 255
  const b = value & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 150
}

/**
 * Colour swatches as checkbox rows: the colour, its name and a count. The
 * name is always written out; a circle of colour alone is not a label.
 */
export function SwatchFacet({
  facet,
  counts,
  selected,
  onToggle,
  className,
}: FacetControlProps) {
  return (
    <ul className={cn("grid grid-cols-1 gap-0.5", className)}>
      {facet.values.map((value) => {
        const count = counts[value.value] ?? 0
        const checked = selected.includes(value.value)
        const disabled = count === 0 && !checked
        return (
          <li key={value.value}>
            <button
              type="button"
              role="checkbox"
              aria-checked={checked}
              disabled={disabled}
              data-slot="facet-swatch"
              onClick={() => onToggle(value.value)}
              className="group/swatch flex min-h-9 w-full cursor-pointer items-center gap-3 rounded-md text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:text-muted-foreground"
            >
              <span
                aria-hidden
                className={cn(
                  "relative flex size-6 shrink-0 items-center justify-center rounded-full border border-foreground/15 transition-shadow duration-150",
                  checked &&
                    "ring-2 ring-foreground ring-offset-2 ring-offset-background",
                  disabled && "opacity-40"
                )}
                style={{ backgroundColor: value.swatch }}
              >
                {checked ? (
                  <CheckIcon
                    className={cn(
                      "size-3.5",
                      isLight(value.swatch) ? "text-black" : "text-white"
                    )}
                  />
                ) : null}
              </span>
              <span className="flex-1">{value.label}</span>
              <Count value={count} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Sizes as a grid of boxes, the way they appear on the product page. */
export function SizeFacet({
  facet,
  counts,
  selected,
  onToggle,
  className,
}: FacetControlProps) {
  return (
    <ul className={cn("grid grid-cols-5 gap-2", className)}>
      {facet.values.map((value) => {
        const count = counts[value.value] ?? 0
        const checked = selected.includes(value.value)
        const disabled = count === 0 && !checked
        return (
          <li key={value.value}>
            <button
              type="button"
              aria-pressed={checked}
              disabled={disabled}
              data-slot="facet-size"
              onClick={() => onToggle(value.value)}
              className={cn(
                "flex h-10 w-full cursor-pointer items-center justify-center rounded-md border text-sm transition-colors duration-150 outline-none hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                checked &&
                  "border-primary bg-primary text-primary-foreground hover:border-primary",
                "disabled:cursor-not-allowed disabled:text-muted-foreground disabled:line-through disabled:hover:border-border"
              )}
            >
              {value.label}
              <span className="sr-only">, {plural(count)}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Renders a facet with the control its `display` asks for. */
export function FacetControl(props: FacetControlProps) {
  if (props.facet.display === "swatch") return <SwatchFacet {...props} />
  if (props.facet.display === "size") return <SizeFacet {...props} />
  return <CheckboxFacet {...props} />
}

const moneyFormat = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
} as const

/**
 * A two-thumb slider with a number field for each end. The slider can be
 * dragged, clicked or moved with the arrow keys; the fields take exact
 * amounts. Results update when a thumb is released or a field is left.
 */
export function PriceFilter({
  bounds,
  draft,
  onDraftChange,
  onCommit,
  className,
}: {
  bounds: PriceRange
  draft: PriceRange
  onDraftChange: (range: PriceRange) => void
  onCommit: (range: PriceRange) => void
  className?: string
}) {
  const [min, max] = draft
  // Base UI commits a typed amount on blur; Enter should apply it as well.
  const commitOnEnter = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") onCommit(draft)
  }
  const step = bounds[1] - bounds[0] > 1000 ? 50 : 10

  return (
    <div data-slot="price-filter" className={cn("pt-1", className)}>
      <Slider
        value={draft}
        min={bounds[0]}
        max={bounds[1]}
        step={step}
        minStepsBetweenValues={1}
        getAriaLabel={(index) =>
          index === 0 ? "Minimum price" : "Maximum price"
        }
        getAriaValueText={(formatted, value) =>
          new Intl.NumberFormat("en-US", moneyFormat).format(value)
        }
        onValueChange={(value) =>
          onDraftChange([value[0] ?? min, value[1] ?? max])
        }
        onValueCommitted={(value) =>
          onCommit([value[0] ?? min, value[1] ?? max])
        }
        className="px-2"
      />
      <div className="mt-3 flex items-center gap-2">
        <NumberField
          value={min}
          min={bounds[0]}
          max={bounds[1]}
          step={step}
          format={moneyFormat}
          locale="en-US"
          onValueChange={(value) => onDraftChange([value ?? bounds[0], max])}
          onValueCommitted={(value) => onCommit([value ?? bounds[0], max])}
        >
          <NumberFieldGroup className="h-10">
            <NumberFieldInput
              aria-label="Minimum price"
              onKeyDown={commitOnEnter}
            />
          </NumberFieldGroup>
        </NumberField>
        <span aria-hidden className="text-muted-foreground">
          –
        </span>
        <NumberField
          value={max}
          min={bounds[0]}
          max={bounds[1]}
          step={step}
          format={moneyFormat}
          locale="en-US"
          onValueChange={(value) => onDraftChange([min, value ?? bounds[1]])}
          onValueCommitted={(value) => onCommit([min, value ?? bounds[1]])}
        >
          <NumberFieldGroup className="h-10">
            <NumberFieldInput
              aria-label="Maximum price"
              onKeyDown={commitOnEnter}
            />
          </NumberFieldGroup>
        </NumberField>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        The full range is {formatRange(bounds)}.
      </p>
    </div>
  )
}

export function InStockSwitch({
  checked,
  count,
  onCheckedChange,
  className,
}: {
  checked: boolean
  count: number
  onCheckedChange: (checked: boolean) => void
  className?: string
}) {
  return (
    <label
      data-slot="in-stock-switch"
      className={cn(
        "flex min-h-9 cursor-pointer items-center gap-3 text-sm",
        className
      )}
    >
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
      <span className="flex-1">In stock only</span>
      <Count value={count} />
    </label>
  )
}
