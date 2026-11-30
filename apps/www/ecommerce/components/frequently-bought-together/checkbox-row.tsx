"use client"

import * as React from "react"
import { PlusIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/registry/fujin/ui/checkbox"

import { AddButton } from "./add-button"
import { findProduct, itemCount, sumMarkdowns, sumPrices } from "./bundle-math"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.tech
const main = findProduct(store.products, "k65-mechanical-keyboard")
const companions = [
  findProduct(store.products, "merino-felt-desk-mat"),
  findProduct(store.products, "arm-desk-lamp"),
]
const items = [main, ...companions]

function optionSummary(product: Product) {
  return Object.values(defaultOptions(product)).join(" · ")
}

function ItemTile({
  product,
  isMain,
  checked,
  onCheckedChange,
}: {
  product: Product
  isMain: boolean
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const image = product.images[0]

  return (
    <label
      data-slot="fbt-item"
      data-checked={checked || undefined}
      className="group flex min-w-0 flex-1 cursor-pointer flex-col gap-2.5"
    >
      <div className="relative overflow-hidden rounded-lg bg-muted">
        {image ? (
          <StoreImage
            image={image}
            ratio={1}
            sizes="(min-width: 1024px) 200px, 28vw"
            maxWidth={600}
            alt=""
            className={cn(
              "transition-opacity duration-150",
              checked ? "opacity-100" : "opacity-45"
            )}
          />
        ) : null}
        <span className="absolute top-2 left-2 flex size-7 items-center justify-center rounded-md bg-background/90 shadow-xs">
          <Checkbox
            checked={checked}
            onCheckedChange={(next) => onCheckedChange(next === true)}
            className="size-4.5"
          />
        </span>
      </div>
      <span className="flex flex-col gap-0.5 text-sm">
        <span className="line-clamp-2 leading-snug">
          {isMain ? <span className="font-medium">This item: </span> : null}
          {product.title}
        </span>
        <span className="hidden truncate text-xs text-muted-foreground sm:block">
          {optionSummary(product)}
        </span>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-sm"
        />
      </span>
    </label>
  )
}

function CheckboxRow({ onAdd }: { onAdd: (products: Product[]) => void }) {
  // Only the product on the page starts ticked. Companions are suggestions,
  // so the shopper adds them deliberately rather than unticking them.
  const [chosen, setChosen] = React.useState<string[]>([main.id])
  const { status, run } = useAddStatus()
  const [hint, setHint] = React.useState(false)
  const selected = items.filter((item) => chosen.includes(item.id))
  const total = sumPrices(selected)
  const markdown = sumMarkdowns(selected)
  const headingId = React.useId()

  const toggle = (product: Product, checked: boolean) => {
    setHint(false)
    setChosen((current) =>
      checked
        ? [...current, product.id]
        : current.filter((id) => id !== product.id)
    )
  }

  return (
    <section
      data-slot="frequently-bought-together"
      aria-labelledby={headingId}
      className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 md:px-8 md:py-10"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="font-serif text-2xl">
          Often bought together
        </h2>
        <p className="text-sm text-muted-foreground">
          Tick what you would like. The total updates as you go.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start lg:gap-10">
        <ul className="flex items-start gap-6 sm:gap-10">
          {items.map((item, index) => (
            <li key={item.id} className="relative flex min-w-0 flex-1">
              {index > 0 ? (
                // A square the size of the photo, so the plus sits at the
                // photo's middle height, pulled left into the centre of the gap.
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 flex aspect-square items-center"
                >
                  <PlusIcon className="-ml-5 size-4 text-muted-foreground sm:-ml-7.5 sm:size-5" />
                </span>
              ) : null}
              <ItemTile
                product={item}
                isMain={item === main}
                checked={chosen.includes(item.id)}
                onCheckedChange={(checked) => toggle(item, checked)}
              />
            </li>
          ))}
        </ul>

        <div
          data-slot="fbt-summary"
          className="flex flex-col gap-3 rounded-lg border p-4"
        >
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Total for {itemCount(selected.length)}
            </p>
            <p
              aria-live="polite"
              aria-atomic
              className="grid text-xl font-medium tabular-nums"
            >
              <AnimatePresence initial={false}>
                <motion.span
                  key={total}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    transition: { duration: duration.fast, ease: ease.in },
                  }}
                  transition={{ duration: duration.fast, ease: ease.out }}
                  className="col-start-1 row-start-1 text-right"
                >
                  <span className="sr-only">
                    Total for {itemCount(selected.length)}:{" "}
                  </span>
                  {formatMoney(total)}
                </motion.span>
              </AnimatePresence>
            </p>
          </div>
          <p className="min-h-4 text-xs text-muted-foreground tabular-nums">
            {markdown > 0
              ? `Includes ${formatMoney(markdown)} already off the ${selected
                  .filter((item) => (item.compareAtPrice ?? 0) > item.price)
                  .map((item) => item.title)
                  .join(" and ")}.`
              : "Prices as listed; nothing extra is added for buying together."}
          </p>
          <AddButton
            status={status}
            className="w-full"
            aria-disabled={selected.length === 0 || undefined}
            label={
              selected.length === 0
                ? "Choose an item"
                : selected.length === 1
                  ? "Add to bag"
                  : `Add ${selected.length} to bag`
            }
            onClick={() => {
              if (selected.length === 0) {
                setHint(true)
                return
              }
              const picked = selected
              run(() => onAdd(picked))
            }}
          />
          <p role="status" className="min-h-4 text-xs text-destructive">
            {hint ? "Tick at least one item to add it." : ""}
          </p>
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  const [count, setCount] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")

  return (
    <>
      <ShopHeader
        storeName={store.name}
        brandClassName="text-xl font-semibold tracking-tight"
        links={["Headphones", "Speakers", "Keyboards", "Desk"]}
        count={count}
        announcement={announcement}
      />
      <CheckboxRow
        onAdd={(products) => {
          const total = count + products.length
          setCount(total)
          setAnnouncement(
            `Added ${products.map((item) => item.title).join(", ")} for ${formatMoney(sumPrices(products))}. Your bag has ${itemCount(total)}.`
          )
        }}
      />
    </>
  )
}
