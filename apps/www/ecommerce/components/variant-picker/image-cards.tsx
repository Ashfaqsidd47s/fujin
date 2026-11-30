"use client"

import * as React from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { CheckIcon, Layers2Icon, SquareIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"

import {
  AddToBagButton,
  ChangingText,
  PickerLayout,
  PickerMedia,
} from "./picker-layout"

const product = stores.home.products[4]!
const [glazeOption, sizeOption] = product.options as [
  (typeof product.options)[number],
  (typeof product.options)[number],
]

// One line per glaze, in the shop's voice, so each card says more than a
// swatch could.
const glazeNotes: Record<string, string> = {
  Oat: "Warm satin cream",
  "Sage Speckle": "Pale green, iron-flecked",
}

const sizes: Record<
  string,
  { plates: number; note: string; icon: React.ElementType }
> = {
  Single: { plates: 1, note: "One plate, Ø 27 cm", icon: SquareIcon },
  "Set of four": { plates: 4, note: "Four plates, boxed", icon: Layers2Icon },
}

const cardClassName =
  "group relative flex cursor-pointer items-center gap-3 rounded-lg border p-2 pr-3 text-left transition-colors duration-150 outline-none hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[checked]:border-foreground data-[checked]:ring-1 data-[checked]:ring-foreground"

/* A tick that pops in on the chosen card, so selection is not colour alone. */
function SelectedTick({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {visible ? (
        <motion.span
          aria-hidden
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ duration: duration.base, ease: ease.out }}
          className="absolute -top-2 -right-2 inline-flex size-5 items-center justify-center rounded-full bg-foreground text-background"
        >
          <CheckIcon className="size-3" strokeWidth={3} />
        </motion.span>
      ) : null}
    </AnimatePresence>
  )
}

function ImageCards() {
  const [glaze, setGlaze] = React.useState("Oat")
  const [size, setSize] = React.useState("Single")
  const glazeId = React.useId()
  const sizeId = React.useId()

  const glazeValue = glazeOption.values.find((value) => value.label === glaze)
  const image = product.images[glazeValue?.imageIndex ?? 0]!
  const plates = sizes[size]?.plates ?? 1

  return (
    <PickerLayout media={<PickerMedia image={image} />}>
      <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
        {product.vendor}
      </p>
      <h1 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">
        {product.title}
      </h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Price
          price={product.price * plates}
          compareAtPrice={
            product.compareAtPrice ? product.compareAtPrice * plates : undefined
          }
          showSaving
          className="text-lg"
        />
        <Rating
          value={product.rating.average}
          count={product.rating.count}
          className="text-xs"
        />
      </div>

      <div data-slot="variant-picker" className="mt-8 flex flex-col gap-7">
        <div data-slot="variant-picker-option" className="flex flex-col gap-3">
          <p id={glazeId} className="text-sm">
            <span className="text-muted-foreground">{glazeOption.name}: </span>
            <ChangingText value={glaze} className="font-medium" />
          </p>
          <RadioGroup
            aria-labelledby={glazeId}
            value={glaze}
            onValueChange={(value) => setGlaze(value as string)}
            className="grid grid-cols-2 gap-3"
          >
            {glazeOption.values.map((value) => {
              const photo = product.images[value.imageIndex ?? 0]!
              return (
                <Radio.Root
                  key={value.label}
                  value={value.label}
                  data-slot="variant-picker-card"
                  className={cardClassName}
                >
                  <span className="size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                    <StoreImage image={photo} ratio={1} sizes="56px" alt="" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-medium">{value.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {glazeNotes[value.label]}
                    </span>
                  </span>
                  <SelectedTick visible={value.label === glaze} />
                </Radio.Root>
              )
            })}
          </RadioGroup>
        </div>

        <div data-slot="variant-picker-option" className="flex flex-col gap-3">
          <p id={sizeId} className="text-sm">
            <span className="text-muted-foreground">{sizeOption.name}: </span>
            <ChangingText value={size} className="font-medium" />
          </p>
          <RadioGroup
            aria-labelledby={sizeId}
            value={size}
            onValueChange={(value) => setSize(value as string)}
            className="grid grid-cols-2 gap-3"
          >
            {sizeOption.values.map((value) => {
              const detail = sizes[value.label]!
              const Icon = detail.icon
              return (
                <Radio.Root
                  key={value.label}
                  value={value.label}
                  data-slot="variant-picker-card"
                  className={cardClassName}
                >
                  <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <Icon aria-hidden className="size-6" strokeWidth={1.5} />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-medium">{value.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {detail.note}
                    </span>
                  </span>
                  <SelectedTick visible={value.label === size} />
                </Radio.Root>
              )
            })}
          </RadioGroup>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            {plates > 1
              ? `${plates} plates at ${formatMoney(product.price)} each. Every one varies slightly in glaze and speckle.`
              : "Thrown by hand, so each plate varies slightly in glaze and speckle."}
          </p>
          <AddToBagButton
            summary={`${product.title}, ${glaze}, ${size.toLowerCase()}`}
          />
        </div>
      </div>
    </PickerLayout>
  )
}

export default function Preview() {
  return (
    <>
      <ImageCards />
      <PreviewHint className="mb-8">
        Choose a glaze to change the photo, then a size to see the price change.
      </PreviewHint>
    </>
  )
}
