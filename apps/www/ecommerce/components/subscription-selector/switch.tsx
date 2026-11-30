"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { cn } from "@/lib/utils"
import { Switch } from "@/registry/fujin/ui/switch"

import { AddButton } from "./add-button"
import { everyLabel, findProduct, quotePlan, type PlanQuote } from "./plans"
import { ProductStage } from "./product-stage"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.beauty
const product = findProduct(store.products, "golden-hour-face-oil")
const PERCENT = 10
const plans = [6, 8, 10].map((weeks) =>
  quotePlan(product, { weeks, percent: PERCENT })
)
// A 30 ml bottle at three or four drops a night lasts about eight weeks.
const DEFAULT_WEEKS = 8

/*
 * The price line is the thing that changes when the switch flips, so it
 * changes where the shopper is already looking: the old figure fades out
 * as the new one rises in, in a slot that keeps its height.
 */
function PriceLine({
  subscribing,
  plan,
}: {
  subscribing: boolean
  plan: PlanQuote
}) {
  const key = subscribing ? `sub-${plan.weeks}` : "once"
  return (
    <div
      data-slot="subscription-price"
      aria-live="polite"
      aria-atomic
      className="grid min-h-8 items-center"
    >
      <AnimatePresence initial={false}>
        <motion.p
          key={key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{
            opacity: 0,
            y: -6,
            transition: { duration: duration.fast, ease: ease.in },
          }}
          transition={{ duration: duration.base, ease: ease.out }}
          className="col-start-1 row-start-1 flex flex-wrap items-baseline gap-x-2"
        >
          {subscribing ? (
            <>
              <Price
                price={plan.each}
                compareAtPrice={product.price}
                className="text-xl"
              />
              <span className="text-sm text-muted-foreground">
                {everyLabel(plan.weeks)}
              </span>
            </>
          ) : (
            <>
              <Price price={product.price} className="text-xl" />
              <span className="text-sm text-muted-foreground">30 ml</span>
            </>
          )}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

function WeeksPicker({
  weeks,
  onWeeksChange,
}: {
  weeks: number
  onWeeksChange: (weeks: number) => void
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm">Deliver every</legend>
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
        {plans.map((option) => {
          const checked = option.weeks === weeks
          return (
            <label key={option.weeks} className="relative cursor-pointer">
              <input
                type="radio"
                name="subscription-weeks"
                value={option.weeks}
                checked={checked}
                onChange={() => onWeeksChange(option.weeks)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex h-9 items-center justify-center rounded-md text-sm transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                  checked
                    ? "bg-background font-medium shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {option.weeks} weeks
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function SubscriptionSwitch({
  onAdd,
}: {
  onAdd: (subscribing: boolean, plan: PlanQuote) => void
}) {
  const reducedMotion = useReducedMotion()
  const [subscribing, setSubscribing] = React.useState(false)
  const [weeks, setWeeks] = React.useState(DEFAULT_WEEKS)
  const { status, run } = useAddStatus()
  const plan = plans.find((item) => item.weeks === weeks) ?? plans[0]!
  const titleId = React.useId()
  const descriptionId = React.useId()
  const panelId = React.useId()

  return (
    <div data-slot="subscription-selector" className="flex flex-col gap-5">
      <PriceLine subscribing={subscribing} plan={plan} />

      <div
        data-slot="subscription-switch"
        data-checked={subscribing || undefined}
        className={cn(
          "rounded-lg border transition-colors duration-150",
          subscribing ? "border-foreground" : "border-input"
        )}
      >
        <div className="flex items-start gap-4 p-4">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p id={titleId} className="font-medium">
              Subscribe and save {PERCENT}%
            </p>
            <p
              id={descriptionId}
              className="text-sm text-pretty text-muted-foreground tabular-nums"
            >
              {formatMoney(plan.each)} instead of {formatMoney(product.price)},
              so {formatMoney(plan.saving)} off every bottle. Skip or cancel any
              time.
            </p>
          </div>
          <Switch
            checked={subscribing}
            onCheckedChange={setSubscribing}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            aria-controls={panelId}
            className="mt-0.5"
          />
        </div>
        <div id={panelId}>
          <AnimatePresence initial={false}>
            {subscribing ? (
              <motion.div
                key="panel"
                data-slot="subscription-terms"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: duration.base, ease: ease.out }
                }
                className="overflow-hidden"
              >
                <div className="flex flex-col gap-3 border-t px-4 pt-3 pb-4">
                  <WeeksPicker weeks={weeks} onWeeksChange={setWeeks} />
                  <p className="text-xs text-pretty text-muted-foreground">
                    Most people finish a bottle in about eight weeks.{" "}
                    {formatMoney(plan.each)} is charged when each one ships; we
                    email you three days before, with a link to skip, change the
                    date or cancel. Over a year that is {plan.deliveriesPerYear}{" "}
                    bottles and{" "}
                    <span className="font-medium text-foreground">
                      {formatMoney(plan.yearSaving)}
                    </span>{" "}
                    saved.
                  </p>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      <AddButton
        status={status}
        className="w-full"
        addedLabel={subscribing ? "Subscription added" : "Added to bag"}
        label={
          subscribing
            ? `Subscribe · ${formatMoney(plan.each)} ${everyLabel(weeks)}`
            : `Add to bag · ${formatMoney(product.price)}`
        }
        onClick={() => {
          const picked = { subscribing, plan }
          run(() => onAdd(picked.subscribing, picked.plan))
        }}
      />
    </div>
  )
}

export default function Preview() {
  const [count, setCount] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")
  const size = defaultOptions(product).Size

  return (
    <>
      <ShopHeader
        storeName={store.name}
        links={["Face", "Body", "Bath & Hand", "Home Fragrance"]}
        count={count}
        announcement={announcement}
      />
      <ProductStage product={product}>
        <SubscriptionSwitch
          onAdd={(subscribing, plan) => {
            const total = count + 1
            const items = `${total} ${total === 1 ? "item" : "items"}`
            setCount(total)
            setAnnouncement(
              subscribing
                ? `Added a subscription to ${product.title}, ${size}, ${everyLabel(plan.weeks)} at ${formatMoney(plan.each)}. Your bag has ${items}.`
                : `Added ${product.title}, ${size}, for ${formatMoney(product.price)}. Your bag has ${items}.`
            )
          }}
        />
      </ProductStage>
    </>
  )
}
