"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { cn } from "@/lib/utils"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"

import { AddButton } from "./add-button"
import { OptionRadios } from "./option-radios"
import { findProduct, quote, type Quote, type Tier } from "./pricing"
import { ProductStage } from "./product-stage"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.tech
const product = findProduct(store.products, "cell-10k-power-bank")
// Shopify's volume pricing sets a price per unit from a minimum quantity,
// so the tiers are stated the same way: whole dollars, not percentages.
const tiers: Tier[] = [
  { min: 1, each: 79 },
  { min: 5, each: 75 },
  { min: 10, each: 71 },
  { min: 25, each: 67 },
]
const MAX = product.inventory

function rangeLabel(index: number) {
  const tier = tiers[index] as Tier
  const next = tiers[index + 1]
  return next ? `${tier.min}–${next.min - 1}` : `${tier.min}+`
}

function TierTable({
  quantity,
  onQuantityChange,
}: {
  quantity: number
  onQuantityChange: (quantity: number) => void
}) {
  const active = quote(product, tiers, quantity).tier

  return (
    <table
      data-slot="volume-pricing-table"
      className="w-full border-separate border-spacing-0 text-sm tabular-nums"
    >
      <caption className="sr-only">
        Volume pricing for {product.title}. Choose a quantity to set it.
      </caption>
      <thead>
        <tr className="text-left text-xs text-muted-foreground">
          <th scope="col" className="pb-2 font-normal">
            Quantity
          </th>
          <th scope="col" className="pb-2 font-normal">
            Price each
          </th>
          <th scope="col" className="pb-2 text-right font-normal">
            You save
          </th>
        </tr>
      </thead>
      <tbody>
        {tiers.map((tier, index) => {
          const isActive = tier === active
          const saving = product.price - tier.each
          const percent = Math.round((saving / product.price) * 100)
          return (
            <tr
              key={tier.min}
              data-slot="volume-pricing-row"
              data-active={isActive || undefined}
              className={cn(
                "transition-colors duration-150 [&>td]:border-t [&>td]:py-0.5",
                isActive ? "bg-muted font-medium" : "text-muted-foreground"
              )}
            >
              <td className="rounded-l-md pl-1">
                <button
                  type="button"
                  aria-label={`Order ${tier.min}, ${formatMoney(tier.each)} each`}
                  onClick={() => onQuantityChange(tier.min)}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center rounded-md px-2 underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring",
                    isActive && "text-foreground"
                  )}
                >
                  {rangeLabel(index)}
                </button>
              </td>
              <td className={cn(isActive && "text-foreground")}>
                {formatMoney(tier.each)}
              </td>
              <td
                className={cn(
                  "rounded-r-md pr-3 text-right",
                  isActive && "text-foreground"
                )}
              >
                {saving > 0 ? (
                  <>
                    {formatMoney(saving)} each{" "}
                    <span className="text-muted-foreground">({percent}%)</span>
                  </>
                ) : (
                  "Full price"
                )}
                {isActive ? (
                  <span className="sr-only">, your price</span>
                ) : null}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function Summary({ current }: { current: Quote }) {
  return (
    <dl
      data-slot="volume-pricing-summary"
      className="flex flex-col gap-1.5 rounded-lg border p-4 text-sm tabular-nums"
    >
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-muted-foreground">
          {current.quantity} × {formatMoney(current.each)}
        </dt>
        <dd className="text-base font-medium">{formatMoney(current.total)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-muted-foreground">
          At {formatMoney(product.price)} each
        </dt>
        <dd className="text-muted-foreground">
          {current.saving > 0 ? (
            <s>{formatMoney(current.full)}</s>
          ) : (
            formatMoney(current.full)
          )}
        </dd>
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-muted-foreground">You save</dt>
        <dd
          className={cn(
            current.saving > 0
              ? "font-medium text-destructive"
              : "text-muted-foreground"
          )}
        >
          {current.saving > 0
            ? `${formatMoney(current.saving)} (${current.percent}%)`
            : "Nothing yet, from 5 units"}
        </dd>
      </div>
    </dl>
  )
}

function VolumeTable({
  onAdd,
}: {
  onAdd: (current: Quote, options: Record<string, string>) => void
}) {
  const [quantity, setQuantity] = React.useState(1)
  const [options, setOptions] = React.useState(() => defaultOptions(product))
  const { status, run } = useAddStatus()
  const current = quote(product, tiers, quantity)
  const finish = product.options[0]

  return (
    <div data-slot="volume-pricing" className="flex flex-col gap-5">
      {finish ? (
        <OptionRadios
          name="volume-pricing-finish"
          option={finish}
          value={options[finish.name] ?? ""}
          onValueChange={(value) =>
            setOptions((current) => ({ ...current, [finish.name]: value }))
          }
        />
      ) : null}

      <section
        aria-labelledby="volume-pricing-heading"
        className="flex flex-col gap-2"
      >
        <h2 id="volume-pricing-heading" className="text-sm font-medium">
          Volume pricing for teams
        </h2>
        <TierTable quantity={quantity} onQuantityChange={setQuantity} />
      </section>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-3">
          <span id="volume-pricing-quantity" className="text-sm font-medium">
            Quantity
          </span>
          <span className="text-xs text-muted-foreground">
            {quantity >= MAX ? `That is all ${MAX} we have` : `${MAX} in stock`}
          </span>
        </div>
        <NumberField
          value={quantity}
          min={1}
          max={MAX}
          onValueChange={(value) =>
            setQuantity(Math.min(MAX, Math.max(1, value ?? 1)))
          }
        >
          <NumberFieldGroup className="h-11">
            <NumberFieldDecrement className="w-11" />
            <NumberFieldInput aria-labelledby="volume-pricing-quantity" />
            <NumberFieldIncrement className="w-11" />
          </NumberFieldGroup>
        </NumberField>
      </div>

      <Summary current={current} />

      <AddButton
        status={status}
        className="w-full"
        label={`Add ${quantity} to bag · ${formatMoney(current.total)}`}
        onClick={() => {
          const chosen = { ...options }
          const picked = current
          run(() => onAdd(picked, chosen))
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
        brandClassName="text-xl font-semibold tracking-tight"
        links={["Headphones", "Speakers", "Keyboards", "Power"]}
        count={count}
        announcement={announcement}
      />
      <ProductStage product={product}>
        <VolumeTable
          onAdd={(current, options) => {
            const total = count + current.quantity
            setCount(total)
            setAnnouncement(
              `Added ${current.quantity} ${product.title}, ${options.Finish}, at ${formatMoney(current.each)} each: ${formatMoney(current.total)}. Your bag has ${total} ${total === 1 ? "item" : "items"}.`
            )
          }}
        />
      </ProductStage>
    </>
  )
}
