"use client"

import * as React from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { spring } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { cn } from "@/lib/utils"

import {
  AddToBagButton,
  ChangingText,
  PickerLayout,
  PickerMedia,
} from "./picker-layout"

const product = stores.tech.products[7]!
const [bandOption, caseOption] = product.options as [
  (typeof product.options)[number],
  (typeof product.options)[number],
]

/*
 * Stock is per combination, not per value: the orange band is still made
 * in 45 mm but has sold out in 49 mm. A store would read this from its
 * variants; here it is written out for the demo.
 */
const soldOutCombinations = new Set(["Orange|49 mm"])

function isAvailable(band: string, size: string) {
  const bandValue = bandOption.values.find((value) => value.label === band)
  if (bandValue?.available === false) return false
  return !soldOutCombinations.has(`${band}|${size}`)
}

function OptionHeading({
  id,
  name,
  value,
}: {
  id: string
  name: string
  value: string
}) {
  return (
    <p id={id} className="text-sm">
      <span className="text-muted-foreground">{name}: </span>
      <ChangingText value={value} className="font-medium" />
    </p>
  )
}

function SwatchesAndPills() {
  const [band, setBand] = React.useState("Pale yellow")
  const [size, setSize] = React.useState("45 mm")
  const bandId = React.useId()
  const sizeId = React.useId()

  const bandValue = bandOption.values.find((value) => value.label === band)
  // A colour with no photograph of its own keeps the last photo shown and
  // says so, instead of showing a different colour as if it were this one.
  const [shownIndex, setShownIndex] = React.useState(0)
  const imageIndex = bandValue?.imageIndex ?? shownIndex
  const image = product.images[imageIndex]!
  const shownBand =
    bandOption.values.find((value) => value.imageIndex === imageIndex)?.label ??
    band

  const available = isAvailable(band, size)
  const bandSoldOut = bandValue?.available === false

  const stockMessage = bandSoldOut
    ? `${band} is sold out in every size.`
    : available
      ? "In stock. Pre-orders ship from 15 January."
      : `${band} is sold out in ${size}. ${
          caseOption.values
            .filter((value) => isAvailable(band, value.label))
            .map((value) => value.label)
            .join(" and ") || "No other size"
        } is available.`

  return (
    <PickerLayout
      media={
        <PickerMedia
          image={image}
          note={shownBand !== band ? `Shown in ${shownBand}` : null}
        />
      }
    >
      <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
        {product.vendor}
      </p>
      <h1 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">
        {product.title}
      </h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Price price={product.price} className="text-lg" />
        <Rating
          value={product.rating.average}
          count={product.rating.count}
          className="text-xs"
        />
      </div>

      <div data-slot="variant-picker" className="mt-8 flex flex-col gap-7">
        <div data-slot="variant-picker-option" className="flex flex-col gap-3">
          <OptionHeading id={bandId} name={bandOption.name} value={band} />
          <RadioGroup
            aria-labelledby={bandId}
            value={band}
            onValueChange={(value) => {
              const next = bandOption.values.find(
                (candidate) => candidate.label === value
              )
              if (next?.imageIndex !== undefined) setShownIndex(next.imageIndex)
              setBand(value as string)
            }}
            className="flex flex-wrap gap-2"
          >
            {bandOption.values.map((value) => {
              const soldOut = value.available === false
              return (
                <Radio.Root
                  key={value.label}
                  value={value.label}
                  data-slot="variant-picker-swatch"
                  aria-label={`${value.label}${soldOut ? ", sold out" : ""}`}
                  className="group relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {value.label === band ? (
                    <motion.span
                      layoutId="band-marker"
                      transition={spring.snappy}
                      aria-hidden
                      className="absolute inset-0 rounded-full border-2 border-foreground"
                    />
                  ) : null}
                  <span
                    aria-hidden
                    className={cn(
                      "relative size-8 overflow-hidden rounded-full ring-1 ring-foreground/15 ring-inset",
                      soldOut && "opacity-60"
                    )}
                    style={{ backgroundColor: value.color }}
                  >
                    {soldOut ? (
                      // The struck-through line, drawn corner to corner.
                      <span className="absolute top-1/2 left-1/2 h-px w-[140%] -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-background" />
                    ) : null}
                  </span>
                </Radio.Root>
              )
            })}
          </RadioGroup>
        </div>

        <div data-slot="variant-picker-option" className="flex flex-col gap-3">
          <OptionHeading id={sizeId} name={caseOption.name} value={size} />
          <RadioGroup
            aria-labelledby={sizeId}
            value={size}
            onValueChange={(value) => setSize(value as string)}
            className="flex flex-wrap gap-2"
          >
            {caseOption.values.map((value) => {
              const soldOut = !isAvailable(band, value.label)
              const selected = value.label === size
              return (
                <Radio.Root
                  key={value.label}
                  value={value.label}
                  data-slot="variant-picker-pill"
                  data-sold-out={soldOut ? "" : undefined}
                  className={cn(
                    "relative inline-flex h-11 min-w-20 cursor-pointer items-center justify-center rounded-full border px-5 text-sm transition-colors duration-150 outline-none hover:border-foreground/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    soldOut && "border-dashed text-muted-foreground"
                  )}
                >
                  {selected ? (
                    <motion.span
                      layoutId="case-marker"
                      transition={spring.snappy}
                      aria-hidden
                      className="absolute -inset-px rounded-full bg-foreground"
                    />
                  ) : null}
                  <span
                    className={cn(
                      "relative transition-colors duration-150",
                      selected && "text-background",
                      soldOut && "line-through decoration-1"
                    )}
                  >
                    {value.label}
                    {soldOut ? (
                      <span className="sr-only">, sold out</span>
                    ) : null}
                  </span>
                </Radio.Root>
              )
            })}
          </RadioGroup>
        </div>

        <div className="flex flex-col gap-3">
          <p
            data-slot="variant-picker-stock"
            aria-live="polite"
            className={cn(
              "flex min-h-10 items-start gap-2 text-sm",
              available ? "text-muted-foreground" : "text-destructive"
            )}
          >
            <span
              aria-hidden
              className={cn(
                "mt-1.5 size-2 shrink-0 rounded-full",
                available ? "bg-success" : "bg-destructive"
              )}
            />
            {stockMessage}
          </p>
          <AddToBagButton
            label="Pre-order"
            soldOut={!available}
            summary={`${product.title}, ${band} band, ${size}`}
          />
        </div>
      </div>
    </PickerLayout>
  )
}

export default function Preview() {
  return (
    <>
      <SwatchesAndPills />
      <PreviewHint className="mb-8">
        Pick Orange, then 49 mm: that pairing is sold out. Black is sold out in
        every size.
      </PreviewHint>
    </>
  )
}
