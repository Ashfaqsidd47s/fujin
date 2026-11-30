"use client"

import * as React from "react"
import { CheckIcon, SearchXIcon, ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease, spring, stagger } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/registry/fujin/ui/button"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/fujin/ui/native-select"

const store = stores.tech

function byHandle(handle: string): Product {
  const product = store.products.find((item) => item.handle === handle)
  if (!product) throw new Error(`No product "${handle}" in ${store.name}`)
  return product
}

type Use = {
  value: string
  label: string
  /** Product handle -> why it fits this use, from the product's own copy. */
  picks: Record<string, string>
}

type Interest = { value: string; label: string; browse: string; uses: Use[] }

/*
 * The finder's whole knowledge: interests, the uses under each, and which
 * products suit each use and why. Each menu only offers what the one before
 * it allows, so every path ends on real products or an honest "nothing".
 */
const interests: Interest[] = [
  {
    value: "listening",
    label: "Listening",
    browse: "headphones and speakers",
    uses: [
      {
        value: "commute",
        label: "On the commute",
        picks: {
          "h1-wireless-headphones":
            "Adaptive noise cancelling and 30 hours on a charge.",
          "e1-wireless-earbuds":
            "Noise cancelling with wind reduction, in a case that fits a pocket.",
        },
      },
      {
        value: "training",
        label: "Running and training",
        picks: {
          "e1-wireless-earbuds":
            "IPX4 sweat resistance and a fit that stays put on a run.",
        },
      },
      {
        value: "music",
        label: "Making music",
        picks: {
          "s2-studio-headphones":
            "Tuned flat from 20 Hz to 20 kHz, with zero-latency wired use.",
        },
      },
      {
        value: "room",
        label: "Filling a room",
        picks: {
          "orb-speaker": "360° sound that re-tunes itself to the walls.",
        },
      },
    ],
  },
  {
    value: "desk",
    label: "A better desk",
    browse: "desk gear",
    uses: [
      {
        value: "typing",
        label: "Typing all day",
        picks: {
          "k65-mechanical-keyboard":
            "Gasket-mounted with factory-lubed switches and PBT keycaps.",
        },
      },
      {
        value: "pointing",
        label: "Pointing and scrolling",
        picks: {
          "m1-ergonomic-mouse":
            "Shaped for a relaxed hand, with a side wheel for scrolling across.",
          "merino-felt-desk-mat": "Dense enough to use as a mouse surface.",
        },
      },
      {
        value: "late",
        label: "Working late",
        picks: {
          "arm-desk-lamp":
            "Flicker-free 2,700 K light that dims smoothly to 5%.",
        },
      },
      {
        value: "quiet",
        label: "A quieter setup",
        picks: {
          "k65-mechanical-keyboard":
            "Two layers of foam for a deep, quiet sound without modding.",
          "merino-felt-desk-mat":
            "Pressed felt that softens the sound of typing.",
        },
      },
    ],
  },
  {
    value: "outdoors",
    label: "Days out",
    browse: "watches and power",
    uses: [
      {
        value: "hiking",
        label: "Hiking and mapping",
        picks: {
          "w1-field-watch": "Dual-frequency GPS with offline topographic maps.",
          "cell-10k-power-bank": "Charges a phone about twice between huts.",
        },
      },
      {
        value: "travel",
        label: "Long travel days",
        picks: {
          "cell-10k-power-bank": "10,000 mAh with 30 W USB-C in and out.",
          "h1-wireless-headphones":
            "30 hours with noise cancelling on, and five minutes' charge for two hours.",
        },
      },
      {
        value: "fitness",
        label: "Tracking training",
        picks: {
          "w1-field-watch":
            "Heart rate, SpO2 and skin temperature, for four days.",
          "e1-wireless-earbuds": "Sweat-resistant, and light enough to forget.",
        },
      },
    ],
  },
]

const budgets = [
  {
    value: "under-100",
    label: "Under $100",
    phrase: "under $100",
    min: 0,
    max: 99.99,
  },
  {
    value: "100-300",
    label: "$100 to $300",
    phrase: "between $100 and $300",
    min: 100,
    max: 300,
  },
  {
    value: "over-300",
    label: "Over $300",
    phrase: "over $300",
    min: 300.01,
    max: Infinity,
  },
]

type Match = { product: Product; why: string }

function matchesFor(
  interestValue: string,
  useValue: string,
  budgetValue: string
) {
  const interest = interests.find((item) => item.value === interestValue)
  const uses = interest
    ? useValue
      ? interest.uses.filter((use) => use.value === useValue)
      : interest.uses
    : []
  const budget = budgets.find((item) => item.value === budgetValue)
  const seen = new Map<string, Match>()
  for (const use of uses) {
    for (const [handle, why] of Object.entries(use.picks)) {
      const product = byHandle(handle)
      if (budget && (product.price < budget.min || product.price > budget.max))
        continue
      if (!seen.has(handle)) seen.set(handle, { product, why })
    }
  }
  // In stock first, then by price: the cheapest thing that does the job leads.
  return [...seen.values()].sort(
    (a, b) =>
      Number(a.product.inventory <= 0) - Number(b.product.inventory <= 0) ||
      a.product.price - b.product.price
  )
}

function ResultCard({
  match,
  added,
  onAdd,
}: {
  match: Match
  added: boolean
  onAdd: () => void
}) {
  const { product, why } = match
  const soldOut = product.inventory <= 0
  return (
    <article data-slot="finder-result" className="flex h-full flex-col gap-3">
      <div className="relative overflow-hidden rounded-md bg-muted">
        {product.images[0] ? (
          <StoreImage
            image={product.images[0]}
            ratio={1}
            sizes="(min-width: 1024px) 280px, (min-width: 768px) 30vw, 46vw"
            className={cn(soldOut && "opacity-70")}
          />
        ) : null}
        {soldOut ? (
          <span className="absolute top-3 left-3 inline-flex h-6 items-center rounded-full bg-background px-2.5 text-[0.6875rem] font-medium">
            Sold out
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1 text-sm">
        <h3 className="font-medium">{product.title}</h3>
        <Price price={product.price} />
        <p className="text-muted-foreground">{why}</p>
      </div>
      {soldOut ? (
        <p className="flex h-10 items-center justify-center rounded-md bg-muted text-sm text-muted-foreground">
          Sold out
        </p>
      ) : (
        <Button
          variant={added ? "secondary" : "default"}
          className="h-10"
          aria-label={`${added ? "Added" : "Add to bag"}, ${product.title}`}
          onClick={onAdd}
        >
          {added ? <CheckIcon aria-hidden /> : null}
          {added ? "Added" : "Add to bag"}
        </Button>
      )}
    </article>
  )
}

function Finder({ onAdd }: { onAdd: (product: Product) => void }) {
  const reducedMotion = useReducedMotion()
  const [interest, setInterest] = React.useState("")
  const [use, setUse] = React.useState("")
  const [budget, setBudget] = React.useState("")
  const [added, setAdded] = React.useState<string[]>([])

  const chosenInterest = interests.find((item) => item.value === interest)
  const chosenUse = chosenInterest?.uses.find((item) => item.value === use)
  const chosenBudget = budgets.find((item) => item.value === budget)
  const matches = interest ? matchesFor(interest, use, budget) : []
  // What the same choices would find with no budget: the honest fallback.
  const withoutBudget = interest && budget ? matchesFor(interest, use, "") : []

  const countLabel = !interest
    ? ""
    : matches.length === 0
      ? "No matches"
      : `${matches.length} ${matches.length === 1 ? "match" : "matches"}`

  return (
    <div className="flex flex-col gap-8">
      <div
        data-slot="finder-menus"
        className="grid gap-4 rounded-xl bg-muted/60 p-4 md:grid-cols-3 md:gap-5 md:p-6"
      >
        <Field>
          <FieldLabel>1. I&rsquo;m into</FieldLabel>
          <NativeSelect
            value={interest}
            onChange={(event) => {
              // A new interest makes the uses below it meaningless.
              setInterest(event.target.value)
              setUse("")
            }}
            className="[&_select]:h-11"
          >
            <NativeSelectOption value="">Choose one</NativeSelectOption>
            {interests.map((item) => (
              <NativeSelectOption key={item.value} value={item.value}>
                {item.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field disabled={!interest}>
          <FieldLabel>2. How I&rsquo;ll use it</FieldLabel>
          <NativeSelect
            value={use}
            disabled={!interest}
            onChange={(event) => setUse(event.target.value)}
            className="[&_select]:h-11"
          >
            <NativeSelectOption value="">
              {interest ? "Any use" : "Choose 1 first"}
            </NativeSelectOption>
            {chosenInterest?.uses.map((item) => (
              <NativeSelectOption key={item.value} value={item.value}>
                {item.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field disabled={!interest}>
          <FieldLabel>3. My budget</FieldLabel>
          <NativeSelect
            value={budget}
            disabled={!interest}
            onChange={(event) => setBudget(event.target.value)}
            className="[&_select]:h-11"
          >
            <NativeSelectOption value="">
              {interest ? "Any budget" : "Choose 1 first"}
            </NativeSelectOption>
            {budgets.map((item) => {
              // Each budget says up front how many it leaves, so "none"
              // is never a surprise after choosing it.
              const count = interest
                ? matchesFor(interest, use, item.value).length
                : null
              return (
                <NativeSelectOption key={item.value} value={item.value}>
                  {item.label}
                  {count === null
                    ? ""
                    : count === 0
                      ? " (none)"
                      : ` (${count})`}
                </NativeSelectOption>
              )
            })}
          </NativeSelect>
        </Field>
      </div>

      <section aria-labelledby="finder-results" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2
            id="finder-results"
            className="text-lg font-semibold tracking-tight"
          >
            {chosenInterest
              ? [chosenInterest.label, chosenUse?.label, chosenBudget?.label]
                  .filter(Boolean)
                  .join(" · ")
              : "Your matches"}
          </h2>
          <p
            role="status"
            data-slot="finder-count"
            className="text-sm text-muted-foreground"
          >
            {countLabel}
          </p>
        </div>

        {!interest ? (
          <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
            Start with what you are into. Each choice narrows the next, and the
            matches appear here as you go.
          </p>
        ) : matches.length === 0 ? (
          <div
            data-slot="finder-empty"
            className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-6 text-sm"
          >
            <SearchXIcon aria-hidden className="size-5 text-muted-foreground" />
            <p>
              Nothing for &ldquo;{chosenUse?.label ?? chosenInterest?.label}
              &rdquo; {chosenBudget?.phrase}.{" "}
              {withoutBudget[0] ? (
                <span className="text-muted-foreground">
                  The closest is the {withoutBudget[0].product.title} at{" "}
                  {formatMoney(withoutBudget[0].product.price)}.
                </span>
              ) : null}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setBudget("")}>
                Show any budget
              </Button>
              <a
                href="#"
                onClick={(event) => event.preventDefault()}
                className={buttonVariants({ variant: "ghost" })}
              >
                Browse all {chosenInterest?.browse}
              </a>
            </div>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
            <AnimatePresence initial={false} mode="popLayout">
              {matches.map((match, index) => (
                <motion.li
                  key={match.product.id}
                  layout={reducedMotion ? false : "position"}
                  initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    transition: { duration: duration.fast, ease: ease.in },
                  }}
                  transition={{
                    layout: spring.soft,
                    default: {
                      duration: duration.base,
                      ease: ease.out,
                      delay: index * stagger,
                    },
                  }}
                >
                  <ResultCard
                    match={match}
                    added={added.includes(match.product.id)}
                    onAdd={() => {
                      if (added.includes(match.product.id)) return
                      onAdd(match.product)
                      setAdded((current) => [...current, match.product.id])
                    }}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>
    </div>
  )
}

export default function Preview() {
  const [bag, setBag] = React.useState(0)
  const [message, setMessage] = React.useState("")

  return (
    <div className="min-h-svh bg-background">
      <header className="flex h-14 items-center justify-between border-b px-4 md:h-16 md:px-8">
        <span className="text-lg font-semibold tracking-[0.2em] uppercase md:text-xl">
          {store.name}
        </span>
        <span aria-hidden className="hidden gap-7 text-sm lg:flex">
          {["Listen", "Work", "Wear", "Power", "Support"].map((link) => (
            <span key={link}>{link}</span>
          ))}
        </span>
        <span className="relative inline-flex">
          <ShoppingBagIcon aria-hidden className="size-5" />
          <span className="sr-only">
            Bag, {bag} {bag === 1 ? "item" : "items"}
          </span>
          {bag > 0 ? (
            <motion.span
              key={bag}
              aria-hidden
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              transition={spring.snappy}
              className="absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
            >
              {bag}
            </motion.span>
          ) : null}
        </span>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">
        <div className="mb-6 flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Find your kit
          </h1>
          <p className="text-sm text-muted-foreground">
            Three choices, no quiz. Every match says why it is there.
          </p>
        </div>
        <Finder
          onAdd={(product) => {
            setBag((count) => count + 1)
            setMessage(`Added ${product.title} to your bag.`)
          }}
        />
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  )
}
