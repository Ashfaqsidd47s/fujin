"use client"

import * as React from "react"
import { CheckIcon, PercentIcon, TruckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { PreviewCanvas, PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

import {
  CartStatus,
  CompactLines,
  MiniCart,
  productById,
  useShippingCart,
} from "./shipping-cart"

const store = stores.tech

type Milestone = {
  at: number
  label: string
  /** How the reward reads inside a sentence. */
  reward: string
  percent?: number
}

const milestones: Milestone[] = [
  { at: 100, label: "Free shipping", reward: "free shipping" },
  { at: 250, label: "10% off", reward: "10% off your order", percent: 10 },
  { at: 400, label: "15% off", reward: "15% off your order", percent: 15 },
]

const SHIPPING_FEE = 12

const initialLines = [
  createLine(productById(store, "tech-cell-power-bank"), 1, { Finish: "Oak" }),
  createLine(productById(store, "tech-felt-desk-mat"), 1, {
    Size: "80 × 30 cm",
    Colour: "Charcoal",
  }),
]

function rewardsFor(subtotal: number) {
  const shipping = subtotal >= (milestones[0]?.at ?? 0)
  const percent = milestones.reduce(
    (best, milestone) =>
      subtotal >= milestone.at && milestone.percent ? milestone.percent : best,
    0
  )
  const discount = Math.round(subtotal * percent) / 100
  return { shipping, percent, discount }
}

/* One sentence: what is already yours, then exactly how far the next is. */
function describe(subtotal: number) {
  const { shipping, percent } = rewardsFor(subtotal)
  const next = milestones.find((milestone) => subtotal < milestone.at)
  const unlocked = [shipping && "Free shipping", percent && `${percent}% off`]
    .filter(Boolean)
    .join(" and ")
  if (!next) return `${unlocked} applied to your order.`
  const ask = `Spend ${formatMoney(next.at - subtotal)} more for ${next.reward}.`
  return unlocked ? `${unlocked} unlocked. ${ask}` : ask
}

/*
 * Wonder-style tiered meter. Each reward owns a segment whose width is its
 * share of the top threshold, so the distance between rewards is honest;
 * each segment fills only across its own price range. The sentence and the
 * list carry the meaning; the track is decoration for sighted shoppers.
 */
function MilestonesBar({ subtotal }: { subtotal: number }) {
  const columns = milestones
    .map((milestone, index) => {
      const start = milestones[index - 1]?.at ?? 0
      return `${milestone.at - start}fr`
    })
    .join(" ")

  return (
    <div data-slot="free-shipping-bar" className="flex flex-col">
      <p
        data-slot="free-shipping-bar-message"
        className="min-h-10 text-sm text-pretty"
      >
        {describe(subtotal)}
      </p>

      <div
        aria-hidden
        data-slot="free-shipping-bar-track"
        className="mt-3 grid gap-1"
        style={{ gridTemplateColumns: columns }}
      >
        {milestones.map((milestone, index) => {
          const start = milestones[index - 1]?.at ?? 0
          const progress = Math.min(
            Math.max((subtotal - start) / (milestone.at - start), 0),
            1
          )
          return (
            <div
              key={milestone.at}
              className="h-1.5 overflow-hidden rounded-full bg-muted"
            >
              <div
                data-slot="free-shipping-bar-fill"
                className="ease-out-quint h-full rounded-full bg-primary transition-transform duration-500 motion-reduce:transition-none"
                style={{ transform: `translateX(${(progress - 1) * 100}%)` }}
              />
            </div>
          )
        })}
      </div>

      <ol
        data-slot="free-shipping-bar-milestones"
        aria-label="Rewards"
        className="mt-2.5 grid gap-1"
        style={{ gridTemplateColumns: columns }}
      >
        {milestones.map((milestone) => {
          const reached = subtotal >= milestone.at
          const Icon = milestone.percent ? PercentIcon : TruckIcon
          return (
            <li
              key={milestone.at}
              data-slot="free-shipping-bar-milestone"
              data-reached={reached || undefined}
              className="flex min-w-0 flex-col items-end text-right"
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-6 items-center justify-center rounded-full border transition-colors duration-250",
                  reached
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground"
                )}
              >
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={reached ? "reached" : "pending"}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ duration: duration.base, ease: ease.out }}
                  >
                    {reached ? (
                      <CheckIcon className="size-3.5" />
                    ) : (
                      <Icon className="size-3.5" />
                    )}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span
                className={cn(
                  "mt-1.5 text-xs leading-4 font-medium transition-colors",
                  reached ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {milestone.label}
              </span>
              <span className="text-xs leading-4 text-muted-foreground tabular-nums">
                {formatMoney(milestone.at)}
                <span className="sr-only">
                  {reached ? ", unlocked" : ", not reached yet"}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Totals({ subtotal }: { subtotal: number }) {
  const { shipping, percent, discount } = rewardsFor(subtotal)
  const total = subtotal - discount + (shipping ? 0 : SHIPPING_FEE)
  const notes = [
    percent ? `${percent}% off (−${formatMoney(discount)})` : null,
    shipping ? "free shipping" : `${formatMoney(SHIPPING_FEE)} shipping`,
  ].filter(Boolean)

  return (
    <div data-slot="cart-totals">
      <div className="flex items-baseline justify-between text-sm">
        <span>Total</span>
        <span className="font-medium tabular-nums">{formatMoney(total)}</span>
      </div>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Includes {notes.join(" and ")}.
      </p>
    </div>
  )
}

export default function Preview() {
  const cart = useShippingCart(initialLines, describe)

  return (
    <PreviewCanvas className="gap-3 py-4 md:py-5">
      <MiniCart
        count={cart.count}
        bar={<MilestonesBar subtotal={cart.subtotal} />}
        footer={<Totals subtotal={cart.subtotal} />}
      >
        <CompactLines
          lines={cart.lines}
          onQuantityChange={cart.changeQuantity}
        />
      </MiniCart>
      <CartStatus message={cart.status} />
      <PreviewHint>
        Raise the power bank to three for 10% off, then keep adding past $400
        for 15%.
      </PreviewHint>
    </PreviewCanvas>
  )
}
