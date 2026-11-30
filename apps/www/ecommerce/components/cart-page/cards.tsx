"use client"

import * as React from "react"
import { RotateCcwIcon, ScissorsIcon, TruckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { createLine, type CartLine } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { cn } from "@/lib/utils"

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
  StockNote,
  StoreHeader,
  SummaryRow,
} from "./parts"
import { productById, rowKey, useCartPage } from "./use-cart-page"

const store = stores.fashion
const FREE_SHIPPING_AT = 300
const SHIPPING_FEE = 15

const initialLines = [
  createLine(productById(store, "lo-hale-wrap-coat"), 1, {
    Colour: "Camel",
    Size: "S",
  }),
  createLine(productById(store, "lo-lumen-mohair-crewneck"), 1, {
    Colour: "Oat",
    Size: "M",
  }),
  createLine(productById(store, "lo-fen-suede-sneaker"), 1, {
    Colour: "Stone",
    Size: "EU 40",
  }),
  createLine(productById(store, "lo-reed-straight-jean"), 1, {
    Colour: "Rinse indigo",
    Waist: "28",
  }),
]

function LineCard({
  line,
  onQuantityChange,
  onRemove,
}: {
  line: CartLine
  onQuantityChange: (line: CartLine, quantity: number) => void
  onRemove: (line: CartLine) => void
}) {
  const { product } = line

  return (
    <article
      data-slot="cart-line"
      className="flex gap-4 rounded-xl border bg-background p-3 md:gap-6 md:p-4"
    >
      <LineThumb
        line={line}
        sizes="(min-width: 768px) 144px, 112px"
        className="w-28 md:w-36"
      />
      <div className="flex min-w-0 flex-1 flex-col py-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs tracking-widest text-muted-foreground uppercase">
              {product.type}
            </p>
            <h2 className="mt-1 font-serif text-lg leading-snug md:text-xl">
              <a href="#" onClick={preventNavigation} className={linkClassName}>
                {product.title}
              </a>
            </h2>
          </div>
          <Price
            data-slot="cart-line-price"
            price={product.price * line.quantity}
            compareAtPrice={
              product.compareAtPrice
                ? product.compareAtPrice * line.quantity
                : undefined
            }
            className="hidden shrink-0 justify-end text-right font-medium sm:inline-flex"
          />
        </div>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
          {Object.entries(line.options).map(([name, value]) => (
            <React.Fragment key={name}>
              <dt className="text-muted-foreground">{name}</dt>
              <dd>{value}</dd>
            </React.Fragment>
          ))}
        </dl>
        <StockNote line={line} />
        <Price
          price={product.price * line.quantity}
          className="mt-2 text-sm font-medium sm:hidden"
        />
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-3">
          <QuantityStepper
            line={line}
            onChange={(quantity) => onQuantityChange(line, quantity)}
          />
          <RemoveButton line={line} onRemove={onRemove} className="px-1" />
        </div>
      </div>
    </article>
  )
}

const promises = [
  { icon: TruckIcon, text: "Free tracked shipping over $300" },
  { icon: RotateCcwIcon, text: "Free returns within 30 days" },
  { icon: ScissorsIcon, text: "Hemming and repairs free for a year" },
]

function OrderSummary({
  count,
  subtotal,
  summaryRef,
}: {
  count: number
  subtotal: number
  summaryRef: React.Ref<HTMLDivElement>
}) {
  const shipping = subtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE
  const total = subtotal + shipping

  return (
    <aside
      data-slot="cart-summary"
      aria-labelledby="cart-summary-title"
      className="lg:sticky lg:top-6"
    >
      <div
        ref={summaryRef}
        className="rounded-xl border bg-muted/40 p-5 md:p-6"
      >
        <h2 id="cart-summary-title" className="font-serif text-xl">
          Order summary
        </h2>
        <dl className="mt-4 flex flex-col gap-2.5">
          <SummaryRow
            label={`Subtotal (${count} ${count === 1 ? "item" : "items"})`}
            value={formatMoney(subtotal)}
          />
          <SummaryRow
            label="Shipping"
            value={shipping === 0 ? "Free" : formatMoney(shipping)}
          />
          <SummaryRow label="Tax" value="At checkout" muted />
          <SummaryRow
            label="Total"
            value={formatMoney(total)}
            strong
            className="mt-1.5 border-t pt-3.5"
          />
        </dl>
        <CheckoutLink className="mt-5" />
        <ul className="mt-5 flex flex-col gap-2 text-xs text-muted-foreground">
          {promises.map((promise) => (
            <li key={promise.text} className="flex items-center gap-2">
              <promise.icon aria-hidden className="size-4 shrink-0" />
              {promise.text}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}

/*
 * On phones the summary sits after the cards, far from the thumb. A bar
 * with the total and Check out stays pinned at the bottom until the real
 * summary scrolls into view, then slides away so there are never two.
 */
function MobileCheckoutBar({
  total,
  hidden,
}: {
  total: number
  hidden: boolean
}) {
  return (
    <div
      data-slot="cart-mobile-bar"
      data-hidden={hidden || undefined}
      inert={hidden}
      className={cn(
        "fixed inset-x-0 bottom-0 z-20 border-t bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform motion-reduce:transition-none lg:hidden",
        // In over 300ms easing out; away in 200ms accelerating.
        hidden
          ? "ease-in-quart translate-y-full duration-200"
          : "ease-out-quint duration-300"
      )}
    >
      <div className="flex items-center gap-4">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="font-medium tabular-nums">{formatMoney(total)}</p>
        </div>
        <CheckoutLink className="flex-1" />
      </div>
    </div>
  )
}

function CardsCartPage() {
  const cart = useCartPage(initialLines)
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const summaryRef = React.useRef<HTMLDivElement>(null)
  const [summaryVisible, setSummaryVisible] = React.useState(false)
  const empty = cart.lines.length === 0
  const total =
    cart.subtotal + (cart.subtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE)

  React.useEffect(() => {
    const summary = summaryRef.current
    if (!summary) return
    const observer = new IntersectionObserver(
      ([entry]) => setSummaryVisible(entry?.isIntersecting ?? false),
      { rootMargin: "0px 0px -40px 0px" }
    )
    observer.observe(summary)
    return () => observer.disconnect()
  }, [empty])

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
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-28 md:px-8 md:pt-10 lg:pb-16">
        <CartPageTitle count={cart.count} titleRef={titleRef} />
        <CartStatus message={cart.status} />

        <div className="mt-6 grid gap-8 md:mt-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-10">
          <div ref={listRef} data-slot="cart-page">
            <ul data-slot="cart-lines" className="flex flex-col gap-3">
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
                      />
                    ) : (
                      <LineCard
                        line={row.line}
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
              Scroll: the summary stays beside the cards. On a phone a total and
              Check out bar waits at the bottom until the summary arrives.
            </PreviewHint>
          </div>

          {empty ? null : (
            <OrderSummary
              count={cart.count}
              subtotal={cart.subtotal}
              summaryRef={summaryRef}
            />
          )}
        </div>
      </main>
      {empty ? null : (
        <MobileCheckoutBar total={total} hidden={summaryVisible} />
      )}
    </div>
  )
}

export default function Preview() {
  return <CardsCartPage />
}
