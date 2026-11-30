"use client"

import * as React from "react"
import { ArrowLeftIcon, ShoppingBagIcon, Undo2Icon, XIcon } from "lucide-react"
import { motion } from "motion/react"

import type { Store } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import type { CartLine } from "@/ecommerce/lib/use-demo-cart"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/registry/fujin/ui/button"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"

/*
 * Pieces shared by the cart-page variants: the page frame, the stepper, the
 * removed-line row with Undo, the summary rows and the empty page. Each
 * variant arranges them in its own layout.
 */

export function preventNavigation(event: React.MouseEvent) {
  event.preventDefault()
}

/**
 * After Undo or Dismiss the focused button unmounts. Move focus to the
 * restored line's Remove (or the nearest line), else to `fallback`. Runs a
 * frame later, once React has rendered the new rows.
 */
export function refocus(
  container: HTMLElement | null,
  lineId: string | null,
  fallback?: HTMLElement | null
) {
  requestAnimationFrame(() => {
    const visible = (element: HTMLElement) => element.offsetParent !== null
    const buttons = Array.from(
      container?.querySelectorAll<HTMLElement>(
        '[data-slot="cart-line-remove"]'
      ) ?? []
    ).filter(visible)
    const target =
      buttons.find((button) => button.dataset.lineId === lineId) ?? buttons[0]
    if (target) target.focus()
    else fallback?.focus()
  })
}

export const linkClassName =
  "rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"

/** Preview scaffolding: a plain store header so the page reads as a page. */
export function StoreHeader({ store, count }: { store: Store; count: number }) {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 md:px-8">
        <span className="font-serif text-xl md:text-2xl">{store.name}</span>
        <div
          aria-hidden
          className="hidden flex-1 justify-center gap-7 text-sm text-muted-foreground lg:flex"
        >
          {store.collections.slice(0, 5).map((collection) => (
            <span key={collection.handle}>{collection.title}</span>
          ))}
        </div>
        <span
          aria-hidden
          className="relative inline-flex size-10 items-center justify-center"
        >
          <ShoppingBagIcon className="size-5" />
          {count > 0 ? (
            <span className="absolute top-0.5 right-0 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] leading-none font-semibold text-primary-foreground tabular-nums">
              {count}
            </span>
          ) : null}
        </span>
      </div>
    </header>
  )
}

/** Title row: the heading with its count and a way back to the shop. */
export function CartPageTitle({
  count,
  titleRef,
  className,
}: {
  count: number
  /** Takes focus when the last line goes, so focus is never lost. */
  titleRef?: React.Ref<HTMLHeadingElement>
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-x-6 gap-y-2",
        className
      )}
    >
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="font-serif text-3xl outline-none md:text-4xl"
      >
        Your cart{" "}
        {count > 0 ? (
          <span className="text-muted-foreground tabular-nums">({count})</span>
        ) : null}
      </h1>
      <a
        href="#"
        onClick={preventNavigation}
        className={cn(
          linkClassName,
          "inline-flex h-8 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        )}
      >
        <ArrowLeftIcon aria-hidden className="size-4" />
        Continue shopping
      </a>
    </div>
  )
}

export function QuantityStepper({
  line,
  onChange,
  size = "default",
}: {
  line: CartLine
  onChange: (quantity: number) => void
  size?: "default" | "touch"
}) {
  const title = line.product.title
  const touch = size === "touch"
  return (
    <NumberField
      data-slot="cart-line-quantity"
      value={line.quantity}
      min={1}
      max={Math.max(1, line.product.inventory)}
      onValueChange={(value) => {
        if (value !== null) onChange(value)
      }}
      className="w-auto"
    >
      <NumberFieldGroup className={touch ? "h-11 w-32" : "h-9 w-28"}>
        <NumberFieldDecrement
          aria-label={`Decrease quantity of ${title}`}
          className={touch ? "w-10" : undefined}
        />
        <NumberFieldInput
          aria-label={`Quantity of ${title}`}
          className="px-1"
        />
        <NumberFieldIncrement
          aria-label={`Increase quantity of ${title}`}
          className={touch ? "w-10" : undefined}
        />
      </NumberFieldGroup>
    </NumberField>
  )
}

export function RemoveButton({
  line,
  onRemove,
  className,
}: {
  line: CartLine
  onRemove: (line: CartLine) => void
  className?: string
}) {
  return (
    <button
      type="button"
      data-slot="cart-line-remove"
      data-line-id={line.id}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center rounded-md text-sm text-muted-foreground underline underline-offset-4 transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      onClick={() => onRemove(line)}
    >
      Remove<span className="sr-only"> {line.product.title}</span>
    </button>
  )
}

export function LineThumb({
  line,
  className,
  sizes,
}: {
  line: CartLine
  className?: string
  sizes: string
}) {
  const image = line.product.images[0]
  return (
    <a
      href="#"
      onClick={preventNavigation}
      tabIndex={-1}
      aria-hidden
      className={cn(
        "block shrink-0 self-start overflow-hidden rounded-md bg-muted",
        className
      )}
    >
      {image ? (
        <StoreImage image={image} ratio={4 / 5} sizes={sizes} alt="" />
      ) : null}
    </a>
  )
}

export function optionSummary(line: CartLine) {
  return Object.values(line.options).join(" · ")
}

/** Shown when stock is low enough to matter; never invented urgency. */
export function StockNote({ line }: { line: CartLine }) {
  const { inventory } = line.product
  if (inventory <= 0 || inventory > 6) return null
  return (
    <p className="text-xs text-muted-foreground">
      Only {inventory} left
      {line.quantity >= inventory ? ", all of them in your cart" : ""}
    </p>
  )
}

/*
 * Stands where the removed line was. Focus moves to Undo when it appears
 * (the Remove button that had focus is gone), so a keyboard user can take
 * it back with one key press.
 */
export function RemovedRow({
  line,
  onUndo,
  onDismiss,
  className,
}: {
  line: CartLine
  onUndo: () => void
  onDismiss: () => void
  className?: string
}) {
  const undoRef = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    undoRef.current?.focus()
  }, [])

  return (
    <div
      data-slot="cart-line-removed"
      className={cn(
        "flex items-center gap-3 rounded-lg bg-muted/60 px-4 py-2.5 text-sm",
        className
      )}
    >
      <p className="min-w-0 flex-1">
        <span className="font-medium">{line.product.title}</span>{" "}
        <span className="text-muted-foreground">was removed.</span>
      </p>
      <button
        ref={undoRef}
        type="button"
        data-slot="cart-line-undo"
        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onUndo}
      >
        <Undo2Icon aria-hidden className="size-4" />
        Undo<span className="sr-only"> removing {line.product.title}</span>
      </button>
      <button
        type="button"
        aria-label="Dismiss"
        className="-mr-1.5 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onDismiss}
      >
        <XIcon aria-hidden className="size-4" />
      </button>
    </div>
  )
}

export function SummaryRow({
  label,
  value,
  muted = false,
  strong = false,
  className,
}: {
  label: React.ReactNode
  value: React.ReactNode
  muted?: boolean
  strong?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-4",
        muted && "text-muted-foreground",
        strong ? "text-base font-medium" : "text-sm",
        className
      )}
    >
      <dt>{label}</dt>
      <dd className="text-right tabular-nums">{value}</dd>
    </div>
  )
}

export function CheckoutLink({
  total,
  className,
}: {
  total?: number
  className?: string
}) {
  return (
    <a
      href="#"
      onClick={preventNavigation}
      data-slot="cart-checkout"
      className={cn(buttonVariants(), "h-12 w-full text-base", className)}
    >
      Check out
      {total !== undefined ? (
        <span className="tabular-nums"> · {formatMoney(total)}</span>
      ) : null}
    </a>
  )
}

/** Polite, visually hidden: reads out what changed and the new totals. */
export function CartStatus({ message }: { message: string }) {
  return (
    <p
      data-slot="cart-status"
      role="status"
      aria-live="polite"
      aria-atomic
      className="sr-only"
    >
      {message}
    </p>
  )
}

/** An emptied cart is a starting point, not a dead end. */
export function EmptyCartPage({ store }: { store: Store }) {
  return (
    <motion.div
      data-slot="cart-empty"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: duration.base, ease: ease.out, delay: 0.15 }}
      className="mt-8 flex flex-col gap-8"
    >
      <div>
        <p className="text-lg">Your cart is empty.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Start with a collection, or pick up where you left off.
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
        {store.collections.slice(0, 4).map((collection) => (
          <li key={collection.handle}>
            <a
              href="#"
              onClick={preventNavigation}
              className="group block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span className="block overflow-hidden rounded-md bg-muted">
                <StoreImage
                  image={collection.image}
                  ratio={4 / 3}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  alt=""
                  className="ease-out-quint transition-transform duration-500 group-hover:scale-103 motion-reduce:transition-none"
                />
              </span>
              <span className="mt-2 block text-sm font-medium">
                {collection.title}
              </span>
              <span className="block text-xs text-muted-foreground">
                {collection.count} {collection.count === 1 ? "piece" : "pieces"}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </motion.div>
  )
}
