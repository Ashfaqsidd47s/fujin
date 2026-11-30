"use client"

import * as React from "react"
import { GiftIcon, InfoIcon, ShieldCheckIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { PreviewCanvas, PreviewHint } from "@/ecommerce/ui/preview"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"
import { Switch } from "@/registry/fujin/ui/switch"

import {
  CartPanel,
  CartStatus,
  productById,
  useUpsellCart,
} from "./upsell-cart"

const store = stores.home

const initialLines = [
  createLine(productById(store, "home-paper-clay-vessels"), 1, {
    Finish: "Raw Clay",
  }),
  createLine(productById(store, "home-speckled-dinner-plate"), 1, {
    Glaze: "Oat",
    Size: "Set of four",
  }),
]

/* 2% of the goods, never less than $2.50: the price moves with the cart. */
function protectionPrice(subtotal: number) {
  return Math.max(2.5, Math.round(subtotal * 2) / 100)
}

const GIFT_BOX_PRICE = 8

type AddOnId = "protection" | "gift-box"

function AddOnRow({
  icon: Icon,
  title,
  price,
  description,
  checked,
  onCheckedChange,
  extra,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  price: number
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  extra?: React.ReactNode
}) {
  const titleId = React.useId()
  const descriptionId = React.useId()

  return (
    <li
      data-slot="cart-add-on"
      data-checked={checked || undefined}
      className="flex gap-3 rounded-lg border p-3 transition-colors data-checked:border-foreground/40 data-checked:bg-muted/50"
    >
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
      >
        <Icon className="size-4.5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline justify-between gap-3 text-sm">
          <span id={titleId} className="font-medium">
            {title}
          </span>
          <span className="tabular-nums">{formatMoney(price)}</span>
        </p>
        <p id={descriptionId} className="mt-0.5 text-xs text-muted-foreground">
          {description}
        </p>
        {extra}
      </div>
      {/* Never pre-ticked: an add-on is the shopper's choice, not a default. */}
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="mt-0.5"
      />
    </li>
  )
}

function Totals({
  subtotal,
  chosen,
}: {
  subtotal: number
  chosen: { id: AddOnId; label: string; price: number }[]
}) {
  const reducedMotion = useReducedMotion()
  const total = subtotal + chosen.reduce((sum, item) => sum + item.price, 0)

  return (
    <dl data-slot="cart-totals" className="flex flex-col text-sm">
      <div className="flex items-baseline justify-between pb-1">
        <dt className="text-muted-foreground">Subtotal</dt>
        <dd className="tabular-nums">{formatMoney(subtotal)}</dd>
      </div>
      <AnimatePresence initial={false}>
        {chosen.map((item) => (
          <motion.div
            key={item.id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: duration.base, ease: ease.out }
            }
            className="overflow-hidden"
          >
            <div className="flex items-baseline justify-between pb-1">
              <dt className="text-muted-foreground">{item.label}</dt>
              <dd className="tabular-nums">{formatMoney(item.price)}</dd>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      <div className="mt-1 flex items-baseline justify-between border-t pt-2 font-medium">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatMoney(total)}</dd>
      </div>
    </dl>
  )
}

export default function Preview() {
  const cart = useUpsellCart(initialLines)
  const [selected, setSelected] = React.useState<Record<AddOnId, boolean>>({
    protection: false,
    "gift-box": false,
  })
  const protection = protectionPrice(cart.subtotal)
  const chosen = [
    selected.protection && {
      id: "protection" as const,
      label: "Shipping protection",
      price: protection,
    },
    selected["gift-box"] && {
      id: "gift-box" as const,
      label: "Gift box",
      price: GIFT_BOX_PRICE,
    },
  ].filter((item) => item !== false)

  const toggle =
    (id: AddOnId, label: string, price: number) => (on: boolean) => {
      const next = { ...selected, [id]: on }
      setSelected(next)
      const total =
        cart.subtotal +
        (next.protection ? protection : 0) +
        (next["gift-box"] ? GIFT_BOX_PRICE : 0)
      cart.announce(
        `${label} ${on ? `added, ${formatMoney(price)}` : "removed"}. Total ${formatMoney(total)}.`
      )
    }

  return (
    <PreviewCanvas className="gap-3 py-5">
      <CartPanel
        cart={cart}
        totals={<Totals subtotal={cart.subtotal} chosen={chosen} />}
      >
        <section
          data-slot="cart-upsell"
          aria-labelledby="add-ons-title"
          className="border-t px-5 py-4"
        >
          <h3 id="add-ons-title" className="text-sm font-medium">
            Add to your order
          </h3>
          <ul className="mt-2.5 flex flex-col gap-2">
            <AddOnRow
              icon={ShieldCheckIcon}
              title="Shipping protection"
              price={protection}
              description="Covers loss, theft and breakage in transit."
              checked={selected.protection}
              onCheckedChange={toggle(
                "protection",
                "Shipping protection",
                protection
              )}
              extra={
                <Popover>
                  <PopoverTrigger className="mt-1 -ml-1 inline-flex h-6 cursor-pointer items-center gap-1 rounded px-1 text-xs underline underline-offset-2 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                    <InfoIcon aria-hidden className="size-3.5" />
                    What&apos;s covered
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-72">
                    <PopoverTitle>Shipping protection</PopoverTitle>
                    <ul className="mt-2 flex list-disc flex-col gap-1 pl-4 text-sm text-muted-foreground">
                      <li>Parcels lost or stolen after dispatch</li>
                      <li>Pieces that arrive chipped or broken</li>
                      <li>
                        A replacement or refund within three days of a claim
                      </li>
                    </ul>
                    <p className="mt-2 text-xs text-muted-foreground">
                      2% of your order, at least $2.50. Refunded if you cancel
                      before dispatch.
                    </p>
                  </PopoverContent>
                </Popover>
              }
            />
            <AddOnRow
              icon={GiftIcon}
              title="Gift box"
              price={GIFT_BOX_PRICE}
              description="Each piece in tissue, in a linen-bound box ready to give."
              checked={selected["gift-box"]}
              onCheckedChange={toggle("gift-box", "Gift box", GIFT_BOX_PRICE)}
            />
          </ul>
        </section>
      </CartPanel>
      <CartStatus message={cart.status} />
      <PreviewHint>
        Switch an add-on on: it is priced in the total. Protection follows the
        cart, so change a quantity too.
      </PreviewHint>
    </PreviewCanvas>
  )
}
