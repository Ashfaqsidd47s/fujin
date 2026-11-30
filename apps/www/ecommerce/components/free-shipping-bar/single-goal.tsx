"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { PreviewCanvas, PreviewHint } from "@/ecommerce/ui/preview"

import {
  CartStatus,
  CompactLines,
  MiniCart,
  productById,
  SubtotalRow,
  useShippingCart,
} from "./shipping-cart"

const store = stores.food
const GOAL = 60

const initialLines = [
  createLine(productById(store, "food-huila-pink-bourbon"), 1, {
    Size: "250 g",
    Grind: "Filter",
  }),
  createLine(productById(store, "food-smoked-juniper-black-tea"), 1),
]

function describe(subtotal: number) {
  const remaining = GOAL - subtotal
  return remaining > 0
    ? `You are ${formatMoney(remaining)} away from free shipping.`
    : "Your order ships free."
}

/*
 * One goal, one sentence, one track. The sentence carries the meaning (and
 * is what changes are announced with), so the track is hidden from
 * assistive tech. The fill is a full-width bar slid in from the left with
 * translateX: a transform, so it never triggers layout, and unlike scaleX it
 * keeps the rounded leading edge round at every width.
 */
function FreeShippingBar({
  subtotal,
  goal,
}: {
  subtotal: number
  goal: number
}) {
  const progress = Math.min(subtotal / goal, 1)
  const remaining = goal - subtotal

  return (
    <div data-slot="free-shipping-bar" className="flex flex-col gap-2.5">
      <p data-slot="free-shipping-bar-message" className="text-sm text-pretty">
        {remaining > 0 ? (
          <>
            You are{" "}
            <span className="font-medium tabular-nums">
              {formatMoney(remaining)}
            </span>{" "}
            away from free shipping
          </>
        ) : (
          "Your order ships free"
        )}
      </p>
      <div
        aria-hidden
        data-slot="free-shipping-bar-track"
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          data-slot="free-shipping-bar-fill"
          className="ease-out-quint h-full rounded-full bg-primary transition-transform duration-500 motion-reduce:transition-none"
          style={{ transform: `translateX(${(progress - 1) * 100}%)` }}
        />
      </div>
      <p
        aria-hidden
        className="flex justify-between text-xs text-muted-foreground tabular-nums"
      >
        <span>{formatMoney(subtotal)}</span>
        <span>Free shipping at {formatMoney(goal)}</span>
      </p>
    </div>
  )
}

export default function Preview() {
  const cart = useShippingCart(initialLines, describe)

  return (
    <PreviewCanvas className="gap-3 py-4 md:py-5">
      <MiniCart
        title="Your basket"
        count={cart.count}
        bar={<FreeShippingBar subtotal={cart.subtotal} goal={GOAL} />}
        footer={<SubtotalRow amount={cart.subtotal} />}
      >
        <CompactLines
          lines={cart.lines}
          onQuantityChange={cart.changeQuantity}
        />
      </MiniCart>
      <CartStatus message={cart.status} />
      <PreviewHint>
        Change a quantity: the bar slides to the new total and the amount left
        updates.
      </PreviewHint>
    </PreviewCanvas>
  )
}
