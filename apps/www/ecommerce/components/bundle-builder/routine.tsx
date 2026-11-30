"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

import { AddButton } from "./add-button"
import {
  findProduct,
  itemCount,
  quoteBundle,
  roundCents,
  type BundleQuote,
} from "./bundle-pricing"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.beauty
const PERCENT = 15

/*
 * The demo catalogue prices a product, not each of its sizes. These are
 * this routine's size prices: the smallest size is always the product's
 * own price, so the cards and the catalogue agree.
 */
const sizePrices: Record<string, Record<string, number>> = {
  "beauty-neroli-toning-mist": { "100 ml": 42, "200 ml": 68 },
  "beauty-kaolin-clay-mask": { "60 ml": 48, "120 ml": 84 },
  "beauty-night-renewal-serum": { "30 ml": 74, "50 ml": 112 },
  "beauty-golden-hour-face-oil": { "30 ml": 68, "50 ml": 98 },
  "beauty-rich-night-cream": { "50 ml": 64, "100 ml": 104 },
}

const steps = [
  {
    id: "tone",
    name: "Tone",
    intro: "Mist onto clean skin, morning and night, or swap in a weekly mask.",
    products: ["neroli-toning-mist", "kaolin-clay-mask"],
  },
  {
    id: "treat",
    name: "Treat",
    intro: "A night serum or a face oil, pressed in while skin is still damp.",
    products: ["night-renewal-serum", "golden-hour-face-oil"],
  },
  {
    id: "moisturise",
    name: "Moisturise",
    intro: "Seal it all in. The larger jar lasts about four months.",
    products: ["rich-night-cream"],
  },
].map((step) => ({
  ...step,
  products: step.products.map((handle) => findProduct(store.products, handle)),
}))

type Choice = { product: Product; size: string } | "skipped" | undefined

function sizesOf(product: Product) {
  return product.options.find((option) => option.name === "Size")?.values ?? []
}

function priceOf(product: Product, size: string) {
  return sizePrices[product.id]?.[size] ?? product.price
}

function firstAvailableSize(product: Product) {
  const sizes = sizesOf(product)
  return (
    (sizes.find((size) => size.available !== false) ?? sizes[0])?.label ?? ""
  )
}

/* ---------------------------------------------------------------- stepper */

function StepNav({
  current,
  choices,
  onGo,
}: {
  current: number
  choices: Choice[]
  onGo: (index: number) => void
}) {
  return (
    <nav aria-label="Routine steps">
      <ol className="flex items-center gap-2">
        {steps.map((step, index) => {
          const choice = choices[index]
          const done = choice !== undefined
          const active = index === current
          return (
            <li
              key={step.id}
              className="flex min-w-0 flex-1 items-center gap-2"
            >
              <button
                type="button"
                aria-current={active ? "step" : undefined}
                onClick={() => onGo(index)}
                className={cn(
                  "flex min-h-10 min-w-0 cursor-pointer items-center gap-2 rounded-md pr-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "font-medium"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums transition-colors duration-150",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : done
                        ? "border-foreground"
                        : "border-input"
                  )}
                >
                  {done && !active ? (
                    <CheckIcon className="size-3.5" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="truncate">{step.name}</span>
                <span className="sr-only">
                  {choice === "skipped"
                    ? ", skipped"
                    : choice
                      ? `, ${choice.product.title} chosen`
                      : ", not chosen yet"}
                </span>
              </button>
              {index < steps.length - 1 ? (
                <span aria-hidden className="h-px min-w-3 flex-1 bg-border" />
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/* ------------------------------------------------------------- step panel */

function ProductChoice({
  product,
  stepId,
  choice,
  onChoose,
}: {
  product: Product
  stepId: string
  choice: Choice
  onChoose: (choice: Choice) => void
}) {
  const soldOut = product.inventory === 0
  const checked = typeof choice === "object" && choice.product.id === product.id
  const size = checked ? choice.size : firstAvailableSize(product)
  const price = priceOf(product, size)
  const baseSize = sizesOf(product)[0]?.label
  const image = product.images[0]
  const sizes = sizesOf(product)

  return (
    <div
      data-slot="routine-choice"
      data-checked={checked || undefined}
      className={cn(
        "rounded-lg border transition-colors duration-150 has-[input[type=radio]:focus-visible]:ring-2 has-[input[type=radio]:focus-visible]:ring-ring has-[input[type=radio]:focus-visible]:ring-offset-2 has-[input[type=radio]:focus-visible]:ring-offset-background",
        checked ? "border-foreground bg-muted/40" : "border-input",
        soldOut && "border-dashed"
      )}
    >
      <label
        className={cn(
          "flex gap-4 p-3",
          soldOut ? "cursor-not-allowed" : "cursor-pointer"
        )}
      >
        <input
          type="radio"
          name={`routine-${stepId}`}
          value={product.id}
          checked={checked}
          disabled={soldOut}
          onChange={() =>
            onChoose({ product, size: firstAvailableSize(product) })
          }
          className="sr-only"
        />
        <div className="w-20 shrink-0 overflow-hidden rounded-md bg-muted">
          {image ? (
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="80px"
              maxWidth={240}
              alt=""
              className={cn(soldOut && "opacity-50")}
            />
          ) : null}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start justify-between gap-3">
            <p className="font-medium">{product.title}</p>
            {soldOut ? (
              <span className="shrink-0 text-sm text-muted-foreground">
                Sold out
              </span>
            ) : (
              <Price
                price={price}
                compareAtPrice={
                  size === baseSize ? product.compareAtPrice : undefined
                }
                className="shrink-0 text-sm"
              />
            )}
          </div>
          <p className="text-sm text-pretty text-muted-foreground">
            {product.blurb}
          </p>
          {soldOut ? (
            <p className="text-xs text-muted-foreground">
              Sold out for now. Choose the other option or skip this step.
            </p>
          ) : null}
        </div>
      </label>
      {checked && sizes.length > 1 ? (
        <fieldset className="flex flex-wrap items-center gap-2 border-t px-3 py-2.5">
          <legend className="sr-only">Size of {product.title}</legend>
          <span aria-hidden className="mr-1 text-xs text-muted-foreground">
            Size
          </span>
          {sizes.map((value) => {
            const unavailable = value.available === false
            const selected = value.label === size
            return (
              <label
                key={value.label}
                className={cn(
                  "relative",
                  unavailable ? "cursor-not-allowed" : "cursor-pointer"
                )}
              >
                <input
                  type="radio"
                  name={`routine-${stepId}-size`}
                  value={value.label}
                  checked={selected}
                  disabled={unavailable}
                  onChange={() => onChoose({ product, size: value.label })}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "flex h-8 items-center rounded-md border px-2.5 text-xs whitespace-nowrap tabular-nums transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-background",
                    selected
                      ? "border-foreground bg-foreground text-background"
                      : "border-input bg-background hover:border-foreground",
                    unavailable && "text-muted-foreground line-through"
                  )}
                >
                  {value.label} · {formatMoney(priceOf(product, value.label))}
                  {unavailable ? (
                    <span className="sr-only">, sold out</span>
                  ) : null}
                </span>
              </label>
            )
          })}
        </fieldset>
      ) : null}
    </div>
  )
}

/* ---------------------------------------------------------------- summary */

function routineMessage(choices: Choice[]) {
  const missing = steps.filter((_, index) => typeof choices[index] !== "object")
  if (missing.length === 0)
    return `All three steps chosen: ${PERCENT}% off the routine.`
  const words = missing.map((step) => step.name.toLowerCase())
  const names =
    words.length > 1
      ? `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`
      : words[0]
  return `Choose a product for ${names} to take ${PERCENT}% off the whole routine.`
}

function Summary({
  choices,
  quote,
  onAdd,
}: {
  choices: Choice[]
  quote: BundleQuote
  onAdd: () => void
}) {
  const { status, run } = useAddStatus()
  const chosenCount = choices.filter(
    (choice) => typeof choice === "object"
  ).length

  return (
    <aside
      data-slot="bundle-tray"
      aria-label="Your routine"
      className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-3 border-t bg-background px-4 pt-3 pb-4 shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.18)] lg:sticky lg:top-6 lg:bottom-auto lg:self-start lg:rounded-lg lg:border lg:p-5 lg:shadow-none"
    >
      <h2 className="hidden text-sm font-medium lg:block">
        Your evening routine
      </h2>
      <ul className="hidden flex-col gap-2.5 text-sm lg:flex">
        {steps.map((step, index) => {
          const choice = choices[index]
          return (
            <li
              key={step.id}
              className="flex items-baseline justify-between gap-3"
            >
              <span className="flex min-w-0 flex-col">
                <span className="text-xs text-muted-foreground">
                  {index + 1}. {step.name}
                </span>
                <span className="truncate">
                  {typeof choice === "object"
                    ? `${choice.product.title}, ${choice.size}`
                    : choice === "skipped"
                      ? "Skipped"
                      : "Not chosen yet"}
                </span>
              </span>
              <span className="shrink-0 tabular-nums">
                {typeof choice === "object"
                  ? formatMoney(priceOf(choice.product, choice.size))
                  : "—"}
              </span>
            </li>
          )
        })}
      </ul>
      <p
        data-slot="bundle-message"
        aria-live="polite"
        className="text-sm text-pretty lg:border-t lg:pt-3"
      >
        {routineMessage(choices)}
      </p>
      <dl className="hidden flex-col gap-1.5 text-sm tabular-nums lg:flex">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">{itemCount(chosenCount)}</dt>
          <dd>{formatMoney(quote.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Routine saving ({PERCENT}%)</dt>
          <dd className={cn(quote.discount > 0 && "text-destructive")}>
            {quote.discount > 0 ? `−${formatMoney(quote.discount)}` : "—"}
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
          addedLabel="Routine added"
          aria-disabled={chosenCount === 0 || undefined}
          label={
            chosenCount === 0
              ? "Choose a product"
              : chosenCount === steps.length
                ? `Add routine · ${formatMoney(quote.total)}`
                : `Add ${itemCount(chosenCount)} · ${formatMoney(quote.total)}`
          }
          onClick={() => {
            if (chosenCount === 0) return
            run(onAdd)
          }}
        />
      </div>
    </aside>
  )
}

/* ---------------------------------------------------------------- builder */

function RoutineBuilder({
  onAdd,
}: {
  onAdd: (
    chosen: { product: Product; size: string }[],
    quote: BundleQuote
  ) => void
}) {
  const reducedMotion = useReducedMotion()
  const [current, setCurrent] = React.useState(0)
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const [choices, setChoices] = React.useState<Choice[]>(
    steps.map(() => undefined)
  )
  const [nudge, setNudge] = React.useState(false)
  // Focus moves to the new step's heading only after the shopper changed
  // step, never on first render. A callback ref, because with mode="wait"
  // the new heading mounts only once the old step has animated out.
  const moved = React.useRef(false)
  const focusHeading = React.useCallback((node: HTMLHeadingElement | null) => {
    if (node && moved.current) {
      moved.current = false
      node.focus()
    }
  }, [])

  const step = steps[current]!
  const choice = choices[current]
  const chosen = choices.flatMap((item) =>
    typeof item === "object" ? [item] : []
  )
  const complete = chosen.length === steps.length
  const quote = quoteBundle(
    roundCents(
      chosen.reduce(
        (total, item) => total + priceOf(item.product, item.size),
        0
      )
    ),
    complete ? PERCENT : 0
  )

  const go = (index: number) => {
    if (index === current) return
    setNudge(false)
    setDirection(index > current ? 1 : -1)
    moved.current = true
    setCurrent(index)
  }

  const choose = (next: Choice) => {
    setNudge(false)
    setChoices((all) =>
      all.map((item, index) => (index === current ? next : item))
    )
  }

  const isLast = current === steps.length - 1
  const nextStep = steps[current + 1]

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-6 pb-44 md:px-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12 lg:pt-10 lg:pb-10">
      <section
        data-slot="bundle-builder"
        aria-labelledby="routine-title"
        className="flex min-w-0 flex-col gap-6"
      >
        <div className="flex flex-col gap-2">
          <h1 id="routine-title" className="font-serif text-3xl">
            Build your evening routine
          </h1>
          <p className="max-w-prose text-sm text-pretty text-muted-foreground">
            Three steps, one product each. Choose all three and the routine is{" "}
            {PERCENT}% off; skip a step and the rest are at their usual price.
          </p>
        </div>

        <StepNav current={current} choices={choices} onGo={go} />

        <div className="relative overflow-hidden">
          <AnimatePresence initial={false} mode="wait" custom={direction}>
            <motion.div
              key={step.id}
              data-slot="routine-step"
              custom={direction}
              variants={{
                enter: (from: 1 | -1) => ({ x: from * 24, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (from: 1 | -1) => ({ x: from * -24, opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={
                reducedMotion
                  ? { duration: duration.fast }
                  : { duration: duration.base, ease: ease.inOut }
              }
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1">
                <h2
                  ref={focusHeading}
                  tabIndex={-1}
                  className="text-lg font-medium outline-none"
                >
                  <span className="text-muted-foreground">
                    Step {current + 1} of {steps.length}:
                  </span>{" "}
                  {step.name}
                </h2>
                <p className="text-sm text-pretty text-muted-foreground">
                  {step.intro}
                </p>
              </div>
              <fieldset className="flex flex-col gap-3">
                <legend className="sr-only">{step.name} product</legend>
                {step.products.map((product) => (
                  <ProductChoice
                    key={product.id}
                    product={product}
                    stepId={step.id}
                    choice={choice}
                    onChoose={choose}
                  />
                ))}
              </fieldset>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {current > 0 ? (
            <Button
              variant="outline"
              className="h-11"
              onClick={() => go(current - 1)}
            >
              Back
            </Button>
          ) : null}
          <Button
            variant="ghost"
            className="h-11"
            aria-pressed={choice === "skipped"}
            onClick={() => {
              choose(choice === "skipped" ? undefined : "skipped")
            }}
          >
            {choice === "skipped" ? "Skipped · undo" : "Skip this step"}
          </Button>
          {!isLast && nextStep ? (
            <Button
              className="ml-auto h-11"
              onClick={() => {
                if (choice === undefined) {
                  setNudge(true)
                  return
                }
                go(current + 1)
              }}
            >
              Next: {nextStep.name}
            </Button>
          ) : null}
        </div>
        <p role="status" className="-mt-3 min-h-5 text-sm text-destructive">
          {nudge ? "Choose a product, or skip this step." : ""}
        </p>
      </section>

      <Summary
        choices={choices}
        quote={quote}
        onAdd={() => {
          onAdd(chosen, quote)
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
        links={["Face", "Body", "Bath & Hand", "Routines"]}
        count={count}
        announcement={announcement}
      />
      <RoutineBuilder
        onAdd={(chosen, quote) => {
          const total = count + chosen.length
          setCount(total)
          setAnnouncement(
            `Added ${chosen.map((item) => `${item.product.title}, ${item.size}`).join("; ")} for ${formatMoney(quote.total)}${quote.discount > 0 ? `, saving ${formatMoney(quote.discount)}` : ""}. Your bag has ${itemCount(total)}.`
          )
        }}
      />
    </>
  )
}
