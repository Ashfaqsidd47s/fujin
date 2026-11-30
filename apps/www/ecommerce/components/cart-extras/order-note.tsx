"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { PreviewCanvas, PreviewHint } from "@/ecommerce/ui/preview"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/fujin/ui/collapsible"
import { Textarea } from "@/registry/fujin/ui/textarea"

import {
  CartPanel,
  CartStatus,
  CharacterCount,
  productById,
  TotalsRow,
  useExtrasCart,
} from "./extras-cart"

const store = stores.food
const NOTE_LIMIT = 250
/** Quiet time after the last keystroke before the note is saved. */
const SAVE_AFTER_MS = 800

const initialLines = [
  createLine(productById(store, "food-hearth-espresso"), 2, {
    Size: "250 g",
    Grind: "Espresso",
  }),
  createLine(productById(store, "food-raw-wildflower-honey"), 1, {
    Size: "250 g",
  }),
]

type SaveState = "idle" | "unsaved" | "saving" | "saved"

/*
 * Saves itself: a pause in typing (or leaving the field) sends the note to
 * the cart, as Shopify's cart note attribute would be updated. The state
 * line says which of "Saving…" or "Saved" is true, so nobody wonders
 * whether they need to press something.
 */
function useAutosavedNote() {
  const [draft, setDraft] = React.useState("")
  const [saved, setSaved] = React.useState("")
  const [state, setState] = React.useState<SaveState>("idle")
  const over = draft.length > NOTE_LIMIT

  // The request stand-in: a short round trip, then the cart has the note.
  const save = React.useCallback((value: string) => {
    setState("saving")
    window.setTimeout(() => {
      setSaved(value)
      setState("saved")
    }, 400)
  }, [])

  React.useEffect(() => {
    if (state !== "unsaved" || over) return
    const timer = window.setTimeout(() => save(draft), SAVE_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [draft, state, over, save])

  return {
    draft,
    saved,
    state,
    over,
    change: (value: string) => {
      setDraft(value)
      setState(value === saved ? "saved" : "unsaved")
    },
    /** Leaving the field saves straight away instead of waiting. */
    flush: () => {
      if (state === "unsaved" && !over) save(draft)
    },
  }
}

function SavedTick() {
  const reducedMotion = useReducedMotion()
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3.5"
    >
      <motion.path
        d="M3.5 8.5l3 3 6-7"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={
          reducedMotion ? { duration: 0 } : { duration: 0.25, ease: ease.out }
        }
      />
    </svg>
  )
}

function SaveIndicator({ state, over }: { state: SaveState; over: boolean }) {
  const label = over
    ? "Too long to save"
    : state === "saving"
      ? "Saving…"
      : state === "saved"
        ? "Saved"
        : state === "unsaved"
          ? "Not saved yet"
          : ""

  return (
    <span
      aria-hidden
      data-slot="order-note-state"
      data-state={over ? "over" : state}
      className="relative inline-flex h-4 min-w-20 items-center text-xs text-muted-foreground"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {label ? (
          <motion.span
            key={label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.fast, ease: ease.out }}
            className="inline-flex items-center gap-1"
          >
            {state === "saved" && !over ? <SavedTick /> : null}
            {label}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  )
}

function OrderNote() {
  const note = useAutosavedNote()
  const [open, setOpen] = React.useState(false)
  const countId = React.useId()
  const labelId = React.useId()

  return (
    <section data-slot="order-note" className="border-t px-5">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-md py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="min-w-0">
            <span id={labelId} className="block font-medium">
              {note.saved ? "Order note" : "Add a note to your order"}
            </span>
            {/* Closed, the trigger shows what was saved, so it can be checked at a glance. */}
            {!open && note.saved ? (
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                {note.saved}
              </span>
            ) : null}
          </span>
          <ChevronDownIcon
            aria-hidden
            className="ease-out-quint size-4 shrink-0 text-muted-foreground transition-transform duration-250 in-data-panel-open:rotate-180 motion-reduce:transition-none"
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="ease-out-quint duration-250">
          <div className="flex flex-col gap-1.5 px-0.5 pb-4">
            <Textarea
              value={note.draft}
              aria-labelledby={labelId}
              aria-describedby={countId}
              aria-invalid={note.over || undefined}
              onChange={(event) => note.change(event.currentTarget.value)}
              onBlur={note.flush}
              placeholder="Delivery instructions, or a word for the roaster"
              className="max-h-32 min-h-20"
            />
            <div className="flex items-center justify-between gap-3">
              <SaveIndicator state={note.state} over={note.over} />
              <CharacterCount
                id={countId}
                length={note.draft.length}
                limit={NOTE_LIMIT}
              />
            </div>
            {note.over ? (
              <p className="text-xs text-destructive">
                Shorten the note to {NOTE_LIMIT} characters to save it.
              </p>
            ) : null}
          </div>
        </CollapsibleContent>
      </Collapsible>
      {/* Only the outcome is announced; "Saving…" would just be noise. */}
      <p role="status" className="sr-only">
        {note.state === "saved" && note.saved ? "Note saved." : ""}
      </p>
    </section>
  )
}

export default function Preview() {
  const cart = useExtrasCart(initialLines)

  return (
    <PreviewCanvas className="gap-3 py-5">
      <CartPanel
        cart={cart}
        totals={
          <>
            <TotalsRow label="Subtotal" value={formatMoney(cart.subtotal)} />
            <TotalsRow label="Shipping" value="At checkout" />
          </>
        }
      >
        <OrderNote />
      </CartPanel>
      <CartStatus message={cart.status} />
      <PreviewHint>
        Open the note and type: it saves itself when you pause. Close it to see
        the saved note in the row.
      </PreviewHint>
    </PreviewCanvas>
  )
}
