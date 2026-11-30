"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { createLine, type CartLine } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/fujin/ui/native-select"

import {
  CartPageTitle,
  CartStatus,
  CheckoutLink,
  EmptyCartPage,
  LineThumb,
  linkClassName,
  preventNavigation,
  QuantityStepper,
  refocus,
  RemoveButton,
  RemovedRow,
  StoreHeader,
  SummaryRow,
} from "./parts"
import {
  ShippingEstimator,
  useShippingEstimate,
  type ShippingEstimate,
} from "./shipping-estimator"
import {
  productById,
  rowKey,
  useCartPage,
  type PageLine,
} from "./use-cart-page"

const store = stores.food

/* A kilo bag is not four times the price of 250 g; the size sets the price. */
const sizePrices: Record<string, Record<string, number>> = {
  "food-huila-pink-bourbon": { "250 g": 24, "1 kg": 84 },
  "food-hearth-espresso": { "250 g": 21, "1 kg": 72 },
  "food-buckwheat-granola": { "350 g": 14, "700 g": 25 },
}

function unitPrice(line: CartLine) {
  const size = line.options.Size
  return (size && sizePrices[line.product.id]?.[size]) || line.product.price
}

const huila = productById(store, "food-huila-pink-bourbon")
const initialLines = [
  createLine(huila, 2, { Size: "250 g", Grind: "Filter" }),
  createLine(huila, 1, { Size: "250 g", Grind: "Whole bean" }),
  createLine(productById(store, "food-hearth-espresso"), 1, {
    Size: "1 kg",
    Grind: "Espresso",
  }),
]

function OptionSelect({
  line,
  name,
  onChange,
}: {
  line: PageLine
  name: string
  onChange: (line: PageLine, name: string, value: string) => void
}) {
  const option = line.product.options.find((item) => item.name === name)
  if (!option || option.values.length < 2) return null

  return (
    <Field className="w-auto min-w-28 flex-1 gap-1.5 sm:w-36 sm:flex-none">
      <FieldLabel className="text-xs font-normal text-muted-foreground">
        {name}
        <span className="sr-only"> for {line.product.title}</span>
      </FieldLabel>
      <NativeSelect
        size="sm"
        name={name}
        value={line.options[name]}
        onChange={(event) => onChange(line, name, event.currentTarget.value)}
      >
        {option.values.map((value) => {
          const soldOut = value.available === false
          const price = sizePrices[line.product.id]?.[value.label]
          return (
            <NativeSelectOption
              key={value.label}
              value={value.label}
              disabled={soldOut}
            >
              {value.label}
              {soldOut
                ? " (sold out)"
                : name === "Size" && price
                  ? ` · ${formatMoney(price)}`
                  : ""}
            </NativeSelectOption>
          )
        })}
      </NativeSelect>
    </Field>
  )
}

function EditableLine({
  line,
  highlight,
  onOptionChange,
  onQuantityChange,
  onRemove,
}: {
  line: PageLine
  /** Bumped when another line merged into this one, to point at it. */
  highlight: number | null
  onOptionChange: (line: PageLine, name: string, value: string) => void
  onQuantityChange: (line: CartLine, quantity: number) => void
  onRemove: (line: CartLine) => void
}) {
  const unit = unitPrice(line)
  const total = unit * line.quantity

  return (
    <div
      data-slot="cart-line"
      data-line-id={line.id}
      className="relative flex gap-4 py-5"
    >
      {highlight !== null ? (
        <motion.span
          key={highlight}
          aria-hidden
          className="absolute -inset-x-3 inset-y-1.5 rounded-lg bg-accent"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ delay: 0.3, duration: 1.2, ease: ease.out }}
        />
      ) : null}
      <LineThumb line={line} sizes="80px" className="relative w-20" />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <a
            href="#"
            onClick={preventNavigation}
            className={`${linkClassName} font-medium`}
          >
            {line.product.title}
          </a>
          {/* The new total fades in, so a price change is noticed. */}
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={total}
              data-slot="cart-line-price"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: duration.fast, ease: ease.out }}
              className="font-medium tabular-nums"
            >
              {formatMoney(total)}
            </motion.span>
          </AnimatePresence>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
          {formatMoney(unit)} each
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-x-3 gap-y-3">
          {Object.keys(line.options).map((name) => (
            <OptionSelect
              key={name}
              line={line}
              name={name}
              onChange={onOptionChange}
            />
          ))}
          <div className="flex items-center gap-3">
            <QuantityStepper
              line={line}
              onChange={(quantity) => onQuantityChange(line, quantity)}
            />
            <RemoveButton line={line} onRemove={onRemove} className="px-1" />
          </div>
        </div>
      </div>
    </div>
  )
}

function Summary({
  subtotal,
  estimate,
}: {
  subtotal: number
  estimate: ShippingEstimate
}) {
  const shipping = estimate.rate?.price
  const total = subtotal + (shipping ?? 0)

  return (
    <section
      data-slot="cart-summary"
      aria-label="Order summary"
      className="rounded-xl bg-muted/50 p-5"
    >
      <dl className="flex flex-col gap-2.5">
        <SummaryRow label="Subtotal" value={formatMoney(subtotal)} />
        <SummaryRow
          label={
            estimate.rate ? `Shipping · ${estimate.rate.name}` : "Shipping"
          }
          value={
            shipping === undefined
              ? "Estimate below"
              : shipping === 0
                ? "Free"
                : formatMoney(shipping)
          }
          muted={shipping === undefined}
        />
        <SummaryRow
          label={estimate.rate ? "Estimated total" : "Total before shipping"}
          value={formatMoney(total)}
          strong
          className="mt-1 border-t pt-3"
        />
      </dl>
      <p className="mt-1.5 text-xs text-muted-foreground">
        Tax is calculated at checkout.
      </p>
      <CheckoutLink className="mt-4" />
    </section>
  )
}

function EditableCartPage() {
  const cart = useCartPage(initialLines, { unitPrice })
  const estimate = useShippingEstimate(cart.subtotal)
  const [estimatorStatus, setEstimatorStatus] = React.useState("")
  const [highlight, setHighlight] = React.useState<{
    id: string
    n: number
  } | null>(null)
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const empty = cart.lines.length === 0

  const changeOption = (line: PageLine, name: string, value: string) => {
    const { mergedInto } = cart.changeOption(line, name, value)
    if (!mergedInto) return
    // The edited row is gone; point at, and move focus to, the one it joined.
    setHighlight((current) => ({ id: mergedInto, n: (current?.n ?? 0) + 1 }))
    requestAnimationFrame(() => {
      listRef.current
        ?.querySelector<HTMLSelectElement>(
          `[data-line-id="${CSS.escape(mergedInto)}"] select[name="${name}"]`
        )
        ?.focus()
    })
  }

  const undo = () => {
    const id = cart.removed?.id ?? null
    cart.undo()
    refocus(listRef.current, id, titleRef.current)
  }
  const dismiss = () => {
    cart.dismissUndo()
    refocus(listRef.current, null, titleRef.current)
  }

  return (
    <div className="min-h-svh bg-background">
      <StoreHeader store={store} count={cart.count} />
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">
        <CartPageTitle count={cart.count} titleRef={titleRef} />
        <CartStatus message={cart.status} />
        <CartStatus message={estimatorStatus} />

        <div className="mt-6 grid gap-8 md:mt-8 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-12">
          <div ref={listRef} data-slot="cart-page">
            <ul data-slot="cart-lines" className="divide-y border-y">
              <AnimatePresence initial={false}>
                {cart.rows.map((row) => (
                  <motion.li
                    key={rowKey(row)}
                    layout="position"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      layout: spring.soft,
                      opacity: { duration: duration.base, ease: ease.out },
                    }}
                  >
                    {row.kind === "removed" ? (
                      <RemovedRow
                        line={row.line}
                        onUndo={undo}
                        onDismiss={dismiss}
                        className="my-3"
                      />
                    ) : (
                      <EditableLine
                        line={row.line}
                        highlight={
                          highlight?.id === row.line.id ? highlight.n : null
                        }
                        onOptionChange={changeOption}
                        onQuantityChange={cart.changeQuantity}
                        onRemove={cart.remove}
                      />
                    )}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {empty ? <EmptyCartPage store={store} /> : null}
            <PreviewHint className="mx-0 mt-6 w-fit text-left">
              Change the second bag&apos;s grind to Filter: the two lines
              combine. Then get rates for ZIP 97214.
            </PreviewHint>
          </div>

          {empty ? null : (
            <div className="flex flex-col gap-4 lg:sticky lg:top-6">
              <Summary subtotal={cart.subtotal} estimate={estimate} />
              <ShippingEstimator
                estimate={estimate}
                onAnnounce={setEstimatorStatus}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default function Preview() {
  return <EditableCartPage />
}
