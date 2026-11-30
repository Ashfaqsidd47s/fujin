"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { PlusIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { Price } from "@/ecommerce/ui/price"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"

import {
  AddedNote,
  AddToBagButton,
  choosableOptions,
  isSoldOut,
  OptionGroups,
  pickProducts,
  QuickViewPage,
  stayOnPage,
  triggerClassName,
  useProductChoice,
  useQuickAdd,
  useQuickCart,
} from "./shared"

const store = stores.beauty

const products = pickProducts(store, [
  "beauty-golden-hour-face-oil",
  "beauty-night-renewal-serum",
  "beauty-amber-body-oil",
  "beauty-tinted-lip-balm",
  "beauty-cedar-hand-wash",
  "beauty-evening-ritual-set",
  "beauty-neroli-toning-mist",
  "beauty-kaolin-clay-mask",
])

const quickAdd = PopoverPrimitive.createHandle<unknown>()

function PopoverBody({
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
  const quick = useQuickAdd({ product, choice, bagCount, onAdd })
  const hasOptions = choosableOptions(product).length > 0

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3 pr-6">
        <div className="flex min-w-0 flex-col gap-0.5">
          <PopoverTitle>{product.title}</PopoverTitle>
          <PopoverDescription>
            {hasOptions ? "Choose an option to add it." : "One size."}
          </PopoverDescription>
        </div>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="shrink-0 flex-col items-end gap-0 text-sm"
        />
      </div>
      <OptionGroups product={product} choice={choice} />
      <div className="flex flex-col gap-1.5">
        <AddToBagButton
          product={product}
          choice={choice}
          added={quick.added}
          onAdd={quick.add}
          className="h-10"
        />
        <AddedNote message={quick.message} className="min-h-8 text-xs" />
      </div>
      <a
        href="#"
        onClick={stayOnPage}
        className="-mt-2 w-fit rounded-sm text-xs font-medium underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        View full details
      </a>
    </div>
  )
}

function PopoverQuickView() {
  const cart = useQuickCart()

  return (
    <>
      <QuickViewPage
        store={store}
        title="Skin & body"
        products={products}
        bagCount={cart.count}
        hint="Press Quick add: a small panel opens from the button to pick a size and add."
        action={(product) =>
          isSoldOut(product) ? (
            <button type="button" disabled className={triggerClassName}>
              Sold out
            </button>
          ) : (
            <PopoverTrigger
              handle={quickAdd}
              payload={product}
              className={triggerClassName}
            >
              <PlusIcon aria-hidden className="size-4" />
              Quick add
              <span className="sr-only">, {product.title}</span>
            </PopoverTrigger>
          )
        }
      />
      <Popover handle={quickAdd}>
        {({ payload }) => {
          const product = payload as Product | undefined
          if (!product) return null
          return (
            <PopoverContent
              side="top"
              align="center"
              sideOffset={8}
              showClose
              data-slot="quick-view"
              className="ease-out-quint data-[ending-style]:ease-in-quart w-80 max-w-[calc(100vw-2rem)] duration-200 data-[ending-style]:duration-150"
            >
              <PopoverBody
                key={product.id}
                product={product}
                bagCount={cart.count}
                onAdd={cart.addToBag}
              />
            </PopoverContent>
          )
        }}
      </Popover>
    </>
  )
}

export default function Preview() {
  return <PopoverQuickView />
}
