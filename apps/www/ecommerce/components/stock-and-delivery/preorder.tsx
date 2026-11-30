"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

import {
  AddButton,
  defaultSelection,
  findProduct,
  OptionPicker,
  ProductShell,
  useDemoBag,
} from "./parts"

const store = stores.fashion
const product = findProduct(store, "sora-linen-smock-dress")
const sizeOption = product.options.find((option) => option.name === "Size")

/** Pieces cut in this run; `product.inventory` is how many are unclaimed. */
const RUN_SIZE = 60
const DISPATCH = "9 March"

type Stage = { label: string; when: string; state: "done" | "now" | "next" }

/*
 * The atelier's real schedule for this run, as a store would publish it in
 * a metafield. Stages are facts with dates, not a progress bar that creeps
 * forward to suggest urgency.
 */
const stages: Stage[] = [
  { label: "Linen woven", when: "January", state: "done" },
  { label: "Cut", when: "February", state: "done" },
  { label: "Sewing", when: "Now", state: "now" },
  { label: "Finishing", when: "Early March", state: "next" },
  { label: "Dispatch", when: `From ${DISPATCH}`, state: "next" },
]

const current = stages.findIndex((stage) => stage.state === "now")
// The line runs to the current stage's dot, plus half a step into it.
const progress = (current + 0.5) / (stages.length - 1)

function StageDot({ state }: { state: Stage["state"] }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative z-10 flex size-5 shrink-0 items-center justify-center rounded-full border-2 bg-background",
        state === "done" && "border-foreground bg-foreground text-background",
        state === "now" && "border-foreground",
        state === "next" && "border-muted-foreground/40"
      )}
    >
      {state === "done" ? (
        <CheckIcon className="size-3" strokeWidth={3} />
      ) : null}
      {state === "now" ? (
        <span className="size-2 rounded-full bg-foreground" />
      ) : null}
    </span>
  )
}

/*
 * One list, two layouts: a row of stages along a line on wide screens, and
 * a vertical timeline on phones where five labels would not fit across.
 */
function ProductionLine() {
  return (
    <div data-slot="preorder-progress" className="relative">
      {/* The track and its fill, horizontal from md up. */}
      <div
        aria-hidden
        className="absolute top-2.5 right-[10%] left-[10%] hidden h-0.5 -translate-y-1/2 bg-muted md:block"
      >
        <motion.div
          className="h-full origin-left bg-foreground"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: progress }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: duration.slower, ease: ease.out }}
        />
      </div>
      {/* The same, vertical below md. */}
      <div
        aria-hidden
        className="absolute top-2.5 bottom-2.5 left-2.5 w-0.5 -translate-x-1/2 bg-muted md:hidden"
      >
        <motion.div
          className="w-full origin-top bg-foreground"
          style={{ height: "100%" }}
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: progress }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: duration.slower, ease: ease.out }}
        />
      </div>
      <ol className="relative flex flex-col gap-3 md:grid md:grid-cols-5 md:gap-0">
        {stages.map((stage) => (
          <li
            key={stage.label}
            aria-current={stage.state === "now" ? "step" : undefined}
            className="flex items-center gap-3 md:flex-col md:items-center md:gap-2 md:text-center"
          >
            <StageDot state={stage.state} />
            <span className="flex flex-wrap items-baseline gap-x-2 text-sm md:flex-col md:items-center md:gap-0">
              <span
                className={cn(
                  "font-medium",
                  stage.state === "next" && "text-muted-foreground"
                )}
              >
                {stage.label}
                <span className="sr-only">
                  {stage.state === "done"
                    ? ", done"
                    : stage.state === "now"
                      ? ", in progress"
                      : ", to come"}
                </span>
              </span>
              <span className="text-xs text-muted-foreground">
                {stage.when}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Preorder({ soldOut }: { soldOut: boolean }) {
  return (
    <section
      data-slot="preorder"
      aria-labelledby="preorder-title"
      className="flex flex-col gap-4 rounded-xl border p-4"
    >
      <div className="flex flex-col gap-1">
        <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
          Pre-order
        </p>
        <h2 id="preorder-title" className="text-base font-medium">
          Dispatches from {DISPATCH}
        </h2>
        <p className="text-sm text-muted-foreground">
          {soldOut
            ? "This size is spoken for in this run."
            : `Made in our atelier in small runs. ${product.inventory} of ${RUN_SIZE} left in this one.`}
        </p>
      </div>
      <ProductionLine />
    </section>
  )
}

export default function Preview() {
  const { cart, add } = useDemoBag()
  const [selection, setSelection] = React.useState(() =>
    defaultSelection(product)
  )
  const size = selection.Size ?? ""
  const soldOut =
    sizeOption?.values.find((value) => value.label === size)?.available ===
    false

  return (
    <ProductShell
      store={store}
      product={product}
      links={["New in", "Dresses", "Knitwear", "Shirts", "Journal"]}
      cart={cart}
    >
      {sizeOption ? (
        <OptionPicker
          name="preorder-size"
          option={sizeOption}
          value={size}
          onValueChange={(value) =>
            setSelection((current) => ({ ...current, Size: value }))
          }
        />
      ) : null}
      <Preorder soldOut={soldOut} />
      <div className="flex flex-col gap-2">
        <AddButton
          label={soldOut ? "Sold out in this run" : "Pre-order"}
          addedLabel="Pre-ordered"
          disabled={soldOut}
          onAdd={() => add(`a pre-order of ${product.title}, size ${size}`)}
        />
        <p className="text-xs leading-5 text-muted-foreground">
          You pay today and we email when it ships. Cancel for a full refund any
          time before then.
        </p>
      </div>
    </ProductShell>
  )
}
