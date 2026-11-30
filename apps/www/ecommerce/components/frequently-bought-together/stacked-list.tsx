"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import type { Product, ProductOption } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/fujin/ui/native-select"

import { AddButton } from "./add-button"
import { findProduct, itemCount, sumPrices } from "./bundle-math"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.fashion
const main = findProduct(store.products, "marin-linen-shirt")
const items = [
  main,
  findProduct(store.products, "reed-straight-jean"),
  findProduct(store.products, "fen-suede-court-sneaker"),
]

/** The option that needs a choice: size or waist, never the single colour. */
function sizeOption(product: Product): ProductOption | undefined {
  return product.options.find((option) => option.values.length > 1)
}

type Line = { product: Product; size: string }

function ItemRow({
  product,
  isMain,
  size,
  error,
  selectRef,
  onSizeChange,
  onAdd,
  added,
}: {
  product: Product
  isMain: boolean
  size: string
  error: boolean
  selectRef: (node: HTMLSelectElement | null) => void
  onSizeChange: (size: string) => void
  onAdd: () => void
  added: boolean
}) {
  const option = sizeOption(product)
  const image = product.images[0]
  const errorId = React.useId()
  const colour = product.options.find((item) => item.values.length === 1)
    ?.values[0]?.label

  return (
    <li
      data-slot="fbt-row"
      className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 gap-y-3 py-4 sm:grid-cols-[4.5rem_minmax(0,1fr)_auto] sm:items-center"
    >
      <div className="row-span-2 overflow-hidden rounded-md bg-muted sm:row-span-1">
        {image ? (
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes="72px"
            maxWidth={240}
            alt=""
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-sm leading-snug">
          {isMain ? <span className="font-medium">This shirt: </span> : null}
          {product.title}
        </p>
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
          />
          {colour ? (
            <span className="text-xs text-muted-foreground">{colour}</span>
          ) : null}
        </p>
      </div>
      {option ? (
        <div className="col-start-2 flex items-start gap-2 sm:col-start-3">
          <div className="flex w-full min-w-0 flex-col gap-1 sm:w-36">
            <NativeSelect
              aria-label={`${option.name} for ${product.title}`}
              ref={selectRef}
              value={size}
              aria-invalid={error || undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => onSizeChange(event.currentTarget.value)}
              className="w-full"
            >
              <NativeSelectOption value="" disabled>
                {option.name === "Waist" ? "Choose waist" : "Choose size"}
              </NativeSelectOption>
              {option.values.map((value) => (
                <NativeSelectOption
                  key={value.label}
                  value={value.label}
                  disabled={value.available === false}
                >
                  {value.label}
                  {value.available === false ? " (sold out)" : ""}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <p
              id={errorId}
              className={cn(
                "text-xs text-destructive",
                error ? "block" : "hidden"
              )}
            >
              Choose a {option.name.toLowerCase()} first.
            </p>
          </div>
          <Button
            variant="outline"
            className="h-9 shrink-0"
            aria-label={`Add ${product.title} to bag`}
            onClick={onAdd}
          >
            {added ? "Added" : "Add"}
          </Button>
        </div>
      ) : null}
    </li>
  )
}

function StackedList({ onAdd }: { onAdd: (lines: Line[]) => void }) {
  // Sizes start empty on purpose: a guessed size is a return waiting to
  // happen.
  const [sizes, setSizes] = React.useState<Record<string, string>>({})
  const [errors, setErrors] = React.useState<string[]>([])
  const [message, setMessage] = React.useState("")
  const [addedIds, setAddedIds] = React.useState<string[]>([])
  const selects = React.useRef(new Map<string, HTMLSelectElement>())
  const { status, run } = useAddStatus()
  const total = sumPrices(items)
  const headingId = React.useId()

  const missing = (products: Product[]) =>
    products.filter((product) => sizeOption(product) && !sizes[product.id])

  const requireSizes = (products: Product[]) => {
    const unsized = missing(products)
    if (unsized.length === 0) return true
    setErrors(unsized.map((product) => product.id))
    setMessage(
      unsized.length === 1
        ? `Choose a ${sizeOption(unsized[0]!)?.name.toLowerCase()} for the ${unsized[0]!.title}.`
        : `Choose sizes for ${unsized.length} items first.`
    )
    selects.current.get(unsized[0]!.id)?.focus()
    return false
  }

  const lines = (products: Product[]) =>
    products.map((product) => ({ product, size: sizes[product.id] ?? "" }))

  return (
    <section
      data-slot="frequently-bought-together"
      aria-labelledby={headingId}
      className="flex flex-col"
    >
      <h2 id={headingId} className="font-serif text-2xl">
        Wear it with
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Pick a size for each piece, then add them one by one or together.
      </p>
      <ul className="mt-2 divide-y border-y">
        {items.map((product) => (
          <ItemRow
            key={product.id}
            product={product}
            isMain={product === main}
            size={sizes[product.id] ?? ""}
            error={errors.includes(product.id)}
            added={addedIds.includes(product.id)}
            selectRef={(node) => {
              if (node) selects.current.set(product.id, node)
              else selects.current.delete(product.id)
            }}
            onSizeChange={(size) => {
              setSizes((current) => ({ ...current, [product.id]: size }))
              setErrors((current) => current.filter((id) => id !== product.id))
              setMessage("")
            }}
            onAdd={() => {
              if (!requireSizes([product])) return
              setAddedIds((current) => [...current, product.id])
              onAdd(lines([product]))
            }}
          />
        ))}
      </ul>
      <div className="mt-4 flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            All {items.length} pieces
          </p>
          <p className="text-xl font-medium tabular-nums">
            {formatMoney(total)}
          </p>
        </div>
        <AddButton
          status={status}
          className="w-full"
          addedLabel="All three added"
          label={`Add all ${items.length} · ${formatMoney(total)}`}
          onClick={() => {
            if (!requireSizes(items)) return
            const picked = lines(items)
            run(() => {
              setAddedIds(items.map((item) => item.id))
              onAdd(picked)
            })
          }}
        />
        <p role="status" className="min-h-4 text-xs text-destructive">
          {message}
        </p>
      </div>
    </section>
  )
}

export default function Preview() {
  const [count, setCount] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")
  const image = main.images[1] ?? main.images[0]

  return (
    <>
      <ShopHeader
        storeName={store.name}
        links={["New in", "Outerwear", "Knitwear", "Shirts", "Denim"]}
        count={count}
        announcement={announcement}
      />
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 md:px-8 md:py-10">
        <div className="hidden overflow-hidden rounded-lg bg-muted md:block md:self-start">
          {image ? (
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="(min-width: 1024px) 380px, 40vw"
              maxWidth={1000}
            />
          ) : null}
        </div>
        <StackedList
          onAdd={(lines) => {
            const total = count + lines.length
            setCount(total)
            setAnnouncement(
              `Added ${lines
                .map((line) => `${line.product.title}, ${line.size}`)
                .join(
                  "; "
                )} for ${formatMoney(sumPrices(lines.map((line) => line.product)))}. Your bag has ${itemCount(total)}.`
            )
          }}
        />
      </div>
    </>
  )
}
