"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { ArrowRightIcon, EyeIcon, XIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { Button } from "@/registry/fujin/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/registry/fujin/ui/dialog"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"

import {
  AddedNote,
  AddToBagButton,
  MediaStack,
  OptionGroups,
  pickProducts,
  QuickViewPage,
  stayOnPage,
  Thumbnails,
  triggerClassName,
  useProductChoice,
  useQuickAdd,
  useQuickCart,
} from "./shared"

const store = stores.fashion

const products = pickProducts(store, [
  "lo-hale-wrap-coat",
  "lo-lumen-mohair-crewneck",
  "lo-holt-chelsea-boot",
  "lo-vela-top-handle-bag",
  "lo-corso-knitted-polo",
  "lo-sora-linen-smock-dress",
  "lo-reed-straight-jean",
  "lo-lido-sunglasses",
])

// One dialog serves every tile; each trigger hands it its product, and
// focus returns to that trigger on close.
const quickView = DialogPrimitive.createHandle<unknown>()

function ModalBody({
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
  const max = Math.max(1, Math.min(product.inventory, 10))
  const quick = useQuickAdd({ product, choice, quantity, bagCount, onAdd })

  return (
    <div className="grid md:grid-cols-2">
      <div className="flex flex-col gap-3 p-4 md:p-6 md:pr-3">
        <MediaStack
          product={product}
          index={choice.imageIndex}
          ratio={4 / 5}
          sizes="(min-width: 768px) 420px, calc(100vw - 4rem)"
          className="rounded-md"
        />
        <Thumbnails
          images={product.images}
          index={choice.imageIndex}
          onSelect={choice.setImageIndex}
        />
      </div>

      <div className="flex flex-col gap-5 px-4 pb-5 md:max-h-[min(46rem,calc(100dvh-2rem))] md:overflow-y-auto md:py-6 md:pr-6 md:pl-3">
        <div className="flex flex-col gap-2 md:pr-8">
          <p className="text-xs tracking-wide text-muted-foreground uppercase">
            {product.vendor}
          </p>
          <DialogTitle className="font-serif text-2xl leading-tight font-normal md:text-3xl">
            {product.title}
          </DialogTitle>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            showSaving
            className="text-lg"
          />
          <Rating
            value={product.rating.average}
            count={product.rating.count}
            className="text-xs"
          />
        </div>
        <DialogDescription className="leading-relaxed">
          {product.description}
        </DialogDescription>

        <OptionGroups product={product} choice={choice} />

        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <NumberField
              value={quantity}
              min={1}
              max={max}
              disabled={!choice.available}
              onValueChange={(value) =>
                setQuantity(Math.min(max, Math.max(1, value ?? 1)))
              }
              className="w-32 shrink-0"
            >
              <NumberFieldGroup className="h-11">
                <NumberFieldDecrement aria-label="Decrease quantity" />
                <NumberFieldInput aria-label="Quantity" />
                <NumberFieldIncrement aria-label="Increase quantity" />
              </NumberFieldGroup>
            </NumberField>
            <AddToBagButton
              product={product}
              choice={choice}
              quantity={quantity}
              added={quick.added}
              onAdd={quick.add}
            />
          </div>
          <AddedNote message={quick.message} className="min-h-10" />
        </div>

        <a
          href="#"
          onClick={stayOnPage}
          className="inline-flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          View full details
          <ArrowRightIcon aria-hidden className="size-4" />
        </a>
      </div>
    </div>
  )
}

function ModalQuickView() {
  const cart = useQuickCart()

  return (
    <>
      <QuickViewPage
        store={store}
        title="Autumn edit"
        products={products}
        bagCount={cart.count}
        hint="Press Quick view on any product to choose options and add it without leaving the grid."
        action={(product) => (
          <DialogTrigger
            handle={quickView}
            payload={product}
            className={triggerClassName}
          >
            <EyeIcon aria-hidden className="size-4" />
            Quick view
            <span className="sr-only">, {product.title}</span>
          </DialogTrigger>
        )}
      />
      <Dialog handle={quickView}>
        {({ payload }) => {
          const product = payload as Product | undefined
          if (!product) return null
          return (
            <DialogContent
              showCloseButton={false}
              data-slot="quick-view"
              className="gap-0 p-0 sm:max-w-4xl"
            >
              <ModalBody
                key={product.id}
                product={product}
                bagCount={cart.count}
                onAdd={cart.addToBag}
              />
              {/* Solid, so it reads over the photograph on a phone. */}
              <DialogClose
                aria-label="Close quick view"
                render={
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className="absolute top-3 right-3 z-10 rounded-full bg-background dark:bg-background"
                  />
                }
              >
                <XIcon aria-hidden />
              </DialogClose>
            </DialogContent>
          )
        }}
      </Dialog>
    </>
  )
}

export default function Preview() {
  return <ModalQuickView />
}
