"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewCanvas, PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

import { CartHeader } from "./cart-header"
import { ProductRow } from "./product-row"

const store = stores.fashion
const product = store.products.find(
  (item) => item.handle === "marin-linen-shirt"
)

type Phase = "idle" | "adding" | "added"

// Stand-in for the network round trip of `/cart/add`.
const REQUEST_MS = 650
// Horizon's timing: the check draws in ~200ms, then the button holds the
// tick for 800ms after the animation has finished before resetting.
const TICK_S = 0.25
const HOLD_MS = 800

/* A circle that draws itself, then a tick inside it. */
function DrawnTick({ instant }: { instant: boolean }) {
  const draw = (delay: number) => ({
    initial: { pathLength: instant ? 1 : 0 },
    animate: { pathLength: 1 },
    transition: {
      duration: instant ? 0 : TICK_S,
      delay: instant ? 0 : delay,
      ease: ease.out,
    },
  })

  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
    >
      <motion.circle cx="12" cy="12" r="10" {...draw(0)} />
      <motion.path d="M7.5 12.5l3 3 6-6.5" {...draw(TICK_S * 0.6)} />
    </svg>
  )
}

function CheckMorphButton({ onAdd }: { onAdd: () => void }) {
  const reducedMotion = useReducedMotion() ?? false
  const [phase, setPhase] = React.useState<Phase>("idle")
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const press = () => {
    // A press while the request is in flight is ignored. A press during the
    // tick starts a fresh add and replaces the pending reset, so timers
    // never stack and the button never resets in the middle of a new add.
    if (phase === "adding") return
    window.clearTimeout(timer.current)
    setPhase("adding")
    timer.current = window.setTimeout(() => {
      onAdd()
      setPhase("added")
      const drawn = reducedMotion ? 0 : TICK_S * 1.6 * 1000
      timer.current = window.setTimeout(() => setPhase("idle"), drawn + HOLD_MS)
    }, REQUEST_MS)
  }

  const face = {
    initial: { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    exit: {
      opacity: 0,
      y: -6,
      transition: { duration: duration.fast, ease: ease.in },
    },
    transition: { duration: duration.fast, ease: ease.out },
  }

  return (
    <button
      type="button"
      data-slot="add-to-cart-button"
      data-phase={phase}
      aria-busy={phase === "adding" || undefined}
      onClick={press}
      className={cn(
        "relative inline-flex h-12 w-full cursor-pointer items-center justify-center overflow-hidden rounded-full bg-primary px-6 text-[15px] font-medium text-primary-foreground outline-none select-none sm:w-60",
        "transition-[background-color,scale] duration-150 hover:bg-primary/90 active:scale-[0.98] motion-reduce:active:scale-100",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        phase === "adding" && "cursor-wait"
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {phase === "idle" ? (
          <motion.span key="label" {...face}>
            Add to bag
          </motion.span>
        ) : phase === "adding" ? (
          <motion.span key="spinner" {...face} className="flex">
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              className="size-5 animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeOpacity={0.25}
                strokeWidth={2}
              />
              <path
                d="M22 12a10 10 0 0 0-10-10"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
            <span className="sr-only">Adding to bag</span>
          </motion.span>
        ) : (
          <motion.span
            key="added"
            {...face}
            className="flex items-center gap-2"
          >
            <DrawnTick instant={reducedMotion} />
            Added
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [announcement, setAnnouncement] = React.useState("")
  if (!product) return null

  return (
    <div className="flex min-h-svh flex-col">
      <CartHeader
        storeName={store.name}
        count={cart.count}
        announcement={announcement}
      />
      <PreviewCanvas className="min-h-0 flex-1 gap-5">
        <ProductRow product={product} detail="White · Size M">
          <CheckMorphButton
            onAdd={() => {
              cart.add(product, 1, { Colour: "White", Size: "M" })
              const total = cart.count + 1
              setAnnouncement(
                `${product.title} added. ${total} ${total === 1 ? "item" : "items"} in your bag.`
              )
            }}
          />
        </ProductRow>
        <PreviewHint>
          Press it twice quickly: the second press is ignored while it adds.
        </PreviewHint>
      </PreviewCanvas>
    </div>
  )
}
