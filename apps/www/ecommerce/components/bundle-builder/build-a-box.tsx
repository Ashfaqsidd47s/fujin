"use client"

import * as React from "react"
import { MinusIcon, PlusIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { AddButton } from "./add-button"
import {
  findProduct,
  itemCount,
  quoteBundle,
  sumPrices,
  type BundleQuote,
} from "./bundle-pricing"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.food
const products = [
  "huila-pink-bourbon",
  "hearth-espresso-blend",
  "uji-ceremonial-matcha",
  "smoked-juniper-black-tea",
  "dark-milk-55-bar",
  "toasted-buckwheat-granola",
  "early-harvest-olive-oil",
  "speckled-stoneware-mug",
].map((handle) => findProduct(store.products, handle))
const boxes = [
  { size: 3, percent: 15 },
  { size: 6, percent: 20 },
]

type Lines = Record<string, number>

const stepClassName =
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-colors duration-150 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent"

function BoxSize({
  size,
  onSizeChange,
}: {
  size: number
  onSizeChange: (size: number) => void
}) {
  return (
    <fieldset data-slot="bundle-box-size" className="flex flex-col">
      <legend className="mb-2.5 text-sm font-medium">Choose your box</legend>
      <div className="grid grid-cols-2 gap-2.5">
        {boxes.map((box) => {
          const checked = box.size === size
          return (
            <label
              key={box.size}
              data-checked={checked || undefined}
              className={cn(
                "flex cursor-pointer flex-col gap-0.5 rounded-lg border px-4 py-3 transition-colors duration-150 has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background",
                checked
                  ? "border-foreground bg-muted/50"
                  : "border-input hover:border-muted-foreground"
              )}
            >
              <input
                type="radio"
                name="bundle-box-size"
                value={box.size}
                checked={checked}
                onChange={() => onSizeChange(box.size)}
                className="sr-only"
              />
              <span className="font-medium">Box of {box.size}</span>
              <span
                className={cn(
                  "text-sm",
                  checked ? "text-foreground" : "text-muted-foreground"
                )}
              >
                Save {box.percent}% on the box
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function Stepper({
  product,
  quantity,
  canAdd,
  onChange,
}: {
  product: Product
  quantity: number
  canAdd: boolean
  onChange: (quantity: number) => void
}) {
  const soldOut = product.inventory === 0
  const atStock = quantity >= product.inventory
  const blocked = !canAdd || atStock

  if (soldOut) {
    return (
      <p className="flex h-10 items-center justify-center rounded-full border border-dashed text-sm text-muted-foreground">
        Sold out
      </p>
    )
  }

  return (
    <div
      role="group"
      aria-label={`${product.title} in your box`}
      data-slot="bundle-stepper"
      className={cn(
        "flex h-10 items-center justify-between rounded-full border px-0.5 transition-colors duration-150",
        quantity > 0 ? "border-foreground" : "border-input"
      )}
    >
      <button
        type="button"
        aria-label={`One fewer ${product.title}`}
        aria-disabled={quantity === 0 || undefined}
        onClick={() => {
          if (quantity > 0) onChange(quantity - 1)
        }}
        className={stepClassName}
      >
        <MinusIcon aria-hidden className="size-4" />
      </button>
      <span className="text-sm font-medium tabular-nums" aria-live="polite">
        {quantity}
        <span className="sr-only"> in box</span>
      </span>
      <button
        type="button"
        aria-label={`One more ${product.title}`}
        // aria-disabled rather than disabled, so focus stays put when the
        // box fills; the reason is printed in the summary.
        aria-disabled={blocked || undefined}
        onClick={() => {
          if (!blocked) onChange(quantity + 1)
        }}
        className={stepClassName}
      >
        <PlusIcon aria-hidden className="size-4" />
      </button>
    </div>
  )
}

function FillMeter({ count, size }: { count: number; size: number }) {
  return (
    <div data-slot="bundle-meter" className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">Your box</span>
        <span className="text-muted-foreground tabular-nums">
          {count} of {size}
        </span>
      </div>
      <div
        role="meter"
        aria-label="Box filled"
        aria-valuemin={0}
        aria-valuemax={size}
        aria-valuenow={Math.min(count, size)}
        aria-valuetext={`${count} of ${size} items`}
        className="flex gap-1"
      >
        {Array.from({ length: size }, (_, index) => (
          <span
            key={index}
            className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted"
          >
            <span
              className={cn(
                "ease-out-quint absolute inset-0 origin-left rounded-full transition-transform duration-250 motion-reduce:transition-none",
                count > size ? "bg-destructive" : "bg-primary",
                index < count ? "scale-x-100" : "scale-x-0"
              )}
            />
          </span>
        ))}
      </div>
    </div>
  )
}

function boxMessage(count: number, size: number, percent: number) {
  if (count === 0) return `Choose ${size} items in any mix. Doubles are fine.`
  if (count < size) {
    return `Add ${size - count} more to fill your box and save ${percent}%.`
  }
  if (count > size) {
    return `This box holds ${size}. Take out ${count - size} or choose the box of 6.`
  }
  return `Your box is full: ${percent}% off is applied.`
}

function Summary({
  size,
  percent,
  lines,
  quote,
  onAdd,
}: {
  size: number
  percent: number
  lines: { product: Product; quantity: number }[]
  quote: BundleQuote
  onAdd: () => void
}) {
  const { status, run } = useAddStatus()
  const count = lines.reduce((total, line) => total + line.quantity, 0)
  const ready = count === size

  return (
    <aside
      data-slot="bundle-tray"
      aria-label="Your box"
      className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-3 border-t bg-background px-4 pt-3 pb-4 shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.18)] lg:sticky lg:top-6 lg:bottom-auto lg:self-start lg:rounded-lg lg:border lg:p-5 lg:shadow-none"
    >
      <FillMeter count={count} size={size} />
      <p
        data-slot="bundle-message"
        aria-live="polite"
        className={cn(
          "min-h-10 text-sm text-pretty lg:min-h-0",
          count > size && "text-destructive"
        )}
      >
        {boxMessage(count, size, percent)}
      </p>
      {lines.length > 0 ? (
        <ul className="hidden flex-col gap-1 border-t pt-3 text-sm lg:flex">
          {lines.map((line) => (
            <li
              key={line.product.id}
              className="flex justify-between gap-3 tabular-nums"
            >
              <span className="min-w-0 truncate">
                {line.quantity} × {line.product.title}
              </span>
              <span>{formatMoney(line.product.price * line.quantity)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <dl className="hidden flex-col gap-1.5 border-t pt-3 text-sm tabular-nums lg:flex">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Items</dt>
          <dd>{formatMoney(quote.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">
            Box saving ({percent}%{ready ? "" : ", once full"})
          </dt>
          <dd className={cn(ready && quote.discount > 0 && "text-destructive")}>
            {ready ? `−${formatMoney(quote.discount)}` : "—"}
          </dd>
        </div>
      </dl>
      <div className="flex items-center gap-3 lg:flex-col lg:items-stretch">
        <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between">
          <span className="text-xs text-muted-foreground lg:text-sm">
            Total
          </span>
          <span
            data-slot="bundle-total"
            className="text-lg font-medium tabular-nums lg:text-xl"
          >
            {formatMoney(quote.total)}
          </span>
        </div>
        <AddButton
          status={status}
          className="flex-1"
          addedLabel="Box added"
          aria-disabled={!ready || undefined}
          label={
            ready
              ? `Add box · ${formatMoney(quote.total)}`
              : count < size
                ? `Choose ${size - count} more`
                : `Take out ${count - size}`
          }
          onClick={() => {
            if (!ready) return
            run(onAdd)
          }}
        />
      </div>
    </aside>
  )
}

function BuildABox({
  onAdd,
}: {
  onAdd: (size: number, count: number, quote: BundleQuote) => void
}) {
  const [size, setSize] = React.useState(boxes[0]!.size)
  const [quantities, setQuantities] = React.useState<Lines>({})
  const box = boxes.find((item) => item.size === size) ?? boxes[0]!
  const lines = products.flatMap((product) => {
    const quantity = quantities[product.id] ?? 0
    return quantity > 0 ? [{ product, quantity }] : []
  })
  const count = lines.reduce((total, line) => total + line.quantity, 0)
  // The saving only applies to a full box; until then the total is the
  // plain sum, so the figure never promises a discount the cart won't give.
  const quote = quoteBundle(sumPrices(lines), count === size ? box.percent : 0)

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-6 pb-48 md:px-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-10 lg:pt-10 lg:pb-10">
      <section
        data-slot="bundle-builder"
        aria-labelledby="box-heading"
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-2">
          <h1 id="box-heading" className="font-serif text-3xl">
            Build a pantry box
          </h1>
          <p className="max-w-prose text-sm text-pretty text-muted-foreground">
            Fill a box with any mix from the shelf. A box of three saves 15%, a
            box of six saves 20%, taken off everything in it.
          </p>
        </div>
        <BoxSize size={size} onSizeChange={setSize} />
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => {
            const quantity = quantities[product.id] ?? 0
            const image = product.images[0]
            const option = product.options.find((item) => item.name === "Size")
              ?.values[0]?.label
            return (
              <li
                key={product.id}
                data-slot="bundle-card"
                data-in-bundle={quantity > 0 || undefined}
                className="flex flex-col gap-2.5"
              >
                <div className="overflow-hidden rounded-lg bg-muted">
                  {image ? (
                    <StoreImage
                      image={image}
                      ratio={1}
                      sizes="(min-width: 1024px) 180px, 45vw"
                      maxWidth={500}
                      alt=""
                      className={cn(product.inventory === 0 && "opacity-50")}
                    />
                  ) : null}
                </div>
                <div className="flex min-h-11 flex-col gap-0.5 text-sm">
                  <p className="leading-snug">{product.title}</p>
                  <p className="flex items-baseline gap-1.5 text-muted-foreground">
                    <Price price={product.price} />
                    {option ? (
                      <span className="text-xs">· {option}</span>
                    ) : null}
                  </p>
                </div>
                <Stepper
                  product={product}
                  quantity={quantity}
                  canAdd={count < size}
                  onChange={(next) =>
                    setQuantities((current) => ({
                      ...current,
                      [product.id]: next,
                    }))
                  }
                />
              </li>
            )
          })}
        </ul>
      </section>
      <Summary
        size={size}
        percent={box.percent}
        lines={lines}
        quote={quote}
        onAdd={() => {
          onAdd(size, count, quote)
          setQuantities({})
        }}
      />
    </div>
  )
}

export default function Preview() {
  const [count, setCount] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")

  return (
    <>
      <ShopHeader
        storeName={store.name}
        links={["Coffee", "Tea & Matcha", "Pantry", "Gift boxes"]}
        count={count}
        announcement={announcement}
      />
      <PreviewHint className="mt-4 lg:hidden">
        Use + on any item; the box summary stays at the bottom.
      </PreviewHint>
      <BuildABox
        onAdd={(size, items, quote) => {
          const total = count + 1
          setCount(total)
          setAnnouncement(
            `Added a box of ${size} with ${itemCount(items)} for ${formatMoney(quote.total)}, saving ${formatMoney(quote.discount)}. Your bag has ${itemCount(total)}.`
          )
        }}
      />
    </>
  )
}
