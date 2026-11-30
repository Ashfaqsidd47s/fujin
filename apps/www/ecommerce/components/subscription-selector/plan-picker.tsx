"use client"

import * as React from "react"
import {
  CalendarClockIcon,
  CheckIcon,
  PercentIcon,
  TruckIcon,
} from "lucide-react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

import { AddButton } from "./add-button"
import {
  everyLabel,
  findProduct,
  quotePlan,
  roundCents,
  type PlanQuote,
} from "./plans"
import { ProductStage } from "./product-stage"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.food
const product = findProduct(store.products, "uji-ceremonial-matcha")
const PERCENT = 15
// What a single tin costs to ship. Subscriptions ship free, so the
// comparison below is made on what actually leaves the shopper's account.
const SHIPPING = 5
const plans = [
  { weeks: 2, pace: "About a bowl a day" },
  { weeks: 4, pace: "Every other day" },
  { weeks: 8, pace: "Twice a week" },
].map(({ weeks, pace }) => ({
  ...quotePlan(product, { weeks, percent: PERCENT }),
  pace,
}))
const DEFAULT_WEEKS = 4

function FrequencyChips({
  weeks,
  onWeeksChange,
}: {
  weeks: number
  onWeeksChange: (weeks: number) => void
}) {
  return (
    <fieldset data-slot="subscription-frequency" className="flex flex-col">
      <legend className="mb-1 text-sm font-medium">How often?</legend>
      <p className="mb-3 text-xs text-muted-foreground">
        A 30 g tin makes about 15 bowls. Change it whenever you like.
      </p>
      <div className="grid grid-cols-3 gap-2">
        {plans.map((plan) => {
          const checked = plan.weeks === weeks
          return (
            <label
              key={plan.weeks}
              data-slot="subscription-frequency-chip"
              data-checked={checked || undefined}
              className="relative cursor-pointer"
            >
              <input
                type="radio"
                name="subscription-plan"
                value={plan.weeks}
                checked={checked}
                onChange={() => onWeeksChange(plan.weeks)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex h-full flex-col gap-0.5 rounded-lg border px-3 py-2.5 transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                  checked
                    ? "border-foreground bg-foreground text-background"
                    : "border-input hover:border-foreground"
                )}
              >
                <span className="text-sm font-medium">{plan.weeks} weeks</span>
                <span
                  className={cn(
                    "text-xs",
                    checked ? "text-background/75" : "text-muted-foreground"
                  )}
                >
                  {plan.pace}
                </span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function Perks({ plan }: { plan: PlanQuote }) {
  const perDelivery = roundCents(plan.saving + SHIPPING)
  const perks = [
    {
      icon: PercentIcon,
      text: `${formatMoney(plan.saving)} off every tin, ${PERCENT}% for as long as you subscribe`,
    },
    {
      icon: TruckIcon,
      text: `Free shipping on every delivery; a single tin ships for ${formatMoney(SHIPPING)}`,
    },
    {
      icon: CalendarClockIcon,
      text: "We email three days before each delivery, so you can skip, move it or pause",
    },
  ]

  return (
    <div data-slot="subscription-perks" className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2 text-sm">
        {perks.map((perk) => (
          <li key={perk.text} className="flex gap-2.5">
            <perk.icon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            />
            <span className="text-pretty tabular-nums">{perk.text}</span>
          </li>
        ))}
      </ul>
      <p
        data-slot="subscription-comparison"
        className="rounded-md bg-muted px-3 py-2 text-xs text-pretty tabular-nums"
      >
        Each delivery is {formatMoney(plan.each)}, shipping included, against{" "}
        {formatMoney(product.price + SHIPPING)} for a single tin shipped:{" "}
        <span className="font-medium">
          {formatMoney(perDelivery)} less, {everyLabel(plan.weeks)}
        </span>
        .
      </p>
    </div>
  )
}

function PlanPicker({ onAdd }: { onAdd: (plan: PlanQuote | null) => void }) {
  const [weeks, setWeeks] = React.useState(DEFAULT_WEEKS)
  const subscribe = useAddStatus()
  const once = useAddStatus()
  const plan = plans.find((item) => item.weeks === weeks) ?? plans[0]!

  return (
    <div data-slot="subscription-selector" className="flex flex-col gap-5">
      <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
        <span className="text-xl">{formatMoney(plan.each)}</span>
        <span className="text-sm text-muted-foreground">
          a tin on subscription, or {formatMoney(product.price)} once
        </span>
      </p>

      <FrequencyChips weeks={weeks} onWeeksChange={setWeeks} />
      <Perks plan={plan} />

      <div className="flex flex-col gap-2">
        <AddButton
          status={subscribe.status}
          className="w-full"
          addedLabel="Subscription added"
          label={`Subscribe · ${formatMoney(plan.each)} ${everyLabel(weeks)}`}
          onClick={() => {
            const picked = plan
            subscribe.run(() => onAdd(picked))
          }}
        />
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <CheckIcon aria-hidden className="size-3.5" />
          No minimum. Skip or cancel any time, up to two days before a delivery.
        </p>
        <Button
          variant="ghost"
          data-slot="subscription-buy-once"
          data-status={once.status}
          className="h-11 w-full text-sm underline-offset-4 hover:underline"
          onClick={() => {
            if (once.status === "adding") return
            once.run(() => onAdd(null))
          }}
        >
          {once.status === "added"
            ? "Added one tin to your bag"
            : once.status === "adding"
              ? "Adding…"
              : `Or buy one tin once · ${formatMoney(product.price)}`}
        </Button>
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
        links={["Coffee", "Tea & Matcha", "Brew Gear", "Subscriptions"]}
        count={count}
        announcement={announcement}
      />
      <ProductStage product={product}>
        <PlanPicker
          onAdd={(plan) => {
            const total = count + 1
            const items = `${total} ${total === 1 ? "item" : "items"}`
            setCount(total)
            setAnnouncement(
              plan
                ? `Added a subscription to ${product.title}, ${everyLabel(plan.weeks)} at ${formatMoney(plan.each)} a tin with free shipping. Your bag has ${items}.`
                : `Added one tin of ${product.title} for ${formatMoney(product.price)}. Your bag has ${items}.`
            )
          }}
        />
      </ProductStage>
    </>
  )
}
