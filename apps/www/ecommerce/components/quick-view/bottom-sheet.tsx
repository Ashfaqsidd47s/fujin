"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { SlidersHorizontalIcon, XIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { Price } from "@/ecommerce/ui/price"
import { Button } from "@/registry/fujin/ui/button"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import {
  AddedNote,
  AddToBagButton,
  choosableOptions,
  MediaStack,
  OptionGroups,
  pickProducts,
  QuickViewPage,
  stayOnPage,
  triggerClassName,
  useProductChoice,
  useQuickAdd,
  useQuickCart,
} from "./shared"

const store = stores.food

const products = pickProducts(store, [
  "food-huila-pink-bourbon",
  "food-hearth-espresso",
  "food-ceramic-cone-dripper",
  "food-uji-ceremonial-matcha",
  "food-early-harvest-olive-oil",
  "food-raw-wildflower-honey",
  "food-dark-milk-bar",
  "food-speckled-stoneware-mug",
])

const quickView = DialogPrimitive.createHandle<unknown>()

function SheetBody({
  product,
  bagCount,
  onAdd,
}: {
  product: Product
  bagCount: number
  onAdd: (
    product: Product,
    quantity: number,
    options: Record<string, string>
  ) => void
}) {
  const choice = useProductChoice(product)
  const [quantity, setQuantity] = React.useState(1)
  const max = Math.max(1, Math.min(product.inventory, 12))
  const quick = useQuickAdd({ product, choice, quantity, bagCount, onAdd })

  return (
    <>
      {/*
       * A compact header keeps the product in view while choosing: a small
       * photograph that follows the chosen colour, the name and the price.
       */}
      <div className="flex shrink-0 items-start gap-3 border-b px-4 pt-4 pb-4">
        <MediaStack
          product={product}
          index={choice.imageIndex}
          ratio={1}
          sizes="72px"
          className="w-18 shrink-0 rounded-md"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1 pr-1">
          <SheetTitle className="text-base leading-snug font-medium">
            {product.title}
          </SheetTitle>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            showSaving
            className="text-sm"
          />
          <SheetDescription className="line-clamp-2 text-xs">
            {product.blurb}
          </SheetDescription>
        </div>
        <SheetClose
          aria-label="Close"
          render={
            <Button
              variant="ghost"
              size="icon"
              className="-mt-1 -mr-1 shrink-0 rounded-full text-muted-foreground"
            />
          }
        >
          <XIcon aria-hidden />
        </SheetClose>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5">
        {choosableOptions(product).length > 0 ? (
          <OptionGroups product={product} choice={choice} size="large" />
        ) : (
          <p className="text-sm text-muted-foreground">
            One size. Choose how many below.
          </p>
        )}
        <a
          href="#"
          onClick={stayOnPage}
          className="mt-6 inline-flex min-h-6 w-fit items-center rounded-sm text-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          View full details
        </a>
      </div>

      {/* Quantity and the add button sit at the bottom, under the thumb. */}
      <div
        data-slot="quick-view-footer"
        className="flex shrink-0 flex-col gap-2 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex gap-2">
          <NumberField
            value={quantity}
            min={1}
            max={max}
            disabled={!choice.available}
            onValueChange={(value) =>
              setQuantity(Math.min(max, Math.max(1, value ?? 1)))
            }
            className="w-34 shrink-0"
          >
            <NumberFieldGroup className="h-12">
              <NumberFieldDecrement
                aria-label="Decrease quantity"
                className="w-11"
              />
              <NumberFieldInput aria-label="Quantity" />
              <NumberFieldIncrement
                aria-label="Increase quantity"
                className="w-11"
              />
            </NumberFieldGroup>
          </NumberField>
          <AddToBagButton
            product={product}
            choice={choice}
            quantity={quantity}
            added={quick.added}
            onAdd={quick.add}
            className="h-12"
          />
        </div>
        <AddedNote message={quick.message} className="min-h-8 text-xs" />
      </div>
    </>
  )
}

function BottomSheetQuickView() {
  const cart = useQuickCart()

  return (
    <>
      <QuickViewPage
        store={store}
        title="The pantry"
        products={products}
        bagCount={cart.count}
        hint="Tap Choose options: size, grind and quantity open in a sheet from the bottom."
        action={(product) => (
          <SheetTrigger
            handle={quickView}
            payload={product}
            className={triggerClassName}
          >
            <SlidersHorizontalIcon aria-hidden className="size-4" />
            Choose options
            <span className="sr-only">, {product.title}</span>
          </SheetTrigger>
        )}
      />
      <Sheet handle={quickView}>
        {({ payload }) => {
          const product = payload as Product | undefined
          if (!product) return null
          return (
            <SheetContent
              side="bottom"
              showCloseButton={false}
              data-slot="quick-view"
              className="max-h-[85dvh] gap-0 overflow-hidden rounded-t-2xl p-0 sm:inset-x-auto sm:left-1/2 sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:border-x"
            >
              <SheetBody
                key={product.id}
                product={product}
                bagCount={cart.count}
                onAdd={cart.addToBag}
              />
            </SheetContent>
          )
        }}
      </Sheet>
    </>
  )
}

export default function Preview() {
  return <BottomSheetQuickView />
}
