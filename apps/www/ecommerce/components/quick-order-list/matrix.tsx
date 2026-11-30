"use client"

import * as React from "react"
import { InfoIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

import { lineSheet, MINIMUM_PER_STYLE, type Style } from "./line-sheet"
import {
  AddAllButton,
  plural,
  RollingNumber,
  stayOnPage,
  StoreBar,
  useConfirmation,
} from "./parts"

const store = stores.fashion

/** "styleId|colour|size" -> quantity */
type Quantities = Record<string, number>

function cellKey(style: Style, colour: string, size: string) {
  return `${style.product.id}|${colour}|${size}`
}

function stylePieces(style: Style, quantities: Quantities) {
  let pieces = 0
  for (const colour of style.colours) {
    for (const size of style.sizes) {
      pieces += quantities[cellKey(style, colour.label, size)] ?? 0
    }
  }
  return pieces
}

/*
 * One quantity cell. A plain numeric text field, so typing "12" is two
 * keystrokes; the arrow keys step by one, like a number input. Anything over
 * the available stock is capped and the cap is explained.
 */
function QuantityCell({
  label,
  stock,
  value,
  onChange,
  onCapped,
}: {
  label: string
  stock: number
  value: number
  onChange: (value: number) => void
  onCapped: () => void
}) {
  const set = (next: number) => {
    const clamped = Math.max(0, Math.min(stock, next))
    if (next > stock) onCapped()
    onChange(clamped)
  }

  if (stock <= 0) {
    return (
      <span className="flex h-10 w-12 items-center justify-center rounded-md bg-muted/60 text-muted-foreground md:w-14">
        <span aria-hidden>—</span>
        <span className="sr-only">{label}: unavailable</span>
      </span>
    )
  }

  return (
    <span className="flex flex-col items-center gap-1">
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={label}
        placeholder="0"
        value={value === 0 ? "" : String(value)}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "")
          set(digits === "" ? 0 : Number(digits))
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp") {
            event.preventDefault()
            set(value + 1)
          } else if (event.key === "ArrowDown") {
            event.preventDefault()
            set(value - 1)
          }
        }}
        className={cn(
          "h-10 w-12 rounded-md border border-input bg-background text-center text-base tabular-nums shadow-xs transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring md:w-14 md:text-sm dark:bg-input/30",
          value > 0 && "border-foreground/40 font-medium"
        )}
      />
      <span className="text-[0.6875rem] text-muted-foreground tabular-nums">
        <span className="sr-only">{label}: </span>
        {stock} avail.
      </span>
    </span>
  )
}

function StyleMatrix({
  style,
  quantities,
  onChange,
  onCapped,
}: {
  style: Style
  quantities: Quantities
  onChange: (key: string, value: number) => void
  onCapped: (message: string) => void
}) {
  const [image] = style.product.images
  const pieces = stylePieces(style, quantities)
  const short = pieces > 0 && pieces < MINIMUM_PER_STYLE
  const noteId = React.useId()

  return (
    <article
      data-slot="quick-order-style"
      aria-labelledby={`${noteId}-title`}
      className="grid gap-4 border-t py-6 md:grid-cols-[8.5rem_minmax(0,1fr)] md:gap-8"
    >
      <div className="flex gap-4 md:flex-col md:gap-3">
        <div className="w-24 shrink-0 overflow-hidden rounded-md bg-muted md:w-full">
          {image ? (
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="(min-width: 768px) 136px, 96px"
              maxWidth={480}
              alt=""
            />
          ) : null}
        </div>
        <div className="min-w-0 md:hidden">
          <StyleHeading style={style} id={`${noteId}-title`} />
        </div>
      </div>

      <div className="min-w-0">
        <div className="hidden md:block">
          <StyleHeading style={style} id={`${noteId}-title-md`} />
        </div>
        <div className="relative -mx-4 mt-3 overflow-x-auto px-4 md:mx-0 md:px-0">
          <table className="border-separate border-spacing-x-1.5 border-spacing-y-1 text-sm md:border-spacing-x-2">
            <caption className="sr-only">
              {style.product.title}: quantity by colour and size
            </caption>
            <thead>
              <tr>
                <th scope="col" className="min-w-20 text-left md:min-w-24">
                  <span className="sr-only">Colour</span>
                </th>
                {style.sizes.map((size) => (
                  <th
                    key={size}
                    scope="col"
                    className="w-12 pb-1 text-center text-xs font-medium text-muted-foreground md:w-14"
                  >
                    {size}
                  </th>
                ))}
                <th
                  scope="col"
                  className="pb-1 pl-2 text-right text-xs font-medium text-muted-foreground"
                >
                  Pieces
                </th>
                <th scope="col">
                  <span className="sr-only">Quick fill</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {style.colours.map((colour) => {
                const stock = style.stock[colour.label] ?? []
                const rowTotal = style.sizes.reduce(
                  (total, size) =>
                    total +
                    (quantities[cellKey(style, colour.label, size)] ?? 0),
                  0
                )
                return (
                  <tr key={colour.label}>
                    <th
                      scope="row"
                      className="pr-2 text-left align-top font-normal"
                    >
                      <span className="flex h-10 items-center gap-2 whitespace-nowrap">
                        <span
                          aria-hidden
                          className="size-3.5 shrink-0 rounded-full border border-foreground/15"
                          style={{ backgroundColor: colour.color }}
                        />
                        {colour.label}
                      </span>
                    </th>
                    {style.sizes.map((size, index) => {
                      const key = cellKey(style, colour.label, size)
                      const available = stock[index] ?? 0
                      return (
                        <td key={size} className="align-top">
                          <QuantityCell
                            label={`${colour.label}, size ${size}`}
                            stock={available}
                            value={quantities[key] ?? 0}
                            onChange={(value) => onChange(key, value)}
                            onCapped={() =>
                              onCapped(
                                `Only ${available} available in ${colour.label}, size ${size}.`
                              )
                            }
                          />
                        </td>
                      )
                    })}
                    <td className="h-10 pl-2 text-right align-top tabular-nums">
                      <span className="flex h-10 items-center justify-end">
                        {rowTotal}
                      </span>
                    </td>
                    <td className="align-top">
                      {/* One of every available size: how buyers usually start. */}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-1 whitespace-nowrap text-muted-foreground"
                        aria-label={`Add one of each size in ${colour.label}`}
                        onClick={() => {
                          style.sizes.forEach((size, index) => {
                            const key = cellKey(style, colour.label, size)
                            const available = stock[index] ?? 0
                            const current = quantities[key] ?? 0
                            if (available > current) onChange(key, current + 1)
                          })
                        }}
                      >
                        +1 each
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p
          className={cn(
            "mt-3 flex items-center gap-1.5 text-xs",
            short ? "font-medium text-foreground" : "text-muted-foreground"
          )}
        >
          {short ? <InfoIcon aria-hidden className="size-3.5" /> : null}
          {pieces === 0
            ? `Minimum ${MINIMUM_PER_STYLE} pieces per style, in any mix of colours and sizes.`
            : short
              ? `${plural(pieces, "piece")} so far. Add ${MINIMUM_PER_STYLE - pieces} more to reach the ${MINIMUM_PER_STYLE}-piece minimum.`
              : `${plural(pieces, "piece")}, ${formatMoney(pieces * style.wholesale)} at wholesale.`}
        </p>
      </div>
    </article>
  )
}

function StyleHeading({ style, id }: { style: Style; id: string }) {
  return (
    <div>
      <h3 id={id} className="font-medium">
        <a
          href="#"
          onClick={stayOnPage}
          className="rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {style.product.title}
        </a>
      </h3>
      <p className="mt-0.5 text-sm tabular-nums">
        {formatMoney(style.wholesale)}{" "}
        <span className="text-muted-foreground">
          wholesale · RRP {formatMoney(style.rrp)}
        </span>
      </p>
    </div>
  )
}

function WholesaleMatrix() {
  const cart = useDemoCart()
  const [quantities, setQuantities] = React.useState<Quantities>({})
  const [added, confirmAdded] = useConfirmation()
  const [announcement, setAnnouncement] = React.useState("")

  const perStyle = lineSheet.map((style) => ({
    style,
    pieces: stylePieces(style, quantities),
  }))
  const ordered = perStyle.filter((entry) => entry.pieces > 0)
  const pieces = ordered.reduce((total, entry) => total + entry.pieces, 0)
  const value = ordered.reduce(
    (total, entry) => total + entry.pieces * entry.style.wholesale,
    0
  )
  const short = ordered.filter((entry) => entry.pieces < MINIMUM_PER_STYLE)
  const ready = pieces > 0 && short.length === 0

  const change = (key: string, next: number) =>
    setQuantities((current) => ({ ...current, [key]: next }))

  const addToOrder = () => {
    for (const { style } of ordered) {
      for (const colour of style.colours) {
        for (const size of style.sizes) {
          const quantity = quantities[cellKey(style, colour.label, size)] ?? 0
          if (quantity > 0) {
            cart.add(style.product, quantity, {
              Colour: colour.label,
              Size: size,
            })
          }
        }
      }
    }
    setQuantities({})
    confirmAdded()
    setAnnouncement(
      `${plural(pieces, "piece")} across ${plural(ordered.length, "style")} added to your order.`
    )
  }

  const blocker =
    short.length > 0
      ? `${short[0]!.style.product.title} needs ${MINIMUM_PER_STYLE - short[0]!.pieces} more ${MINIMUM_PER_STYLE - short[0]!.pieces === 1 ? "piece" : "pieces"} to reach the minimum.`
      : pieces === 0
        ? "Enter quantities to start an order."
        : null

  return (
    <div className="min-h-svh bg-background">
      <StoreBar
        name={`${store.name} Wholesale`}
        nav={["Line sheet", "Reorder", "Invoices", "Account"]}
        bagCount={cart.count}
        label="Order"
      />
      <main className="mx-auto max-w-5xl px-4 pt-6 md:px-8 md:pt-8">
        <p className="text-xs text-muted-foreground">
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Wholesale
          </a>
          <span aria-hidden className="px-1.5">
            /
          </span>
          Autumn line sheet
        </p>
        <h1 className="mt-2 font-serif text-3xl md:text-4xl">
          Autumn line sheet
        </h1>
        <p className="mt-2 max-w-xl text-sm text-pretty text-muted-foreground">
          Type quantities straight into the grid; available stock is under each
          size. Orders ship within five working days.
        </p>
        <PreviewHint className="mx-0 mt-4 text-left">
          Type into a few cells, or use +1 each for a size run. Arrow keys step
          a cell up and down.
        </PreviewHint>

        <section
          data-slot="quick-order-list"
          aria-label="Styles"
          className="mt-6"
        >
          {lineSheet.map((style) => (
            <StyleMatrix
              key={style.product.id}
              style={style}
              quantities={quantities}
              onChange={change}
              onCapped={setAnnouncement}
            />
          ))}
        </section>

        <div
          data-slot="quick-order-summary"
          className="sticky bottom-0 z-20 -mx-4 border-t bg-background px-4 py-3 md:mx-0 md:rounded-t-lg md:border-x md:px-5 md:py-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                <span className="text-muted-foreground">
                  <RollingNumber value={plural(pieces, "piece")} />
                  {ordered.length > 0 ? (
                    <span>, {plural(ordered.length, "style")}</span>
                  ) : null}
                </span>
                <span className="text-lg font-medium">
                  <RollingNumber value={formatMoney(value)} />
                </span>
              </p>
              <p id="matrix-blocker" className="text-xs text-muted-foreground">
                {blocker ?? "Wholesale total before tax and delivery."}
              </p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              {pieces > 0 ? (
                <Button
                  variant="ghost"
                  className="h-11"
                  onClick={() => setQuantities({})}
                >
                  Clear
                </Button>
              ) : null}
              <AddAllButton
                ready={ready}
                added={added}
                idleLabel="Add to order"
                addedLabel="Added to order"
                onAdd={addToOrder}
                describedBy="matrix-blocker"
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
  return <WholesaleMatrix />
}
