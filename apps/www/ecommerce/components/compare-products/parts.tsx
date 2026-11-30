"use client"

import * as React from "react"
import { CheckIcon, SearchIcon, ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

import { isSoldOut, type SpecRow, type SpecValue } from "./specs"

/*
 * Shared by the compare-products variants: the Halvard store bar with a live
 * bag, the add-to-bag button, and the specification table itself.
 */

export const store = stores.tech

export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

/* ------------------------------------------------------------------------ */
/* Bag                                                                       */
/* ------------------------------------------------------------------------ */

/*
 * The demo cart. Each variant announces adds in its own single live region,
 * alongside its other messages, so two regions never talk over each other.
 */
export function useCompareBag() {
  const { add, count } = useDemoCart()
  const addToBag = React.useCallback(
    (product: Product) => add(product, 1, defaultOptions(product)),
    [add]
  )
  return { count, addToBag }
}

export function StoreBar({ bagCount }: { bagCount: number }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
        <span className="font-serif text-xl">{store.name}</span>
        <div
          aria-hidden
          className="hidden flex-1 justify-center gap-7 text-sm text-muted-foreground lg:flex"
        >
          <span>Audio</span>
          <span>Desk</span>
          <span>Lighting</span>
          <span>Power</span>
          <span>Journal</span>
        </div>
        <div className="flex items-center gap-4 text-muted-foreground">
          <SearchIcon aria-hidden className="size-5" />
          <span
            role="img"
            aria-label={`Bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
            className="flex items-center gap-1.5 text-foreground"
          >
            <ShoppingBagIcon aria-hidden className="size-5" />
            <span
              aria-hidden
              className="relative inline-flex h-5 min-w-5 items-center justify-center overflow-hidden rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground tabular-nums"
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={bagCount}
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: "-100%", opacity: 0 }}
                  transition={{ duration: duration.base, ease: ease.out }}
                >
                  {bagCount}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
        </div>
      </div>
    </header>
  )
}

/*
 * Confirms in place: the label turns to "Added" with a tick for two
 * seconds. Disabling it would drop focus, so a second press simply adds
 * another.
 */
export function AddToBagButton({
  product,
  onAdd,
  className,
}: {
  product: Product
  onAdd: (product: Product) => void
  className?: string
}) {
  const [added, setAdded] = React.useState(false)
  const [token, setToken] = React.useState(0)

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2000)
    return () => window.clearTimeout(timer)
  }, [added, token])

  if (isSoldOut(product)) {
    return (
      <Button variant="outline" disabled className={cn("h-10", className)}>
        Sold out
      </Button>
    )
  }

  return (
    <Button
      className={cn("h-10", className)}
      aria-label={`Add ${product.title} to bag`}
      onClick={() => {
        onAdd(product)
        setAdded(true)
        setToken((current) => current + 1)
      }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={added ? "added" : "add"}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: duration.fast, ease: ease.out }}
          className="inline-flex items-center gap-1.5"
        >
          {added ? (
            <>
              <CheckIcon aria-hidden className="size-4" />
              Added
            </>
          ) : (
            "Add to bag"
          )}
        </motion.span>
      </AnimatePresence>
    </Button>
  )
}

/* ------------------------------------------------------------------------ */
/* Specification table                                                       */
/* ------------------------------------------------------------------------ */

export function SpecCell({ value }: { value: SpecValue }) {
  if (value === null) {
    return (
      <>
        <span aria-hidden className="text-muted-foreground">
          —
        </span>
        <span className="sr-only">Not applicable</span>
      </>
    )
  }
  return <>{value}</>
}

/** The column heading for one product: photo, name, price and rating. */
export function ProductHeading({
  product,
  action,
  wide = false,
}: {
  product: Product
  action?: React.ReactNode
  /** From md up, the photo sits beside the details instead of above them. */
  wide?: boolean
}) {
  const [image] = product.images
  return (
    <div
      className={cn(
        "flex flex-col gap-2 text-left",
        wide && "md:flex-row md:items-start md:gap-5"
      )}
    >
      <div
        className={cn(
          "overflow-hidden rounded-md bg-muted",
          wide && "md:w-40 md:shrink-0"
        )}
      >
        {image ? (
          <StoreImage
            image={image}
            ratio={1}
            sizes="(min-width: 768px) 200px, 160px"
            maxWidth={640}
            alt=""
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <a
          href="#"
          onClick={stayOnPage}
          className="mt-1 rounded-sm text-sm leading-snug font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {product.title}
        </a>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-sm"
        />
        <Rating
          value={product.rating.average}
          count={product.rating.count}
          className="text-xs"
        />
        {action}
      </div>
    </div>
  )
}

type SpecTableProps = {
  products: Product[]
  rows: SpecRow[]
  /** Group rows under their `group` headings. */
  grouped?: boolean
  /** Rendered under each product heading, e.g. an add-to-bag button. */
  action?: (product: Product) => React.ReactNode
  caption: string
  className?: string
}

/*
 * A real table: product names are column headers and spec names are row
 * headers, so a screen reader reads "Battery, H1 Wireless Headphones, 30 h".
 * The first column stays put while the rest scroll sideways on small screens.
 */
export function SpecTable({
  products,
  rows,
  grouped = false,
  action,
  caption,
  className,
}: SpecTableProps) {
  const groups = grouped
    ? [...new Set(rows.map((row) => row.group))]
    : [rows[0]?.group ?? ""]

  return (
    <div
      data-slot="compare-table"
      className={cn("relative overflow-x-auto overscroll-x-contain", className)}
    >
      <table className="w-full border-separate border-spacing-0 text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky left-0 z-10 w-24 min-w-24 bg-background max-md:border-r md:w-44 md:min-w-44"
            >
              <span className="sr-only">Specification</span>
            </th>
            {products.map((product) => (
              <th
                key={product.id}
                scope="col"
                className="w-44 min-w-40 px-2 pb-5 align-top font-normal md:px-3"
              >
                <ProductHeading product={product} action={action?.(product)} />
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((group) => {
          const groupRows = grouped
            ? rows.filter((row) => row.group === group)
            : rows
          if (groupRows.length === 0) return null
          return (
            <tbody key={group}>
              {grouped ? (
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={products.length + 1}
                    className="px-0 pt-6 pb-2 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase"
                  >
                    <span className="sticky left-0">{group}</span>
                  </th>
                </tr>
              ) : null}
              {groupRows.map((row) => (
                <tr key={row.id} className="group/row">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 border-t bg-background py-3 pr-3 text-left align-top font-medium max-md:border-r"
                  >
                    {row.label}
                  </th>
                  {products.map((product) => (
                    <td
                      key={product.id}
                      className="border-t px-2 py-3 align-top text-pretty text-muted-foreground md:px-3"
                    >
                      <SpecCell value={row.values[product.id] ?? null} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          )
        })}
      </table>
    </div>
  )
}
