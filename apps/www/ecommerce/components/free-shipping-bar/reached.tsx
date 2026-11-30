"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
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

const store = stores.beauty
const GOAL = 75

const initialLines = [
  createLine(productById(store, "beauty-neroli-toning-mist"), 1, {
    Size: "100 ml",
  }),
  createLine(productById(store, "beauty-tinted-lip-balm"), 1, {
    Shade: "Bare",
  }),
]

function describe(subtotal: number) {
  const remaining = GOAL - subtotal
  return remaining > 0
    ? `Spend ${formatMoney(remaining)} more for free shipping.`
    : "Free shipping unlocked. Your order ships free."
}

/*
 * The fill gets there first (500ms); the sentence waits for it, then swaps.
 * Only crossing upwards is marked, and only with a tick drawn once: no
 * confetti, no bounce. Falling back below the goal swaps the sentence back
 * at once, without ceremony.
 */
const SWAP_DELAY = 0.35

function TickBadge() {
  const reducedMotion = useReducedMotion()

  return (
    <motion.span
      aria-hidden
      data-slot="free-shipping-bar-tick"
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{
        duration: duration.base,
        ease: ease.out,
        delay: SWAP_DELAY,
      }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
      >
        {/* pathLength is not a transform, so MotionConfig would still draw it. */}
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 0.3, ease: ease.out, delay: SWAP_DELAY + 0.2 }
          }
        />
      </svg>
    </motion.span>
  )
}

function ReachedBar({ subtotal, goal }: { subtotal: number; goal: number }) {
  const reached = subtotal >= goal
  const progress = Math.min(subtotal / goal, 1)

  return (
    <div
      data-slot="free-shipping-bar"
      data-reached={reached || undefined}
      className="flex flex-col gap-3"
    >
      {/* Both messages share one reserved box, so nothing below moves. */}
      <div className="relative h-10">
        <AnimatePresence initial={false}>
          {reached ? (
            <motion.div
              key="reached"
              data-slot="free-shipping-bar-message"
              className="absolute inset-0 flex items-center gap-3"
              initial={{ opacity: 0, y: 6 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: {
                  duration: duration.base,
                  ease: ease.out,
                  delay: SWAP_DELAY,
                },
              }}
              exit={{
                opacity: 0,
                transition: { duration: duration.fast, ease: ease.in },
              }}
            >
              <TickBadge />
              <div className="min-w-0">
                <p className="text-sm leading-5 font-medium">
                  Free shipping unlocked
                </p>
                <p className="truncate text-xs leading-4 text-muted-foreground">
                  Your order ships free, tracked, in 2–4 days.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="progress"
              data-slot="free-shipping-bar-message"
              className="absolute inset-0 flex flex-col justify-center"
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                transition: { duration: duration.fast, ease: ease.out },
              }}
              // Leaving this state always means the goal was met: hold the
              // old sentence while the fill travels, then hand straight over.
              exit={{
                opacity: 0,
                transition: {
                  duration: duration.fast,
                  ease: ease.in,
                  delay: SWAP_DELAY - duration.fast,
                },
              }}
            >
              <p className="text-sm leading-5">
                Spend{" "}
                <span className="font-medium tabular-nums">
                  {formatMoney(goal - subtotal)}
                </span>{" "}
                more for free shipping
              </p>
              <p className="truncate text-xs leading-4 text-muted-foreground">
                Free tracked shipping on orders over {formatMoney(goal)}.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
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
    </div>
  )
}

export default function Preview() {
  const cart = useShippingCart(initialLines, describe)

  return (
    <PreviewCanvas className="gap-3 py-4 md:py-5">
      <MiniCart
        count={cart.count}
        bar={<ReachedBar subtotal={cart.subtotal} goal={GOAL} />}
        footer={<SubtotalRow amount={cart.subtotal} />}
      >
        <CompactLines
          lines={cart.lines}
          onQuantityChange={cart.changeQuantity}
        />
      </MiniCart>
      <CartStatus message={cart.status} />
      <PreviewHint>
        Raise the lip balm to two to pass $75, then lower it again.
      </PreviewHint>
    </PreviewCanvas>
  )
}
