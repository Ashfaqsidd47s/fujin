"use client"

import * as React from "react"
import { GiftIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { PreviewCanvas, PreviewHint } from "@/ecommerce/ui/preview"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"
import { Switch } from "@/registry/fujin/ui/switch"
import { Textarea } from "@/registry/fujin/ui/textarea"

import {
  CartPanel,
  CartStatus,
  CharacterCount,
  productById,
  TotalsRow,
  useExtrasCart,
} from "./extras-cart"

const store = stores.fashion
const WRAP_PRICE = 6
const MESSAGE_LIMIT = 200

const initialLines = [
  createLine(productById(store, "lo-tessa-vermeil-set"), 1, {
    Finish: "Gold vermeil",
  }),
  createLine(productById(store, "lo-lumen-mohair-crewneck"), 1, {
    Colour: "Ivory",
    Size: "S",
  }),
]

/*
 * The toggle says what the shopper gets before they switch it on: the
 * wrap, the ribbon, and that no prices travel with the parcel. Switching
 * it off hides the message fields but keeps what was typed, so switching
 * back on loses nothing.
 */
function GiftWrap({
  on,
  onToggle,
  message,
  onMessage,
  from,
  onFrom,
}: {
  on: boolean
  onToggle: (on: boolean) => void
  message: string
  onMessage: (message: string) => void
  from: string
  onFrom: (from: string) => void
}) {
  const reducedMotion = useReducedMotion()
  const titleId = React.useId()
  const descriptionId = React.useId()
  const countId = React.useId()
  const panelId = React.useId()
  const over = message.length > MESSAGE_LIMIT

  return (
    <section
      data-slot="gift-wrap"
      aria-labelledby={titleId}
      className="border-t px-5 py-4"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
        >
          <GiftIcon className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm">
            <span id={titleId} className="font-medium">
              Gift wrap this order
            </span>{" "}
            <span className="text-muted-foreground tabular-nums">
              · {formatMoney(WRAP_PRICE)}
            </span>
          </p>
          <p
            id={descriptionId}
            className="mt-0.5 text-xs text-muted-foreground"
          >
            Undyed cotton wrap and a hand-tied ribbon. Prices are left off the
            packing slip.
          </p>
        </div>
        <Switch
          data-slot="gift-wrap-toggle"
          checked={on}
          onCheckedChange={onToggle}
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          aria-controls={panelId}
          className="mt-1"
        />
      </div>

      <AnimatePresence initial={false}>
        {on ? (
          <motion.div
            key="fields"
            id={panelId}
            data-slot="gift-wrap-fields"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{
              height: 0,
              opacity: 0,
              transition: reducedMotion
                ? { duration: 0 }
                : { duration: duration.base, ease: ease.in },
            }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: duration.base, ease: ease.out }
            }
            className="overflow-hidden"
          >
            {/* Padding inside the clipped box, so focus rings are not cut. */}
            <div className="flex flex-col gap-3 px-0.5 pt-4 pb-0.5">
              <Field className="gap-1.5">
                <FieldLabel optional>Gift message</FieldLabel>
                <Textarea
                  value={message}
                  onChange={(event) => onMessage(event.currentTarget.value)}
                  placeholder="Happy birthday, Ines. With love from all of us."
                  aria-describedby={countId}
                  aria-invalid={over || undefined}
                  className="max-h-28 min-h-18"
                />
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-muted-foreground">
                    Handwritten on a card inside the parcel.
                  </p>
                  <CharacterCount
                    id={countId}
                    length={message.length}
                    limit={MESSAGE_LIMIT}
                    className="shrink-0"
                  />
                </div>
              </Field>
              <Field className="gap-1.5">
                <FieldLabel optional>From</FieldLabel>
                <Input
                  value={from}
                  autoComplete="name"
                  onChange={(event) => onFrom(event.currentTarget.value)}
                />
              </Field>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  )
}

export default function Preview() {
  const cart = useExtrasCart(initialLines)
  const [wrap, setWrap] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const [from, setFrom] = React.useState("")
  const total = cart.subtotal + (wrap ? WRAP_PRICE : 0)
  const reducedMotion = useReducedMotion()

  return (
    <PreviewCanvas className="gap-3 py-5">
      <CartPanel
        cart={cart}
        totals={
          <>
            <TotalsRow label="Subtotal" value={formatMoney(cart.subtotal)} />
            <AnimatePresence initial={false}>
              {wrap ? (
                <motion.div
                  key="wrap"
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
                  <TotalsRow
                    label="Gift wrap"
                    value={formatMoney(WRAP_PRICE)}
                  />
                </motion.div>
              ) : null}
            </AnimatePresence>
            <TotalsRow
              label="Total"
              value={formatMoney(total)}
              strong
              className="mt-1 border-t pt-2"
            />
          </>
        }
      >
        <GiftWrap
          on={wrap}
          onToggle={(on) => {
            setWrap(on)
            cart.announce(
              on
                ? `Gift wrap added, ${formatMoney(WRAP_PRICE)}. Total ${formatMoney(cart.subtotal + WRAP_PRICE)}.`
                : `Gift wrap removed. Total ${formatMoney(cart.subtotal)}. Your message is kept if you change your mind.`
            )
          }}
          message={message}
          onMessage={setMessage}
          from={from}
          onFrom={setFrom}
        />
      </CartPanel>
      <CartStatus message={cart.status} />
      <PreviewHint>
        Switch gift wrap on, write a message, then switch it off and on again:
        the message is still there.
      </PreviewHint>
    </PreviewCanvas>
  )
}
