"use client"

import * as React from "react"
import { LockIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"

import { findProduct, MiniBuyBox, stayOnPage } from "./shared"

const store = stores.tech
const product = findProduct(store, "tech-e1-earbuds")

/*
 * Names, not logos: the row says which methods work without borrowing
 * anyone's trademark artwork, and it reads the same in dark mode.
 */
const methods = [
  "Visa",
  "Mastercard",
  "Amex",
  "PayPal",
  "Apple Pay",
  "Google Pay",
  "Shop Pay",
]

const INSTALMENTS = 4

function PaymentRowTrustBadges({ total }: { total: number }) {
  // Rounded up to the cent, so four instalments never fall short.
  const instalment = Math.ceil((total / INSTALMENTS) * 100) / 100

  return (
    <div
      data-slot="trust-badges"
      className="flex flex-col gap-3 rounded-xl border p-4"
    >
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-2 text-sm font-medium">
          <LockIcon aria-hidden className="size-4" />
          Secure checkout
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Card details go straight to the payment provider; we never store them.
        </p>
      </div>
      <ul
        data-slot="trust-badges-methods"
        aria-label="Payment methods we accept"
        className="flex flex-wrap gap-1.5"
      >
        {methods.map((method) => (
          <li
            key={method}
            className="inline-flex h-7 items-center rounded-md border bg-muted/50 px-2.5 text-[0.6875rem] font-medium tracking-wide text-muted-foreground"
          >
            {method}
          </li>
        ))}
      </ul>
      <p
        data-slot="trust-badges-instalments"
        className="flex flex-wrap items-baseline gap-x-1 border-t pt-3 text-xs text-muted-foreground"
      >
        Or {INSTALMENTS} interest-free payments of
        {/*
         * The amount follows the quantity: the new figure rises in, so the
         * change is seen without anything else moving.
         */}
        <span className="relative inline-flex overflow-hidden font-medium text-foreground tabular-nums">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={instalment}
              initial={{ y: "70%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-70%", opacity: 0 }}
              transition={{ duration: duration.base, ease: ease.out }}
            >
              {formatMoney(instalment)}
            </motion.span>
          </AnimatePresence>
        </span>
        <a
          href="#"
          onClick={stayOnPage}
          className="ml-1 inline-flex min-h-6 items-center rounded-sm underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          How it works
        </a>
      </p>
    </div>
  )
}

export default function Preview() {
  const [quantity, setQuantity] = React.useState(1)
  const image = product.images[0]

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4 py-6 md:px-8">
      <div className="grid w-full max-w-3xl items-center gap-8 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-10">
        {image ? (
          <div className="hidden overflow-hidden rounded-xl bg-muted md:block">
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="256px"
              maxWidth={640}
            />
          </div>
        ) : null}
        <MiniBuyBox
          store={store}
          product={product}
          quantity={quantity}
          controls={
            <NumberField
              value={quantity}
              onValueChange={(value) => setQuantity(value ?? 1)}
              min={1}
              max={10}
              className="w-32 shrink-0"
            >
              <NumberFieldGroup className="h-12">
                <NumberFieldDecrement className="w-10" />
                <NumberFieldInput aria-label="Quantity" />
                <NumberFieldIncrement className="w-10" />
              </NumberFieldGroup>
            </NumberField>
          }
        >
          <PaymentRowTrustBadges total={product.price * quantity} />
        </MiniBuyBox>
      </div>
    </div>
  )
}
