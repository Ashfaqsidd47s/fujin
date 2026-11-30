"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"

import {
  AddAllButton,
  plural,
  RollingNumber,
  stayOnPage,
  StoreBar,
  useConfirmation,
} from "./parts"
import {
  tradeLines,
  unitPrice,
  type TradeLine,
  type TradeVariant,
} from "./trade-catalogue"

const store = stores.food
const FREE_DELIVERY = 150
const LOW_STOCK = 15

type Quantities = Record<string, number>

function stockLabel(variant: TradeVariant) {
  if (variant.stock <= 0) return "Out of stock"
  if (variant.stock < LOW_STOCK) return `Only ${variant.stock} left`
  return `${variant.stock} in stock`
}

function VariantRow({
  line,
  variant,
  quantity,
  onChange,
}: {
  line: TradeLine
  variant: TradeVariant
  quantity: number
  onChange: (quantity: number) => void
}) {
  const soldOut = variant.stock <= 0
  const unit = unitPrice(variant)
  const name = `${line.product.title}, ${variant.label}`

  return (
    /*
     * On phones each row becomes a two-line card; explicit roles keep the
     * table semantics when the display changes.
     */
    <tr
      role="row"
      data-slot="quick-order-row"
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-t py-3 md:table-row md:py-0",
        quantity > 0 && "bg-muted/40"
      )}
    >
      <th
        role="rowheader"
        scope="row"
        className="text-left font-normal md:py-3 md:pr-4 md:pl-[4.25rem]"
      >
        <span className="block text-sm">{variant.label}</span>
        <span className="sr-only">{line.product.title}</span>
      </th>
      <td
        role="cell"
        className={cn(
          "col-start-1 row-start-2 text-xs md:py-3 md:pr-4 md:text-sm",
          soldOut
            ? "text-muted-foreground"
            : variant.stock < LOW_STOCK
              ? "font-medium text-foreground"
              : "text-muted-foreground"
        )}
      >
        {stockLabel(variant)}
      </td>
      <td
        role="cell"
        className="col-start-1 row-start-3 text-sm tabular-nums md:py-3 md:pr-4 md:text-right"
      >
        {formatMoney(variant.price)}
        {unit ? (
          <span className="ml-2 text-xs text-muted-foreground md:ml-0 md:block">
            {formatMoney(Math.round(unit * 100) / 100)} / 100 g
          </span>
        ) : null}
      </td>
      <td
        role="cell"
        className="col-start-2 row-span-3 row-start-1 md:py-2 md:pr-4"
      >
        {soldOut ? (
          <span className="flex h-10 w-32 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground md:ml-auto md:h-9 md:w-28">
            Unavailable
          </span>
        ) : (
          <NumberField
            value={quantity}
            min={0}
            max={variant.stock}
            onValueChange={(value) => onChange(value ?? 0)}
            className="w-auto"
          >
            <NumberFieldGroup className="h-10 w-32 bg-background md:ml-auto md:h-9 md:w-28">
              <NumberFieldDecrement
                aria-label={`Decrease quantity of ${name}`}
              />
              <NumberFieldInput aria-label={`Quantity of ${name}`} />
              <NumberFieldIncrement
                aria-label={`Increase quantity of ${name}`}
              />
            </NumberFieldGroup>
          </NumberField>
        )}
      </td>
      <td
        role="cell"
        className="hidden text-right text-sm tabular-nums md:table-cell md:py-3"
      >
        {quantity > 0 ? (
          formatMoney(quantity * variant.price)
        ) : (
          <span className="text-muted-foreground">
            <span aria-hidden>—</span>
            <span className="sr-only">None</span>
          </span>
        )}
      </td>
    </tr>
  )
}

function QuickOrderTable() {
  const cart = useDemoCart()
  const [quantities, setQuantities] = React.useState<Quantities>({})
  const [added, confirmAdded] = useConfirmation()
  const [announcement, setAnnouncement] = React.useState("")

  const chosen = tradeLines.flatMap((line) =>
    line.variants.flatMap((variant) => {
      const quantity = quantities[variant.id] ?? 0
      return quantity > 0 ? [{ line, variant, quantity }] : []
    })
  )
  const items = chosen.reduce((total, entry) => total + entry.quantity, 0)
  const subtotal = chosen.reduce(
    (total, entry) => total + entry.quantity * entry.variant.price,
    0
  )
  const toFree = Math.max(0, FREE_DELIVERY - subtotal)

  const setQuantity = (id: string, quantity: number) =>
    setQuantities((current) => ({ ...current, [id]: quantity }))

  const addAll = () => {
    for (const { line, variant, quantity } of chosen) {
      cart.add(line.product, quantity, { Variant: variant.label })
    }
    const total = cart.count + items
    setQuantities({})
    confirmAdded()
    setAnnouncement(
      `${plural(items, "item")} added to your cart. Your cart has ${plural(total, "item")}.`
    )
  }

  return (
    <div className="min-h-svh bg-background">
      <StoreBar
        name={store.name}
        nav={["Coffee", "Tea", "Brew gear", "Pantry", "Trade"]}
        bagCount={cart.count}
      />
      <main className="mx-auto max-w-5xl px-4 pt-6 md:px-8 md:pt-8">
        <p className="text-xs text-muted-foreground">
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Trade
          </a>
          <span aria-hidden className="px-1.5">
            /
          </span>
          Quick order
        </p>
        <h1 className="mt-2 font-serif text-3xl md:text-4xl">Quick order</h1>
        <p className="mt-2 max-w-xl text-sm text-pretty text-muted-foreground">
          Every size and grind on one page, with live stock. Set quantities,
          then add the lot in one go. Roasted on Tuesdays, dispatched on
          Wednesdays.
        </p>
        <PreviewHint className="mx-0 mt-4 text-left">
          Change a few quantities with the steppers or by typing: the total bar
          keeps count, and Add all to cart empties the list into the bag.
        </PreviewHint>

        <section
          data-slot="quick-order-list"
          aria-labelledby="quick-order-title"
          className="mt-8"
        >
          <h2 id="quick-order-title" className="sr-only">
            Products and variants
          </h2>
          <table role="table" className="block w-full text-sm md:table">
            <thead
              role="rowgroup"
              className="sr-only md:not-sr-only md:table-header-group"
            >
              <tr role="row" className="text-xs text-muted-foreground">
                <th
                  role="columnheader"
                  scope="col"
                  className="pb-2 text-left font-normal md:pl-[4.25rem]"
                >
                  Variant
                </th>
                <th
                  role="columnheader"
                  scope="col"
                  className="pb-2 text-left font-normal"
                >
                  Stock
                </th>
                <th
                  role="columnheader"
                  scope="col"
                  className="pr-4 pb-2 text-right font-normal"
                >
                  Price
                </th>
                <th
                  role="columnheader"
                  scope="col"
                  className="pr-4 pb-2 text-right font-normal"
                >
                  Quantity
                </th>
                <th
                  role="columnheader"
                  scope="col"
                  className="pb-2 text-right font-normal"
                >
                  Total
                </th>
              </tr>
            </thead>
            {tradeLines.map((line) => {
              const [image] = line.product.images
              return (
                <tbody
                  key={line.product.id}
                  role="rowgroup"
                  className="block border-b md:table-row-group"
                >
                  <tr role="row" className="block md:table-row">
                    <th
                      role="columnheader"
                      scope="colgroup"
                      colSpan={5}
                      className="block pt-6 pb-3 text-left font-normal md:table-cell"
                    >
                      <span className="flex items-center gap-3">
                        <span className="size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                          {image ? (
                            <StoreImage
                              image={image}
                              ratio={1}
                              sizes="56px"
                              maxWidth={320}
                              alt=""
                            />
                          ) : null}
                        </span>
                        <span className="min-w-0">
                          <a
                            href="#"
                            onClick={stayOnPage}
                            className="rounded-sm font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {line.product.title}
                          </a>
                          <span className="block truncate text-xs text-muted-foreground">
                            {line.product.blurb}
                          </span>
                        </span>
                      </span>
                    </th>
                  </tr>
                  {line.variants.map((variant) => (
                    <VariantRow
                      key={variant.id}
                      line={line}
                      variant={variant}
                      quantity={quantities[variant.id] ?? 0}
                      onChange={(quantity) => setQuantity(variant.id, quantity)}
                    />
                  ))}
                </tbody>
              )
            })}
          </table>
        </section>

        {/*
         * Sticky to the bottom of the window while the list scrolls under it,
         * so the running total and the button are always in reach.
         */}
        <div
          data-slot="quick-order-summary"
          className="sticky bottom-0 z-20 -mx-4 mt-8 border-t bg-background px-4 py-3 md:mx-0 md:rounded-t-lg md:border-x md:px-5 md:py-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="min-w-0">
              <p className="flex items-baseline gap-2 text-sm">
                <span className="text-muted-foreground">
                  <RollingNumber value={plural(items, "item")} />
                  {chosen.length > 0 ? (
                    <span>, {plural(chosen.length, "line")}</span>
                  ) : null}
                </span>
                <span className="text-lg font-medium">
                  <RollingNumber value={formatMoney(subtotal)} />
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                {items === 0
                  ? `Free delivery on trade orders over ${formatMoney(FREE_DELIVERY)}.`
                  : toFree > 0
                    ? `${formatMoney(toFree)} more for free delivery.`
                    : "Free delivery included."}
              </p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              {items > 0 ? (
                <Button
                  variant="ghost"
                  className="h-11"
                  onClick={() => setQuantities({})}
                >
                  Clear
                </Button>
              ) : null}
              <AddAllButton
                ready={items > 0}
                added={added}
                idleLabel="Add all to cart"
                addedLabel="Added to cart"
                onAdd={addAll}
                className="flex-1 sm:flex-none"
              />
            </div>
          </div>
        </div>
      </main>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}

export default function Preview() {
  return <QuickOrderTable />
}
