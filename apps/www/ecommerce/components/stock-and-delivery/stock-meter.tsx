"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

import {
  AddButton,
  defaultSelection,
  findProduct,
  OptionPicker,
  ProductShell,
  useDemoBag,
} from "./parts"

const store = stores.tech
const product = findProduct(store, "k65-mechanical-keyboard")

/** Above this many, the exact count stops being useful to a shopper. */
const SCALE = 20
/** At or below this many, the message turns urgent. */
const LOW = 5

// Shares of the product's stock per available variant, in catalogue order.
const SHARES = [0.6, 0.15, 0.22, 0.03, 0.12, 0.08]

function variantKey(selection: Record<string, string>, item: Product) {
  return item.options.map((option) => selection[option.name]).join(" / ")
}

/*
 * The demo catalogue holds stock per product, so this splits it across the
 * variants with fixed shares (largest remainder, so the parts add up to the
 * product's real total). Unavailable values hold none. A store reads each
 * variant's own inventory quantity instead.
 */
function stockByVariant(item: Product) {
  let combos: Record<string, string>[] = [{}]
  for (const option of item.options) {
    combos = combos.flatMap((combo) =>
      option.values.map((value) => ({ ...combo, [option.name]: value.label }))
    )
  }
  const available = combos.filter((combo) =>
    item.options.every(
      (option) =>
        option.values.find((value) => value.label === combo[option.name])
          ?.available !== false
    )
  )
  const shares = available.map((_, index) => SHARES[index % SHARES.length] ?? 0)
  const total = shares.reduce((sum, share) => sum + share, 0)
  const exact = shares.map((share) => (share / total) * item.inventory)
  const counts = exact.map(Math.floor)
  let left = item.inventory - counts.reduce((sum, count) => sum + count, 0)
  const byRemainder = exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder)
  for (const { index } of byRemainder) {
    if (left <= 0) break
    counts[index] = (counts[index] ?? 0) + 1
    left -= 1
  }
  const stock = new Map<string, number>()
  for (const combo of combos) stock.set(variantKey(combo, item), 0)
  available.forEach((combo, index) =>
    stock.set(variantKey(combo, item), counts[index] ?? 0)
  )
  return stock
}

const stock = stockByVariant(product)

function describe(count: number) {
  if (count === 0)
    return {
      level: "none",
      title: "Sold out",
      detail: "This combination is gone for now. Every other one ships today.",
    }
  if (count <= LOW)
    return {
      level: "low",
      title: `Only ${count} left`,
      detail: "Order by 3 pm and it leaves our Gothenburg warehouse today.",
    }
  if (count <= SCALE)
    return {
      level: "some",
      title: `${count} in stock`,
      detail: "Order by 3 pm and it leaves our Gothenburg warehouse today.",
    }
  return {
    level: "plenty",
    title: "In stock",
    detail: "Order by 3 pm and it leaves our Gothenburg warehouse today.",
  }
}

/*
 * The count is real (per variant) and the scale is fixed, so a short bar
 * always means few left. Above twenty the bar is simply full: "In stock" is
 * the honest message there, not a large number meant to impress.
 */
function StockMeter({ count }: { count: number }) {
  const { level, title, detail } = describe(count)
  const fraction = Math.min(count, SCALE) / SCALE

  return (
    <div data-slot="stock-meter" className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2.5">
        <span aria-hidden className="relative flex size-2.5 shrink-0">
          {level === "low" ? (
            // Three pulses when stock turns low, then still (under 5s).
            <span
              key={count}
              className="absolute inset-0 [animation:ping_1s_cubic-bezier(0,0,0.2,1)_3] rounded-full bg-warning opacity-75 motion-reduce:hidden"
            />
          ) : null}
          <span
            className={cn(
              "relative size-2.5 rounded-full transition-colors duration-150",
              level === "none" && "bg-muted-foreground/40",
              level === "low" && "bg-warning",
              (level === "some" || level === "plenty") && "bg-success"
            )}
          />
        </span>
        <div
          aria-live="polite"
          aria-atomic
          className="relative h-5 min-w-0 flex-1 overflow-hidden text-sm"
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.p
              key={title}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: duration.fast, ease: ease.out }}
              className="truncate font-medium"
            >
              {title}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
      <div
        role="meter"
        aria-label="Stock"
        aria-valuemin={0}
        aria-valuemax={SCALE}
        aria-valuenow={Math.min(count, SCALE)}
        aria-valuetext={title}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "ease-in-out-cubic h-full origin-left rounded-full transition-[transform,background-color] duration-400 motion-reduce:transition-none",
            level === "low" ? "bg-warning" : "bg-success"
          )}
          style={{ transform: `scaleX(${fraction})` }}
        />
      </div>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </div>
  )
}

export default function Preview() {
  const { cart, add } = useDemoBag()
  const [selection, setSelection] = React.useState(() =>
    defaultSelection(product)
  )
  const count = stock.get(variantKey(selection, product)) ?? 0

  return (
    <ProductShell
      store={store}
      product={product}
      links={["Headphones", "Speakers", "Desk", "Lighting", "Support"]}
      cart={cart}
      brandClassName="text-xl font-semibold tracking-tight"
    >
      <div className="flex flex-col gap-4">
        {product.options.map((option) => (
          <OptionPicker
            key={option.name}
            name={`stock-${option.name}`}
            option={option}
            value={selection[option.name] ?? ""}
            onValueChange={(value) =>
              setSelection((current) => ({ ...current, [option.name]: value }))
            }
          />
        ))}
      </div>
      <StockMeter count={count} />
      <AddButton
        label={count === 0 ? "Sold out" : "Add to bag"}
        disabled={count === 0}
        onAdd={() => add(`${product.title}, ${variantKey(selection, product)}`)}
      />
    </ProductShell>
  )
}
