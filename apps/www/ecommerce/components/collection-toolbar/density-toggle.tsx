"use client"

import * as React from "react"
import {
  Columns2Icon,
  Columns3Icon,
  Columns4Icon,
  LayoutGridIcon,
  LayoutListIcon,
  SquareIcon,
} from "lucide-react"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { ToggleGroup, ToggleGroupItem } from "@/registry/fujin/ui/toggle-group"

import {
  CollectionPage,
  isAvailable,
  plural,
  stayOnPage,
  TileBadge,
} from "./shared"

const store = stores.fashion
const products = store.products

type View = "grid" | "list"
type Columns = "2" | "3" | "4"
type MobileColumns = "1" | "2"

const desktopColumns: {
  value: Columns
  label: string
  icon: typeof SquareIcon
}[] = [
  { value: "2", label: "Two columns", icon: Columns2Icon },
  { value: "3", label: "Three columns", icon: Columns3Icon },
  { value: "4", label: "Four columns", icon: Columns4Icon },
]

const mobileColumns: {
  value: MobileColumns
  label: string
  icon: typeof SquareIcon
}[] = [
  { value: "1", label: "One column", icon: SquareIcon },
  { value: "2", label: "Two columns", icon: Columns2Icon },
]

const gridClass: Record<Columns, string> = {
  "2": "md:grid-cols-2",
  "3": "md:grid-cols-3",
  "4": "md:grid-cols-4",
}

/* The image width each density really renders at, for `sizes`. */
function imageSizes(view: View, columns: Columns, mobile: MobileColumns) {
  if (view === "list") return "(min-width: 768px) 176px, 112px"
  const desktop = { "2": "600px", "3": "400px", "4": "300px" }[columns]
  const tablet = { "2": "46vw", "3": "31vw", "4": "23vw" }[columns]
  return `(min-width: 1280px) ${desktop}, (min-width: 768px) ${tablet}, ${mobile === "1" ? "92vw" : "46vw"}`
}

/** Colour names a product comes in, for the list view. */
function colourNames(product: Product) {
  const option = product.options.find((item) =>
    item.values.some((value) => value.color)
  )
  return option?.values.map((value) => value.label) ?? []
}

/** "Sizes XS, S, M": the sizes that can still be ordered, for the list. */
function sizeSummary(product: Product) {
  const option = product.options.find(
    (item) => item.name === "Size" || item.name === "Waist"
  )
  const labels = (option?.values ?? [])
    .filter((value) => value.available !== false)
    .map((value) => value.label)
  if (labels.length === 0) return ""
  return labels.length <= 5
    ? `${option?.name === "Waist" ? "Waist" : "Sizes"} ${labels.join(", ")}`
    : `${labels.length} sizes in stock`
}

function stockNote(product: Product) {
  if (!isAvailable(product)) return "Sold out"
  if (product.inventory <= 10) return `Only ${product.inventory} left`
  return "In stock"
}

/*
 * One card that is a tile in the grid and a row in the list. Its parts are
 * layout-animated separately, so the photograph and the text each travel to
 * their new place instead of the whole card being stretched there.
 */
function DensityCard({
  product,
  view,
  sizes,
  animateText,
}: {
  product: Product
  view: View
  sizes: string
  /** False on first render, so text does not fade in on page load. */
  animateText: boolean
}) {
  const [image] = product.images
  const list = view === "list"
  const colours = colourNames(product)

  return (
    <article
      data-slot="product-tile"
      data-view={view}
      className={cn(
        "group/tile relative flex",
        list ? "flex-row items-start gap-4 md:gap-6" : "flex-col gap-3"
      )}
    >
      <motion.div
        layout
        transition={{ layout: { duration: duration.slow, ease: ease.inOut } }}
        className={cn(
          "relative shrink-0 overflow-hidden rounded-md bg-muted",
          list ? "w-28 md:w-44" : "w-full"
        )}
      >
        {image ? (
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes={sizes}
            className={cn(
              "ease-out-quint transition-transform duration-500 motion-reduce:transition-none pointer-fine:group-hover/tile:scale-[1.03]",
              !isAvailable(product) && "opacity-70"
            )}
          />
        ) : null}
        <TileBadge product={product} className="absolute top-2 left-2" />
      </motion.div>
      {/*
       * Within a view the text glides with its card. Between grid and list
       * it would cross the photograph on the way, so it is re-mounted and
       * fades in at its new place once the image has mostly arrived.
       */}
      <motion.div
        key={view}
        layout="position"
        initial={animateText ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{
          opacity: { duration: duration.base, ease: ease.out, delay: 0.2 },
          layout: { duration: duration.slow, ease: ease.inOut },
        }}
        className={cn(
          "flex min-w-0 flex-col gap-1 text-sm",
          list && "flex-1 md:pt-2"
        )}
      >
        <h3 className={cn("leading-snug", list && "text-base font-medium")}>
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
        {list ? (
          <>
            <p className="mt-1 max-w-prose text-pretty text-muted-foreground">
              {product.blurb}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {[colours.join(", "), sizeSummary(product), stockNote(product)]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </>
        ) : null}
      </motion.div>
    </article>
  )
}

const segmentItem =
  "h-9 min-w-9 px-2.5 data-[pressed]:bg-primary data-[pressed]:text-primary-foreground"

function DensityToolbar() {
  const [view, setView] = React.useState<View>("grid")
  const [columns, setColumns] = React.useState<Columns>("4")
  const [mobile, setMobile] = React.useState<MobileColumns>("2")
  const [viewChanged, setViewChanged] = React.useState(false)
  const sizes = imageSizes(view, columns, mobile)

  return (
    <CollectionPage
      storeName={store.name}
      nav={["New in", "Clothing", "Shoes", "Bags", "Journal"]}
      crumb="Clothing"
      title="The autumn wardrobe"
      blurb="Coats, knitwear and the pieces worn under them."
      resultCount={products.length}
      hint="Change the number of columns or switch to the list: each card travels to its new place instead of jumping."
    >
      <div
        data-slot="collection-toolbar"
        role="group"
        aria-label="Layout"
        className="sticky top-14 z-20 -mx-4 mt-6 flex items-center justify-between gap-3 border-b bg-background px-4 py-2.5 md:-mx-8 md:mt-8 md:px-8"
      >
        <p className="text-sm text-muted-foreground tabular-nums">
          {plural(products.length)}
        </p>
        <div className="flex items-center gap-2 md:gap-4">
          {/*
           * Density only means something in the grid, so the column choice
           * is hidden while the list is showing. Phones choose one or two
           * columns, larger screens two to four.
           */}
          {view === "grid" ? (
            <>
              <ToggleGroup
                aria-label="Columns"
                variant="outline"
                value={[columns]}
                onValueChange={(value) => {
                  const next = value[0] as Columns | undefined
                  if (next) setColumns(next)
                }}
                className="hidden md:flex"
              >
                {desktopColumns.map(({ value, label, icon: Icon }) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    aria-label={label}
                    className={segmentItem}
                  >
                    <Icon aria-hidden />
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <ToggleGroup
                aria-label="Columns"
                variant="outline"
                value={[mobile]}
                onValueChange={(value) => {
                  const next = value[0] as MobileColumns | undefined
                  if (next) setMobile(next)
                }}
                className="md:hidden"
              >
                {mobileColumns.map(({ value, label, icon: Icon }) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    aria-label={label}
                    className={segmentItem}
                  >
                    <Icon aria-hidden />
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </>
          ) : null}
          <ToggleGroup
            aria-label="View"
            variant="outline"
            value={[view]}
            onValueChange={(value) => {
              const next = value[0] as View | undefined
              if (next) {
                setView(next)
                setViewChanged(true)
              }
            }}
          >
            <ToggleGroupItem
              value="grid"
              aria-label="Grid"
              className={segmentItem}
            >
              <LayoutGridIcon aria-hidden />
              <span aria-hidden className="hidden lg:inline">
                Grid
              </span>
            </ToggleGroupItem>
            <ToggleGroupItem
              value="list"
              aria-label="List"
              className={segmentItem}
            >
              <LayoutListIcon aria-hidden />
              <span aria-hidden className="hidden lg:inline">
                List
              </span>
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      <ul
        data-slot="collection-results"
        data-view={view}
        className={cn(
          "mt-6 grid md:mt-8",
          view === "list"
            ? "grid-cols-1 gap-y-6 md:gap-y-8"
            : cn(
                mobile === "1" ? "grid-cols-1" : "grid-cols-2",
                gridClass[columns],
                "gap-x-3 gap-y-8 md:gap-x-5 lg:gap-x-6 lg:gap-y-10"
              )
        )}
      >
        {products.map((product) => (
          <motion.li
            key={product.id}
            layout
            transition={{
              layout: { duration: duration.slow, ease: ease.inOut },
            }}
            className={cn(view === "list" && "border-b pb-6 md:pb-8")}
          >
            <DensityCard
              product={product}
              view={view}
              sizes={sizes}
              animateText={viewChanged}
            />
          </motion.li>
        ))}
      </ul>
    </CollectionPage>
  )
}

export default function Preview() {
  return <DensityToolbar />
}
