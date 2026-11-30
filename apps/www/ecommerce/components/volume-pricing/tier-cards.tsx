"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { formatMoney } from "@/ecommerce/lib/format"
import { Price } from "@/ecommerce/ui/price"
import { cn } from "@/lib/utils"

import { AddButton } from "./add-button"
import { OptionRadios } from "./option-radios"
import { findProduct, percentTiers, quote, type Quote } from "./pricing"
import { ProductStage } from "./product-stage"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.food
const product = findProduct(store.products, "huila-pink-bourbon")
const tiers = percentTiers(product.price, [
  { min: 1, percent: 0 },
  { min: 2, percent: 10 },
  { min: 3, percent: 15 },
])
const packs = [1, 2, 3].map((bags) => quote(product, tiers, bags))
const POPULAR = 2
// A 250 g bag at a 15 g dose: sixteen full cups, with a little to spare.
const CUPS_PER_BAG = 16

const bagsLabel = (bags: number) => (bags === 1 ? "1 bag" : `${bags} bags`)

function PackCard({
  pack,
  checked,
  onSelect,
}: {
  pack: Quote
  checked: boolean
  onSelect: () => void
}) {
  // Worked in cents so $20.40 / 16 rounds to $1.28, not a float's $1.27.
  const perCup = Math.round(Math.round(pack.each * 100) / CUPS_PER_BAG) / 100

  return (
    <label
      data-slot="volume-pricing-pack"
      data-checked={checked || undefined}
      className={cn(
        "relative flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3.5 transition-colors duration-150 has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background",
        checked
          ? "border-foreground bg-muted/50"
          : "border-input hover:border-muted-foreground"
      )}
    >
      <input
        type="radio"
        name="volume-pricing-pack"
        value={pack.quantity}
        checked={checked}
        onChange={onSelect}
        className="sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-150",
          checked ? "border-foreground" : "border-muted-foreground"
        )}
      >
        <span
          className={cn(
            "ease-out-quint size-2.5 rounded-full bg-foreground transition-transform duration-150 motion-reduce:transition-none",
            checked ? "scale-100" : "scale-0"
          )}
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-medium">{bagsLabel(pack.quantity)}</span>
          {pack.quantity === POPULAR ? (
            <span className="rounded-full bg-foreground px-2 py-0.5 text-[11px] font-medium text-background">
              Most popular
            </span>
          ) : null}
        </span>
        <span className="text-sm text-muted-foreground tabular-nums">
          {formatMoney(pack.each)} a bag{" "}
          <span className="whitespace-nowrap">
            · about {formatMoney(perCup)} a cup
          </span>
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-0.5 text-right">
        <Price
          price={pack.total}
          compareAtPrice={pack.saving > 0 ? pack.full : undefined}
          className="justify-end font-medium"
        />
        <span
          className={cn(
            "text-xs font-medium tabular-nums",
            pack.saving > 0 ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {pack.saving > 0
            ? `Save ${formatMoney(pack.saving)} (${pack.percent}%)`
            : "Full price"}
        </span>
      </span>
    </label>
  )
}

function TierCards({
  onAdd,
}: {
  onAdd: (pack: Quote, options: Record<string, string>) => void
}) {
  const [bags, setBags] = React.useState(1)
  const [options, setOptions] = React.useState(() => defaultOptions(product))
  const { status, run } = useAddStatus()
  const pack = packs.find((item) => item.quantity === bags) ?? packs[0]!
  const grind = product.options.find((option) => option.name === "Grind")

  return (
    <div data-slot="volume-pricing" className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 flex w-full items-baseline justify-between gap-3 text-sm">
          <span className="font-medium">Buy more, pay less per bag</span>
          <span className="text-muted-foreground">250 g bags</span>
        </legend>
        {packs.map((item) => (
          <PackCard
            key={item.quantity}
            pack={item}
            checked={item.quantity === bags}
            onSelect={() => setBags(item.quantity)}
          />
        ))}
      </fieldset>

      {grind ? (
        <OptionRadios
          name="volume-pricing-grind"
          option={grind}
          value={options.Grind ?? ""}
          onValueChange={(value) =>
            setOptions((current) => ({ ...current, Grind: value }))
          }
        />
      ) : null}

      <div className="flex flex-col gap-2">
        <AddButton
          status={status}
          className="w-full"
          label={`Add ${bagsLabel(bags)} · ${formatMoney(pack.total)}`}
          onClick={() => {
            const chosen = { ...options }
            const picked = pack
            run(() => onAdd(picked, chosen))
          }}
        />
        <p className="text-xs text-pretty text-muted-foreground">
          Every bag in a pack gets the grind you choose. The pack price is taken
          off each bag in this order and shows in your bag before checkout.
        </p>
      </div>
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
        links={["Coffee", "Tea & Matcha", "Brew Gear", "Pantry"]}
        count={count}
        announcement={announcement}
      />
      <ProductStage product={product}>
        <TierCards
          onAdd={(pack, options) => {
            const total = count + pack.quantity
            setCount(total)
            setAnnouncement(
              `Added ${bagsLabel(pack.quantity)} of ${product.title}, ${options.Grind?.toLowerCase()}, for ${formatMoney(pack.total)}. Your bag has ${total} ${total === 1 ? "item" : "items"}.`
            )
          }}
        />
      </ProductStage>
    </>
  )
}
