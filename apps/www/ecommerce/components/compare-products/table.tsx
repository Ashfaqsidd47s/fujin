"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Switch } from "@/registry/fujin/ui/switch"

import {
  AddToBagButton,
  SpecTable,
  stayOnPage,
  StoreBar,
  useCompareBag,
} from "./parts"
import { audioProducts, audioSpecs, isUniform } from "./specs"

const products = audioProducts
const sameRows = audioSpecs.filter((row) => isUniform(row, products))

function ComparisonTable() {
  const bag = useCompareBag()
  const [differencesOnly, setDifferencesOnly] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const switchId = React.useId()

  const rows = differencesOnly
    ? audioSpecs.filter((row) => !isUniform(row, products))
    : audioSpecs

  return (
    <div className="min-h-svh bg-background">
      <StoreBar bagCount={bag.count} />
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-16 md:px-8 md:pt-8">
        <p className="text-xs text-muted-foreground">
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Audio
          </a>
          <span aria-hidden className="px-1.5">
            /
          </span>
          Compare
        </p>
        <section data-slot="compare-products" aria-labelledby="compare-title">
          <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <h1
                id="compare-title"
                className="font-serif text-3xl md:text-4xl"
              >
                Which Halvard is yours?
              </h1>
              <p className="mt-2 text-sm text-pretty text-muted-foreground">
                Noise cancelling, battery life and weight across our four
                listening products, side by side.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-md border px-3 py-2 md:shrink-0">
              <Switch
                id={switchId}
                checked={differencesOnly}
                onCheckedChange={(checked) => {
                  setDifferencesOnly(checked)
                  setMessage(
                    checked
                      ? `Showing only the rows that differ. ${sameRows.length} identical rows hidden.`
                      : "Showing all rows."
                  )
                }}
              />
              <div className="flex flex-col">
                <label
                  htmlFor={switchId}
                  className="cursor-pointer text-sm select-none"
                >
                  Show differences only
                </label>
                {/*
                 * Always one line tall, so the header never shifts. Hidden
                 * from screen readers: the live region says the same.
                 */}
                <span
                  aria-hidden
                  className="text-xs text-muted-foreground tabular-nums"
                >
                  {differencesOnly
                    ? `${sameRows.length} identical rows hidden`
                    : `${audioSpecs.length} rows`}
                </span>
              </div>
            </div>
          </div>
          <PreviewHint className="mx-0 mt-4 text-left">
            Turn on “Show differences only” to hide rows that are the same for
            all four. On a phone, scroll the table sideways: the first column
            stays put.
          </PreviewHint>

          {/* Fades as one piece, so a changed set of rows reads as one step. */}
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={differencesOnly ? "differences" : "all"}
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                transition: { duration: duration.base, ease: ease.out },
              }}
              exit={{
                opacity: 0,
                transition: { duration: duration.fast, ease: ease.in },
              }}
            >
              <SpecTable
                products={products}
                rows={rows}
                grouped
                caption="Halvard headphones, earbuds and speaker compared"
                action={(product) => (
                  <AddToBagButton
                    product={product}
                    onAdd={(item) => {
                      bag.addToBag(item)
                      setMessage(`${item.title} added to your bag.`)
                    }}
                    className="mt-1 h-9 w-full"
                  />
                )}
                className="mt-8 -mr-4 pr-4 md:mr-0 md:pr-0"
              />
            </motion.div>
          </AnimatePresence>
          {differencesOnly ? (
            <p className="mt-4 text-xs text-muted-foreground">
              Hidden because all four are the same:{" "}
              {sameRows.map((row) => row.label.toLowerCase()).join(", ")}.
            </p>
          ) : null}
        </section>
      </main>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  )
}

export default function Preview() {
  return <ComparisonTable />
}
