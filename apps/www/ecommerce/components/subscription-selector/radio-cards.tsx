"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { cn } from "@/lib/utils"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/fujin/ui/native-select"

import { AddButton } from "./add-button"
import { OptionRadios } from "./option-radios"
import { everyLabel, findProduct, quotePlan, type PlanQuote } from "./plans"
import { ProductStage } from "./product-stage"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.food
const product = findProduct(store.products, "hearth-espresso-blend")
const PERCENT = 15
const plans = [2, 3, 4, 6].map((weeks) =>
  quotePlan(product, { weeks, percent: PERCENT })
)
const DEFAULT_WEEKS = 3

type Mode = "once" | "subscribe"

function RadioDot({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-150",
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
  )
}

const cardClassName = (checked: boolean) =>
  cn(
    "rounded-lg border transition-colors duration-150 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring has-[input:focus-visible]:ring-offset-2 has-[input:focus-visible]:ring-offset-background",
    checked
      ? "border-foreground bg-muted/50"
      : "border-input hover:border-muted-foreground"
  )

function SubscriptionTerms({
  plan,
  weeks,
  onWeeksChange,
}: {
  plan: PlanQuote
  weeks: number
  onWeeksChange: (weeks: number) => void
}) {
  return (
    <div className="flex flex-col gap-3 border-t px-4 pt-3 pb-4">
      <Field orientation="horizontal" className="gap-3">
        <FieldLabel className="font-normal">Deliver</FieldLabel>
        <NativeSelect
          className="w-44"
          value={String(weeks)}
          onChange={(event) => onWeeksChange(Number(event.currentTarget.value))}
        >
          {plans.map((option) => (
            <NativeSelectOption key={option.weeks} value={option.weeks}>
              {everyLabel(option.weeks).replace("every", "Every")}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>
      <ul className="flex list-disc flex-col gap-1 pl-4 text-xs text-pretty text-muted-foreground marker:text-muted-foreground/60">
        <li>
          {formatMoney(plan.each)} is charged when each bag ships. The first
          ships within two days.
        </li>
        <li>
          Skip, move or cancel from your account up to two days before a
          delivery. There is no minimum number of orders.
        </li>
        <li data-slot="subscription-selector-year">
          {everyLabel(weeks).replace("every", "Every")} is{" "}
          {plan.deliveriesPerYear} deliveries a year:{" "}
          {formatMoney(plan.yearSaving)} saved against buying each bag on its
          own.
        </li>
      </ul>
    </div>
  )
}

function RadioCards({
  onAdd,
}: {
  onAdd: (mode: Mode, plan: PlanQuote, options: Record<string, string>) => void
}) {
  const reducedMotion = useReducedMotion()
  const [mode, setMode] = React.useState<Mode>("once")
  const [weeks, setWeeks] = React.useState(DEFAULT_WEEKS)
  const [options, setOptions] = React.useState(() => defaultOptions(product))
  const { status, run } = useAddStatus()
  const plan = plans.find((item) => item.weeks === weeks) ?? plans[0]!
  const grind = product.options.find((option) => option.name === "Grind")
  const subscribing = mode === "subscribe"

  return (
    <div data-slot="subscription-selector" className="flex flex-col gap-5">
      {grind ? (
        <OptionRadios
          name="subscription-grind"
          option={grind}
          value={options.Grind ?? ""}
          onValueChange={(value) =>
            setOptions((current) => ({ ...current, Grind: value }))
          }
        />
      ) : null}

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-medium">
          How would you like it?{" "}
          <span className="font-normal text-muted-foreground">250 g bag</span>
        </legend>

        <div
          data-slot="subscription-option"
          data-checked={!subscribing || undefined}
          className={cardClassName(!subscribing)}
        >
          <label className="flex cursor-pointer items-start gap-3 px-4 py-3.5">
            <input
              type="radio"
              name="subscription-mode"
              value="once"
              checked={!subscribing}
              onChange={() => setMode("once")}
              className="sr-only"
            />
            <RadioDot checked={!subscribing} />
            <span className="flex-1 font-medium">One-time purchase</span>
            <Price price={product.price} className="font-medium" />
          </label>
        </div>

        <div
          data-slot="subscription-option"
          data-checked={subscribing || undefined}
          className={cardClassName(subscribing)}
        >
          <label className="flex cursor-pointer items-start gap-3 px-4 py-3.5">
            <input
              type="radio"
              name="subscription-mode"
              value="subscribe"
              checked={subscribing}
              onChange={() => setMode("subscribe")}
              className="sr-only"
            />
            <RadioDot checked={subscribing} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-medium">Subscribe and save {PERCENT}%</span>
              <span className="text-sm text-muted-foreground tabular-nums">
                Save {formatMoney(plan.saving)} on every delivery
              </span>
            </span>
            <Price
              price={plan.each}
              compareAtPrice={product.price}
              className="justify-end font-medium"
            />
          </label>
          <AnimatePresence initial={false}>
            {subscribing ? (
              <motion.div
                key="terms"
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
                <SubscriptionTerms
                  plan={plan}
                  weeks={weeks}
                  onWeeksChange={setWeeks}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </fieldset>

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
          const chosen = { ...options }
          const picked = { mode, plan }
          run(() => onAdd(picked.mode, picked.plan, chosen))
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
        links={["Coffee", "Tea & Matcha", "Brew Gear", "Subscriptions"]}
        count={count}
        announcement={announcement}
      />
      <ProductStage product={product}>
        <RadioCards
          onAdd={(mode, plan, options) => {
            const total = count + 1
            const items = `${total} ${total === 1 ? "item" : "items"}`
            setCount(total)
            setAnnouncement(
              mode === "subscribe"
                ? `Added a subscription to ${product.title}, ${options.Grind?.toLowerCase()}, ${everyLabel(plan.weeks)} at ${formatMoney(plan.each)} a delivery. Your bag has ${items}.`
                : `Added ${product.title}, ${options.Grind?.toLowerCase()}, for ${formatMoney(product.price)}. Your bag has ${items}.`
            )
          }}
        />
      </ProductStage>
    </>
  )
}
