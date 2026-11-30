"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { formatMoney } from "@/ecommerce/lib/format"
import { useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewCanvas, PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

import { CartHeader } from "./cart-header"
import { ProductRow } from "./product-row"

const store = stores.beauty
const product = store.products.find(
  (item) => item.handle === "golden-hour-face-oil"
)
const sizes = product?.options[0]?.values.map((value) => value.label) ?? []

type Phase = "idle" | "adding" | "added"

// The sweep spans the request. A real store would run it to about 90% while
// waiting and finish it when `/cart/add` answers.
const REQUEST_MS = 700
const HOLD_MS = 1600

function ButtonFace({ phase, price }: { phase: Phase; price: number }) {
  if (phase === "added") {
    return (
      <span className="inline-flex items-center gap-2">
        <CheckIcon aria-hidden className="size-4" />
        Added to bag
      </span>
    )
  }
  if (phase === "adding") return <span>Adding to bag</span>
  return (
    <span>
      Add to bag <span aria-hidden>·</span> {formatMoney(price)}
    </span>
  )
}

/*
 * An outlined button that fills from left to right while the item is being
 * added. The filled layer is a second copy of the face, clipped to the
 * sweep, so the text inverts exactly at the edge of the fill instead of
 * changing colour all at once.
 */
function FillButton({ price, onAdd }: { price: number; onAdd: () => void }) {
  const reducedMotion = useReducedMotion() ?? false
  const [phase, setPhase] = React.useState<Phase>("idle")
  const [attempt, setAttempt] = React.useState(0)
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const press = () => {
    if (phase === "adding") return
    window.clearTimeout(timer.current)
    setAttempt((current) => current + 1)
    setPhase("adding")
    timer.current = window.setTimeout(() => {
      onAdd()
      setPhase("added")
      timer.current = window.setTimeout(() => setPhase("idle"), HOLD_MS)
    }, REQUEST_MS)
  }

  return (
    <button
      type="button"
      data-slot="add-to-cart-button"
      data-phase={phase}
      aria-busy={phase === "adding" || undefined}
      onClick={press}
      className={cn(
        "relative isolate inline-flex h-12 w-full cursor-pointer items-center justify-center overflow-hidden rounded-md border border-primary bg-background px-6 text-[15px] font-medium text-primary outline-none select-none sm:w-72",
        "transition-[background-color] duration-150 hover:bg-accent",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        phase === "adding" && "cursor-wait"
      )}
    >
      <ButtonFace phase={phase} price={price} />
      <AnimatePresence initial={false}>
        {phase === "idle" ? null : (
          <motion.span
            key={attempt}
            aria-hidden
            data-slot="add-to-cart-button-fill"
            className="absolute inset-0 flex items-center justify-center bg-primary text-primary-foreground"
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            exit={{
              opacity: 0,
              transition: {
                duration: reducedMotion ? 0 : duration.base,
                ease: ease.in,
              },
            }}
            transition={{
              duration: reducedMotion ? 0 : REQUEST_MS / 1000,
              ease: ease.inOut,
            }}
          >
            <ButtonFace phase={phase} price={price} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [size, setSize] = React.useState(sizes[0] ?? "")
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
        <ProductRow product={product}>
          <fieldset className="mb-4">
            <legend className="mb-2 text-sm">
              <span className="font-medium">Size:</span>{" "}
              <span className="text-muted-foreground">{size}</span>
            </legend>
            <div className="flex gap-2">
              {sizes.map((label) => (
                <label key={label} className="cursor-pointer">
                  <input
                    type="radio"
                    name="fill-size"
                    value={label}
                    checked={size === label}
                    onChange={() => setSize(label)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className="flex h-9 items-center rounded-md border border-input px-3 text-sm transition-colors peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 hover:border-foreground"
                  >
                    {label}
                  </span>
                  <span className="sr-only">{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <FillButton
            price={product.price}
            onAdd={() => {
              cart.add(product, 1, { Size: size })
              const total = cart.count + 1
              setAnnouncement(
                `${product.title}, ${size}, added. ${total} ${total === 1 ? "item" : "items"} in your bag.`
              )
            }}
          />
        </ProductRow>
        <PreviewHint>
          The fill runs for as long as the request takes, then confirms.
        </PreviewHint>
      </PreviewCanvas>
    </div>
  )
}
