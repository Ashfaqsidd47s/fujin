"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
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
import {
  findProduct,
  nextTier,
  percentTiers,
  quote,
  quoteAt,
  type Quote,
} from "./pricing"
import { ProductStage } from "./product-stage"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.beauty
const product = findProduct(store.products, "bergamot-candle")
const tiers = percentTiers(product.price, [
  { min: 1, percent: 0 },
  { min: 2, percent: 10 },
  { min: 3, percent: 15 },
  { min: 4, percent: 20 },
])
const top = tiers[tiers.length - 1]!
const MAX = 12

const numberWords = ["", "one", "two", "three", "four"]
const candles = (count: number) => (count === 1 ? "candle" : "candles")

/*
 * One sentence that always says two things: what the shopper is saving
 * now, and exactly what the next step costs and saves. Both figures come
 * from the same quote as the button, so they cannot drift apart.
 */
function nudgeMessage(current: Quote) {
  const next = nextTier(tiers, current.quantity)
  const now =
    current.saving > 0
      ? `Saving ${formatMoney(current.saving)} (${current.percent}%).`
      : ""
  if (!next) {
    return `${now} That is our best price: ${formatMoney(current.each)} a candle.`
  }
  const target = quoteAt(product, tiers, next)
  const more = next.min - current.quantity
  const word = numberWords[next.min] ?? String(next.min)
  const offer =
    current.saving > 0
      ? `Add ${more} more to save ${target.percent}%: ${word} for ${formatMoney(target.total)}.`
      : `Add ${more} more to save ${target.percent}%: ${word} for ${formatMoney(target.total)} instead of ${formatMoney(target.full)}.`
  return now ? `${now} ${offer}` : offer
}

function NudgeTrack({
  quantity,
  onQuantityChange,
}: {
  quantity: number
  onQuantityChange: (quantity: number) => void
}) {
  // Quantity 1 sits at the left edge and the top tier at the right, so the
  // markers fall at their real share of the distance.
  const span = top.min - 1
  const progress = Math.min(quantity - 1, span) / span

  return (
    <div data-slot="volume-pricing-track" className="flex flex-col gap-2">
      <div aria-hidden className="relative mx-3 h-1.5">
        <div className="absolute inset-0 overflow-hidden rounded-full bg-muted">
          <div
            data-slot="volume-pricing-track-fill"
            className="ease-out-quint absolute inset-0 origin-left rounded-full bg-primary transition-transform duration-400 motion-reduce:transition-none"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
        {tiers.slice(1).map((tier) => {
          const reached = quantity >= tier.min
          return (
            <span
              key={tier.min}
              className={cn(
                "absolute top-1/2 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-colors duration-250",
                reached
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background"
              )}
              style={{ left: `${((tier.min - 1) / span) * 100}%` }}
            >
              {reached ? <CheckIcon className="size-3" /> : null}
            </span>
          )
        })}
      </div>
      <div className="relative mx-3 h-7">
        {tiers.slice(1).map((tier) => {
          const offer = quoteAt(product, tiers, tier)
          const last = tier === top
          return (
            <button
              key={tier.min}
              type="button"
              aria-label={`Set quantity to ${tier.min}, ${formatMoney(offer.each)} a candle, ${offer.percent}% off`}
              onClick={() => onQuantityChange(tier.min)}
              className={cn(
                "absolute top-0 inline-flex h-7 cursor-pointer items-center rounded-md px-1.5 text-xs whitespace-nowrap tabular-nums outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                // The last label hangs off the end of the track instead of
                // being centred on its marker, so it never overflows.
                last ? "right-0 translate-x-3" : "-translate-x-1/2",
                quantity >= tier.min
                  ? "font-medium text-foreground"
                  : "text-muted-foreground"
              )}
              style={
                last ? undefined : { left: `${((tier.min - 1) / span) * 100}%` }
              }
            >
              {last ? `${tier.min}+` : tier.min} · {offer.percent}% off
            </button>
          )
        })}
      </div>
    </div>
  )
}

function NudgePricing({
  onAdd,
}: {
  onAdd: (current: Quote, options: Record<string, string>) => void
}) {
  const [quantity, setQuantity] = React.useState(1)
  const [options, setOptions] = React.useState(() => defaultOptions(product))
  const { status, run } = useAddStatus()
  const current = quote(product, tiers, quantity)
  const message = nudgeMessage(current)
  const scent = product.options[0]

  return (
    <div data-slot="volume-pricing" className="flex flex-col gap-5">
      <div className="flex items-baseline gap-2">
        <Price
          price={current.each}
          compareAtPrice={current.saving > 0 ? product.price : undefined}
          className="text-xl"
        />
        <span className="text-sm text-muted-foreground">a candle</span>
      </div>

      {scent ? (
        <OptionRadios
          name="volume-pricing-scent"
          option={scent}
          value={options[scent.name] ?? ""}
          onValueChange={(value) =>
            setOptions((chosen) => ({ ...chosen, [scent.name]: value }))
          }
        />
      ) : null}

      <section
        data-slot="volume-pricing-nudge"
        aria-label="Buy more, save more"
        className="flex flex-col gap-3 rounded-lg border p-4"
      >
        <div
          aria-live="polite"
          aria-atomic
          className="grid min-h-10 text-sm text-pretty"
        >
          <AnimatePresence initial={false}>
            <motion.p
              key={message}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                transition: { duration: duration.fast, ease: ease.in },
              }}
              transition={{ duration: duration.base, ease: ease.out }}
              className="col-start-1 row-start-1"
            >
              {message}
            </motion.p>
          </AnimatePresence>
        </div>
        <NudgeTrack quantity={quantity} onQuantityChange={setQuantity} />
      </section>

      <div className="flex gap-3">
        <NumberField
          value={quantity}
          min={1}
          max={MAX}
          onValueChange={(value) =>
            setQuantity(Math.min(MAX, Math.max(1, value ?? 1)))
          }
          className="w-32 shrink-0"
        >
          <NumberFieldGroup className="h-12">
            <NumberFieldDecrement className="w-10" />
            <NumberFieldInput aria-label="Quantity" />
            <NumberFieldIncrement className="w-10" />
          </NumberFieldGroup>
        </NumberField>
        <AddButton
          status={status}
          className="flex-1"
          label={`Add ${quantity} · ${formatMoney(current.total)}`}
          onClick={() => {
            const chosen = { ...options }
            const picked = current
            run(() => onAdd(picked, chosen))
          }}
        />
      </div>
      <p className="-mt-2 text-xs text-pretty text-muted-foreground">
        Prices are per candle, for candles of one scent added together. Limit{" "}
        {MAX} per order.
      </p>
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
        links={["Face", "Body", "Bath & Hand", "Home Fragrance"]}
        count={count}
        announcement={announcement}
      />
      <ProductStage product={product}>
        <NudgePricing
          onAdd={(current, options) => {
            const total = count + current.quantity
            setCount(total)
            setAnnouncement(
              `Added ${current.quantity} ${options.Scent} ${candles(current.quantity)} for ${formatMoney(current.total)}. Your bag has ${total} ${total === 1 ? "item" : "items"}.`
            )
          }}
        />
      </ProductStage>
    </>
  )
}
