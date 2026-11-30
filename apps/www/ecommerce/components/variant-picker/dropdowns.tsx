"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { cn } from "@/lib/utils"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/fujin/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/fujin/ui/select"

import {
  AddToBagButton,
  ChangingText,
  PickerLayout,
  PickerMedia,
} from "./picker-layout"

const product = stores.fashion.products[7]!
const [colourOption, sizeOption] = product.options as [
  (typeof product.options)[number],
  (typeof product.options)[number],
]
const colour = colourOption.values[0]!

const sizeItems = sizeOption.values.map((value) => ({
  value: value.label,
  label: value.label,
}))

/*
 * Size starts empty on purpose. Preselecting the first size would put a
 * size in the bag that the shopper never chose; instead the button asks
 * for one, and says so next to the field.
 */
function Dropdowns() {
  const [size, setSize] = React.useState<string | null>(null)
  const [missing, setMissing] = React.useState(false)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  return (
    <PickerLayout media={<PickerMedia image={product.images[0]!} />}>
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

      <div data-slot="variant-picker" className="mt-8 flex flex-col gap-6">
        {/* One colour, so it is stated rather than offered as a choice. */}
        <p className="flex items-center gap-2 text-sm">
          <span
            aria-hidden
            className="size-4 rounded-full ring-1 ring-foreground/15 ring-inset"
            style={{ backgroundColor: colour.color }}
          />
          <span className="text-muted-foreground">{colourOption.name}:</span>
          <span className="font-medium">{colour.label}</span>
        </p>

        <Field invalid={missing} data-slot="variant-picker-option">
          <FieldLabel>{sizeOption.name}</FieldLabel>
          <Select
            items={sizeItems}
            value={size}
            onValueChange={(value) => {
              setSize(value as string | null)
              setMissing(false)
            }}
          >
            <SelectTrigger
              ref={triggerRef}
              data-slot="variant-picker-select"
              className="h-11 w-full"
            >
              <SelectValue placeholder="Choose a size" />
            </SelectTrigger>
            <SelectContent>
              {sizeOption.values.map((value) => {
                const soldOut = value.available === false
                return (
                  <SelectItem
                    key={value.label}
                    value={value.label}
                    disabled={soldOut}
                    className="min-h-10"
                  >
                    <span className="flex flex-1 items-center justify-between gap-6">
                      <span className={cn(soldOut && "line-through")}>
                        {value.label}
                      </span>
                      {soldOut ? (
                        <span className="text-xs text-muted-foreground">
                          Sold out
                        </span>
                      ) : null}
                    </span>
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
          <FieldError match={missing}>
            Choose a size to add these to your bag.
          </FieldError>
          <FieldDescription>{product.features[3]}.</FieldDescription>
        </Field>

        <div className="flex flex-col gap-3">
          <p
            data-slot="variant-picker-stock"
            className="min-h-5 text-sm text-muted-foreground"
          >
            {size ? (
              <ChangingText value={`${size} is in stock and ships tomorrow.`} />
            ) : (
              "Sizes run EU 37 to EU 44."
            )}
          </p>
          <AddToBagButton
            summary={`${product.title}, ${colour.label}, ${size ?? ""}`}
            onAdd={() => {
              if (size) return true
              setMissing(true)
              triggerRef.current?.focus()
              return false
            }}
          />
        </div>
      </div>
    </PickerLayout>
  )
}

export default function Preview() {
  return (
    <>
      <Dropdowns />
      <PreviewHint className="mb-8">
        Press Add to bag first to see the prompt, then open the size menu:
        sold-out sizes are listed but cannot be picked.
      </PreviewHint>
    </>
  )
}
