"use client"

import * as React from "react"
import { CheckIcon, ShoppingBagIcon, TruckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/registry/fujin/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"

import {
  CartStatus,
  productById,
  QuantityStepper,
  useShippingCart,
} from "./shipping-cart"

const store = stores.home
const GOAL = 250

const products = [
  "home-speckled-dinner-plate",
  "home-turned-oak-planter",
  "home-column-table-lamp",
  "home-merino-throw",
].map((id) => productById(store, id))

const initialLines = [
  createLine(productById(store, "home-speckled-dinner-plate"), 2),
]

function describe(subtotal: number) {
  const remaining = GOAL - subtotal
  return remaining > 0
    ? `${formatMoney(remaining)} away from free shipping.`
    : "Free shipping unlocked."
}

function preventNavigation(event: React.MouseEvent) {
  event.preventDefault()
}

/*
 * A circle that fills clockwise from twelve o'clock. The arc is drawn with
 * stroke-dashoffset, as Prestige does: on an SVG this small it only
 * repaints a few pixels, and a ring cannot be drawn with a transform.
 */
function ProgressRing({
  progress,
  size,
  stroke,
  children,
  className,
}: {
  progress: number
  size: number
  stroke: number
  children?: React.ReactNode
  className?: string
}) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius

  return (
    <span
      data-slot="free-shipping-ring"
      className={cn("relative inline-flex shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg
        aria-hidden
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-border"
        />
        <circle
          data-slot="free-shipping-ring-arc"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          // A round cap would leave a dot at zero; hide the arc instead.
          opacity={progress > 0 ? 1 : 0}
          className="ease-out-quint stroke-primary transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">
        {children}
      </span>
    </span>
  )
}

/** The icon inside the large ring swaps for a tick once the goal is met. */
function RingIcon({ reached }: { reached: boolean }) {
  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span
        key={reached ? "reached" : "pending"}
        aria-hidden
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.4, opacity: 0 }}
        transition={{ duration: duration.base, ease: ease.out }}
      >
        {reached ? (
          <CheckIcon className="size-5" />
        ) : (
          <TruckIcon className="size-5 text-muted-foreground" />
        )}
      </motion.span>
    </AnimatePresence>
  )
}

type Cart = ReturnType<typeof useShippingCart>

/* What the drawer or mini-cart header shows: the ring beside the sentence. */
function BagSummary({ cart }: { cart: Cart }) {
  const reached = cart.subtotal >= GOAL
  const progress = Math.min(cart.subtotal / GOAL, 1)

  return (
    <div data-slot="cart-summary" className="flex flex-col gap-4">
      <div className="flex items-center gap-3.5">
        <ProgressRing progress={progress} size={48} stroke={3}>
          <RingIcon reached={reached} />
        </ProgressRing>
        <div className="min-w-0">
          <PopoverTitle className="font-serif text-lg font-normal">
            Your bag{" "}
            <span className="text-muted-foreground tabular-nums">
              ({cart.count})
            </span>
          </PopoverTitle>
          <p className="text-sm text-muted-foreground">
            {reached ? (
              "Free shipping unlocked"
            ) : (
              <>
                <span className="font-medium text-foreground tabular-nums">
                  {formatMoney(GOAL - cart.subtotal)}
                </span>{" "}
                away from free shipping
              </>
            )}
          </p>
        </div>
      </div>
      {cart.lines.length > 0 ? (
        <ul className="flex flex-col gap-1.5 border-t pt-3 text-sm">
          {cart.lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-3">
              <span className="min-w-0 truncate">
                {line.product.title}
                <span className="text-muted-foreground">
                  {" "}
                  × {line.quantity}
                </span>
              </span>
              <span className="tabular-nums">
                {formatMoney(line.product.price * line.quantity)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-t pt-3 text-sm text-muted-foreground">
          Your bag is empty.
        </p>
      )}
      <div className="flex items-baseline justify-between border-t pt-3 text-sm">
        <span>Subtotal</span>
        <span className="font-medium tabular-nums">
          {formatMoney(cart.subtotal)}
        </span>
      </div>
      <a
        href="#"
        onClick={preventNavigation}
        className={cn(buttonVariants(), "h-11 w-full")}
      >
        Checkout
      </a>
    </div>
  )
}

function HeaderWithRing({ cart }: { cart: Cart }) {
  const progress = Math.min(cart.subtotal / GOAL, 1)
  const items = `${cart.count} ${cart.count === 1 ? "item" : "items"}`

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 md:px-8">
        <span className="font-serif text-xl md:text-2xl">{store.name}</span>
        <div
          aria-hidden
          className="hidden flex-1 justify-center gap-7 text-sm text-muted-foreground lg:flex"
        >
          {store.collections.map((collection) => (
            <span key={collection.handle}>{collection.title}</span>
          ))}
        </div>
        <Popover>
          <PopoverTrigger
            data-slot="cart-icon-button"
            aria-label={`Bag, ${items}, ${
              cart.subtotal >= GOAL
                ? "free shipping unlocked"
                : `${formatMoney(GOAL - cart.subtotal)} away from free shipping`
            }`}
            className="-mr-2 inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-full pr-3.5 pl-1 transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-accent"
          >
            {/* The count sits beside the ring, not on it, so no badge hides the arc. */}
            <ProgressRing progress={progress} size={40} stroke={2.5}>
              <ShoppingBagIcon aria-hidden className="size-4.5" />
            </ProgressRing>
            <motion.span
              key={cart.count}
              aria-hidden
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: duration.base, ease: ease.out }}
              className="min-w-[1ch] text-sm font-medium tabular-nums"
            >
              {cart.count}
            </motion.span>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-5">
            <BagSummary cart={cart} />
          </PopoverContent>
        </Popover>
      </div>
    </header>
  )
}

export default function Preview() {
  const cart = useShippingCart(initialLines, describe)

  return (
    <div className="min-h-svh bg-background">
      <HeaderWithRing cart={cart} />
      <CartStatus message={cart.status} />
      <main className="mx-auto max-w-6xl px-4 py-5 md:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h1 className="font-serif text-xl">For the table</h1>
          <PreviewHint className="mx-0">
            Change quantities and watch the ring around the bag. Open the bag
            for the drawer-header size.
          </PreviewHint>
        </div>
        <ul className="mt-3 grid gap-x-8 md:grid-cols-2">
          {products.map((product) => {
            const image = product.images[0]
            const quantity =
              cart.lines.find((line) => line.product.id === product.id)
                ?.quantity ?? 0
            return (
              <li
                key={product.id}
                data-slot="demo-product-row"
                className="flex items-center gap-3 border-b py-3"
              >
                <div className="w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                  {image ? (
                    <StoreImage
                      image={image}
                      ratio={4 / 5}
                      sizes="48px"
                      alt=""
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm leading-5 font-medium">
                    {product.title}
                  </p>
                  <Price
                    price={product.price}
                    compareAtPrice={product.compareAtPrice}
                    className="text-xs text-muted-foreground"
                  />
                </div>
                <QuantityStepper
                  label={product.title}
                  value={quantity}
                  min={0}
                  max={product.inventory}
                  onChange={(next) => cart.setProductQuantity(product, next)}
                />
              </li>
            )
          })}
        </ul>
      </main>
    </div>
  )
}
