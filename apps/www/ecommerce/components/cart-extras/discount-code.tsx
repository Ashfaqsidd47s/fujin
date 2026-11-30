"use client"

import * as React from "react"
import { TagIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { PreviewCanvas, PreviewHint } from "@/ecommerce/ui/preview"
import { Button } from "@/registry/fujin/ui/button"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"

import {
  CartPanel,
  CartStatus,
  productById,
  TotalsRow,
  useExtrasCart,
} from "./extras-cart"

const store = stores.tech

const initialLines = [
  createLine(productById(store, "tech-h1-headphones"), 1, {
    Colour: "Graphite",
  }),
  createLine(productById(store, "tech-cell-power-bank"), 1, {
    Finish: "Oak",
  }),
]

/*
 * The demo's codes. HALVARD10 works (10% off); WELCOME5 is a real code that
 * has ended, to show that error; anything else is unknown. A store checks
 * codes on the server, which is what the short wait stands in for.
 */
type Code = { code: string; percent: number; endedOn?: string }
const codes: Code[] = [
  { code: "HALVARD10", percent: 10 },
  { code: "WELCOME5", percent: 5, endedOn: "31 October" },
]

function discountOf(subtotal: number, code: Code | null) {
  return code ? Math.round(subtotal * code.percent) / 100 : 0
}

function DiscountCode({
  applied,
  onApply,
  onRemove,
}: {
  applied: Code | null
  onApply: (code: Code) => void
  onRemove: () => void
}) {
  const reducedMotion = useReducedMotion()
  const [value, setValue] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [checking, setChecking] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const pending = React.useRef<{ id?: number }>({})
  const errorId = React.useId()

  React.useEffect(() => {
    const timers = pending.current
    return () => window.clearTimeout(timers.id)
  }, [])

  const fail = (message: string) => {
    setError(message)
    // The value stays in the field, so a typo is fixed, not retyped.
    inputRef.current?.focus()
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (checking) return
    const entered = value.trim().toUpperCase()
    if (!entered) return fail("Enter a discount code.")
    if (applied?.code === entered) {
      return fail(`${entered} is already applied.`)
    }
    if (applied) {
      return fail(
        `Only one code can be used per order. Remove ${applied.code} to use ${entered}.`
      )
    }
    setError(null)
    setChecking(true)
    pending.current.id = window.setTimeout(() => {
      setChecking(false)
      const match = codes.find((item) => item.code === entered)
      if (!match) {
        return fail(
          `${entered} isn't a code we recognise. Check the spelling and try again.`
        )
      }
      if (match.endedOn) {
        return fail(`${entered} ended on ${match.endedOn}.`)
      }
      setValue("")
      onApply(match)
    }, 600)
  }

  return (
    <section data-slot="discount-code" className="border-t px-5 py-4">
      <form noValidate onSubmit={submit}>
        <Field className="gap-1.5">
          <FieldLabel>Discount code</FieldLabel>
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              value={value}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => {
                setValue(event.currentTarget.value)
                if (error) setError(null)
              }}
              className="uppercase"
            />
            <Button
              type="submit"
              variant="outline"
              loading={checking}
              className="w-20 shrink-0"
            >
              Apply
            </Button>
          </div>
        </Field>
        {/* Errors sit under the field and are read out once. */}
        {error ? (
          <p
            id={errorId}
            role="alert"
            data-slot="discount-code-error"
            className="mt-1.5 text-sm font-medium text-destructive"
          >
            {error}
          </p>
        ) : null}
      </form>

      <AnimatePresence initial={false}>
        {applied ? (
          <motion.div
            key={applied.code}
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
            <div className="pt-3">
              <motion.div
                data-slot="discount-chip"
                initial={{ scale: 0.92 }}
                animate={{ scale: 1 }}
                transition={{ duration: duration.base, ease: ease.out }}
                className="inline-flex h-8 items-center gap-2 rounded-full bg-muted pr-1 pl-3 text-sm"
              >
                <TagIcon
                  aria-hidden
                  className="size-3.5 text-muted-foreground"
                />
                <span className="font-medium tracking-wide">
                  {applied.code}
                </span>
                <span className="text-muted-foreground">
                  {applied.percent}% off
                </span>
                <button
                  type="button"
                  aria-label={`Remove discount ${applied.code}`}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => {
                    onRemove()
                    // The button goes with the chip; the field is the
                    // natural place to carry on.
                    inputRef.current?.focus()
                  }}
                >
                  <XIcon aria-hidden className="size-3.5" />
                </button>
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  )
}

export default function Preview() {
  const [applied, setApplied] = React.useState<Code | null>(null)
  // Quantity changes re-price the discount; say so in the same sentence.
  const cart = useExtrasCart(initialLines, (subtotal) =>
    applied
      ? `${applied.code} saves ${formatMoney(discountOf(subtotal, applied))}.`
      : ""
  )
  const reducedMotion = useReducedMotion()
  const discount = discountOf(cart.subtotal, applied)
  const total = cart.subtotal - discount

  return (
    <PreviewCanvas className="gap-3 py-5">
      <CartPanel
        cart={cart}
        totals={
          <>
            <TotalsRow label="Subtotal" value={formatMoney(cart.subtotal)} />
            <AnimatePresence initial={false}>
              {applied ? (
                <motion.div
                  key="discount"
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
                    label={`Discount (${applied.code})`}
                    value={`−${formatMoney(discount)}`}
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
        <DiscountCode
          applied={applied}
          onApply={(code) => {
            setApplied(code)
            const saving = discountOf(cart.subtotal, code)
            cart.announce(
              `${code.code} applied: ${code.percent}% off, you save ${formatMoney(saving)}. Total ${formatMoney(cart.subtotal - saving)}.`
            )
          }}
          onRemove={() => {
            const code = applied
            setApplied(null)
            cart.announce(
              `${code?.code ?? "Discount"} removed. Total ${formatMoney(cart.subtotal)}.`
            )
          }}
        />
      </CartPanel>
      <CartStatus message={cart.status} />
      <PreviewHint>
        The demo accepts HALVARD10 (10% off). WELCOME5 shows an expired code;
        anything else is unknown.
      </PreviewHint>
    </PreviewCanvas>
  )
}
