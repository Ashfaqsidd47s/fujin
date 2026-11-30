"use client"

import * as React from "react"
import {
  ArrowDownUpIcon,
  CheckIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import { Checkbox } from "@/registry/fujin/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/registry/fujin/ui/radio-group"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/registry/fujin/ui/sheet"
import { Switch } from "@/registry/fujin/ui/switch"

import {
  applyFilters,
  CollectionPage,
  countFor,
  type FilterDef,
  isAvailable,
  plural,
  ProductTile,
  RollingNumber,
  type SortId,
  sortLabel,
  sortOptions,
  sortProducts,
} from "./shared"

const store = stores.home
const products = store.products

const ofType =
  (...types: string[]) =>
  (product: Product) =>
    types.includes(product.type)

const colourFamilies: Record<string, string> = {
  "Ivory Bouclé": "ivory",
  Ivory: "ivory",
  "Chalk Linen": "ivory",
  "Oat Bouclé": "oat",
  "Raw Clay": "oat",
  Oat: "oat",
  "Oatmeal Linen": "oat",
  "Natural Linen": "oat",
  Stone: "stone",
  Olive: "sage",
  "Sage Speckle": "sage",
  "Sage Linen": "sage",
  "Charcoal Bouclé": "charcoal",
  "Charcoal Linen": "charcoal",
}

/* The colour families a product can be ordered in today. */
function familiesOf(product: Product) {
  return new Set(
    product.options.flatMap((option) =>
      option.values
        .filter((value) => value.color && value.available !== false)
        .flatMap((value) => colourFamilies[value.label] ?? [])
    )
  )
}

const ofColour = (family: string) => (product: Product) =>
  familiesOf(product).has(family)

const categories: FilterDef[] = [
  {
    id: "seating",
    label: "Seating",
    group: "Category",
    test: ofType("Lounge Chair", "Sofa"),
  },
  {
    id: "tables",
    label: "Tables",
    group: "Category",
    test: ofType("Coffee Table"),
  },
  {
    id: "lighting",
    label: "Lighting and mirrors",
    group: "Category",
    test: ofType("Lighting", "Mirror"),
  },
  {
    id: "textiles",
    label: "Throws and rugs",
    group: "Category",
    test: ofType("Throw", "Rug"),
  },
  {
    id: "ceramics",
    label: "Ceramics and planters",
    group: "Category",
    test: ofType("Vases", "Planter", "Tableware"),
  },
]

const colours: (FilterDef & { swatch: string })[] = [
  { id: "ivory", label: "Ivory", swatch: "#ede8de" },
  { id: "oat", label: "Oat", swatch: "#d8cab2" },
  { id: "stone", label: "Stone", swatch: "#c6c1b7" },
  { id: "sage", label: "Sage", swatch: "#8f9876" },
  { id: "charcoal", label: "Charcoal", swatch: "#4a4744" },
].map((colour) => ({ ...colour, group: "Colour", test: ofColour(colour.id) }))

const prices: FilterDef[] = [
  {
    id: "under-100",
    label: "Under $100",
    group: "Price",
    test: (product) => product.price < 100,
  },
  {
    id: "100-500",
    label: "$100 to $500",
    group: "Price",
    test: (product) => product.price >= 100 && product.price < 500,
  },
  {
    id: "500-up",
    label: "$500 and over",
    group: "Price",
    test: (product) => product.price >= 500,
  },
]

const inStock: FilterDef = {
  id: "in-stock",
  label: "In stock",
  group: "Availability",
  test: isAvailable,
}

const filters = [...categories, ...colours, ...prices, inStock]

const SIZES = "(min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw"

const sheetMotion =
  "ease-out-quint duration-400 data-[ending-style]:duration-250 data-[ending-style]:ease-in-quart"

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="border-b py-5 last:border-b-0">
      <h3 className="mb-3 text-sm font-medium">{title}</h3>
      {children}
    </section>
  )
}

function MobileBarToolbar() {
  const [active, setActive] = React.useState<string[]>([])
  const [sort, setSort] = React.useState<SortId>("featured")
  const [sheet, setSheet] = React.useState<"filter" | "sort" | null>(null)
  const filterButtonRef = React.useRef<HTMLButtonElement>(null)
  const sortButtonRef = React.useRef<HTMLButtonElement>(null)

  const results = sortProducts(applyFilters(products, filters, active), sort)
  const toggle = (id: string) =>
    setActive((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    )
  const count = (def: FilterDef) => countFor(products, filters, active, def)

  return (
    <CollectionPage
      storeName={store.name}
      nav={["Seating", "Tables", "Lighting", "Textiles", "Ceramics"]}
      crumb="Living room"
      title="The living room"
      blurb="Furniture and objects for quiet, lived-in rooms."
      resultCount={results.length}
      hint="Filter and Sort sit at the bottom of the screen, in reach of a thumb, wherever you are on the page."
      // Room for the bar, so it never covers the last row.
      className="pb-24"
    >
      <p className="mt-6 text-sm text-muted-foreground tabular-nums">
        {plural(results.length)}
        {sort !== "featured" ? `, ${sortLabel(sort).toLowerCase()}` : ""}
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
        {results.map((product) => (
          <li key={product.id}>
            <ProductTile product={product} sizes={SIZES} />
          </li>
        ))}
      </ul>

      {/*
       * The bar: two halves on a phone, a floating pill on larger screens.
       * It sits above the safe area so it clears the home indicator.
       */}
      <div
        data-slot="collection-toolbar"
        role="group"
        aria-label="Filter and sort"
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-background pb-[env(safe-area-inset-bottom)] md:inset-x-auto md:bottom-6 md:left-1/2 md:-translate-x-1/2 md:rounded-full md:border md:pb-0 md:shadow-lg"
      >
        <div className="flex h-14 items-stretch md:h-12">
          <button
            ref={filterButtonRef}
            type="button"
            onClick={() => setSheet("filter")}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 px-6 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:rounded-l-full"
          >
            <SlidersHorizontalIcon aria-hidden className="size-4" />
            Filter
            {active.length > 0 ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[0.6875rem] text-primary-foreground tabular-nums">
                {active.length}
                <span className="sr-only"> applied</span>
              </span>
            ) : null}
          </button>
          <span aria-hidden className="my-3 w-px bg-border" />
          <button
            ref={sortButtonRef}
            type="button"
            onClick={() => setSheet("sort")}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 px-6 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:rounded-r-full"
          >
            <ArrowDownUpIcon aria-hidden className="size-4" />
            <span className="flex flex-col items-start leading-tight">
              Sort
              <span className="text-xs font-normal text-muted-foreground">
                <span className="sr-only">, currently </span>
                {sortLabel(sort)}
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Filter sheet: choices apply as they are made. */}
      <Sheet
        open={sheet === "filter"}
        onOpenChange={(open) => setSheet(open ? "filter" : null)}
      >
        <SheetContent
          side="bottom"
          showCloseButton={false}
          finalFocus={filterButtonRef}
          className={cn(
            sheetMotion,
            "h-[85dvh] max-h-none gap-0 overflow-hidden rounded-t-2xl md:mx-auto md:max-w-lg md:border-x"
          )}
        >
          <div className="flex shrink-0 items-center justify-between border-b px-5 py-3">
            <SheetTitle className="font-serif text-xl font-normal">
              Filter
            </SheetTitle>
            <SheetClose
              aria-label="Close filters"
              render={
                <Button variant="ghost" size="icon" className="-mr-2 size-11" />
              }
            >
              <XIcon aria-hidden className="size-5" />
            </SheetClose>
          </div>
          <SheetDescription className="sr-only">
            Choices apply as you make them.
          </SheetDescription>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
            <Section title="Category">
              <ul className="flex flex-col">
                {categories.map((def) => {
                  const checked = active.includes(def.id)
                  const n = count(def)
                  return (
                    <li key={def.id}>
                      <label
                        className={cn(
                          "flex min-h-12 cursor-pointer items-center gap-3 text-sm",
                          n === 0 &&
                            !checked &&
                            "cursor-not-allowed text-muted-foreground"
                        )}
                      >
                        <Checkbox
                          checked={checked}
                          disabled={n === 0 && !checked}
                          onCheckedChange={() => toggle(def.id)}
                          className="size-5"
                        />
                        <span className="flex-1">{def.label}</span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {n}
                          <span className="sr-only"> products</span>
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </Section>

            <Section title="Colour">
              <ul className="grid grid-cols-5 gap-2">
                {colours.map((def) => {
                  const pressed = active.includes(def.id)
                  const n = count(def)
                  return (
                    <li key={def.id}>
                      <button
                        type="button"
                        aria-pressed={pressed}
                        disabled={n === 0 && !pressed}
                        onClick={() => toggle(def.id)}
                        className="group/swatch flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-md py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:text-muted-foreground"
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "flex size-10 items-center justify-center rounded-full border border-foreground/15 transition-shadow duration-150 group-disabled/swatch:opacity-40",
                            pressed &&
                              "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                          )}
                          style={{ backgroundColor: def.swatch }}
                        >
                          {pressed ? (
                            <CheckIcon
                              className={cn(
                                "size-4",
                                def.id === "charcoal" || def.id === "sage"
                                  ? "text-white"
                                  : "text-black"
                              )}
                            />
                          ) : null}
                        </span>
                        {def.label}
                        <span className="sr-only">, {plural(n)}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Section>

            <Section title="Price">
              <ul className="flex flex-wrap gap-2">
                {prices.map((def) => {
                  const pressed = active.includes(def.id)
                  const n = count(def)
                  return (
                    <li key={def.id}>
                      <button
                        type="button"
                        aria-pressed={pressed}
                        disabled={n === 0 && !pressed}
                        onClick={() => toggle(def.id)}
                        className={cn(
                          "inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          pressed
                            ? "border-primary bg-primary text-primary-foreground"
                            : "hover:border-foreground/50",
                          "disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted-foreground"
                        )}
                      >
                        {def.label}
                        <span
                          className={cn(
                            "text-xs tabular-nums",
                            pressed
                              ? "text-primary-foreground/70"
                              : "text-muted-foreground"
                          )}
                        >
                          {n}
                          <span className="sr-only"> products</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Section>

            <Section title="Availability">
              <label className="flex min-h-12 cursor-pointer items-center gap-3 text-sm">
                <span className="flex-1">In stock only</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {count(inStock)}
                  <span className="sr-only"> products</span>
                </span>
                <Switch
                  checked={active.includes(inStock.id)}
                  onCheckedChange={() => toggle(inStock.id)}
                />
              </label>
            </Section>
          </div>

          <div className="flex shrink-0 gap-3 border-t bg-background px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Button
              variant="outline"
              className="h-12 flex-1"
              disabled={active.length === 0}
              onClick={() => setActive([])}
            >
              Clear all
            </Button>
            <SheetClose render={<Button className="h-12 flex-[2]" />}>
              <span>
                Show <RollingNumber value={results.length} />{" "}
                {results.length === 1 ? "product" : "products"}
              </span>
            </SheetClose>
          </div>
        </SheetContent>
      </Sheet>

      {/* Sort sheet: one tap chooses and closes. */}
      <Sheet
        open={sheet === "sort"}
        onOpenChange={(open) => setSheet(open ? "sort" : null)}
      >
        <SheetContent
          side="bottom"
          showCloseButton={false}
          finalFocus={sortButtonRef}
          className={cn(
            sheetMotion,
            "gap-0 rounded-t-2xl pb-[max(1rem,env(safe-area-inset-bottom))] md:mx-auto md:max-w-lg md:border-x"
          )}
        >
          <div className="flex items-center justify-between border-b px-5 py-3">
            <SheetTitle className="font-serif text-xl font-normal">
              Sort by
            </SheetTitle>
            <SheetClose
              aria-label="Close sort"
              render={
                <Button variant="ghost" size="icon" className="-mr-2 size-11" />
              }
            >
              <XIcon aria-hidden className="size-5" />
            </SheetClose>
          </div>
          <SheetDescription className="sr-only">
            Choosing an order closes this sheet.
          </SheetDescription>
          <RadioGroup
            aria-label="Sort by"
            value={sort}
            onValueChange={(value) => {
              setSort(value as SortId)
              setSheet(null)
            }}
            className="gap-0 px-5 py-2"
          >
            {sortOptions.map((option) => (
              <label
                key={option.id}
                className="flex min-h-12 cursor-pointer items-center gap-3 border-b text-sm last:border-b-0"
              >
                <RadioGroupItem value={option.id} className="size-5" />
                {option.label}
              </label>
            ))}
          </RadioGroup>
        </SheetContent>
      </Sheet>
    </CollectionPage>
  )
}

export default function Preview() {
  return <MobileBarToolbar />
}
