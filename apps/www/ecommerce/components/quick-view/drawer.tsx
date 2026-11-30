"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PanelRightOpenIcon,
  XIcon,
} from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product, ProductOption } from "@/ecommerce/data/types"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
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
  OptionGroups,
  pickProducts,
  QuickViewPage,
  stayOnPage,
  triggerClassName,
  useProductChoice,
  useQuickAdd,
  useQuickCart,
} from "./shared"

const store = stores.home

const products = pickProducts(store, [
  "home-arlo-boucle-lounge-chair",
  "home-merino-throw",
  "home-speckled-dinner-plate",
  "home-column-table-lamp",
  "home-paper-clay-vessels",
  "home-turned-oak-planter",
  "home-haven-sofa",
  "home-round-jute-rug",
])

const quickView = DialogPrimitive.createHandle<unknown>()

const stepClassName =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-full border bg-background outline-none hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring"

function DrawerBody({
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
  const baseChoice = useProductChoice(product)
  const { ref: trackRef, index, goTo } = useSnapCarousel()
  const [quantity, setQuantity] = React.useState(1)
  const max = Math.max(1, Math.min(product.inventory, 10))
  const images = product.images

  // Picking a colour that has its own photograph scrolls the strip to it.
  const choice = {
    ...baseChoice,
    choose: (option: ProductOption, label: string) => {
      baseChoice.choose(option, label)
      const value = option.values.find((candidate) => candidate.label === label)
      if (value?.imageIndex !== undefined) goTo(value.imageIndex)
    },
  }
  const quick = useQuickAdd({ product, choice, quantity, bagCount, onAdd })

  return (
    <>
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {/*
         * A peeking strip: the next photograph shows at the edge, so it is
         * obvious there is more. Swipe, or use the buttons under it.
         */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={`${product.title} photographs`}
          className="pt-5"
        >
          <div
            ref={trackRef}
            data-slot="quick-view-media"
            className="flex snap-x snap-mandatory scroll-px-5 scrollbar-none gap-2 overflow-x-auto overscroll-x-contain px-5"
          >
            {images.map((image, position) => (
              <div
                key={image.src}
                role="group"
                aria-roledescription="slide"
                aria-label={`${position + 1} of ${images.length}`}
                className={cn(
                  "shrink-0 snap-start overflow-hidden rounded-md bg-muted",
                  images.length > 1 ? "w-[84%]" : "w-full"
                )}
              >
                <StoreImage
                  image={image}
                  ratio={4 / 5}
                  sizes="(min-width: 640px) 360px, 84vw"
                />
              </div>
            ))}
          </div>
          {images.length > 1 ? (
            <div className="mt-3 flex items-center justify-between px-5">
              <p
                aria-hidden
                className="text-xs text-muted-foreground tabular-nums"
              >
                {index + 1} / {images.length}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Previous photograph"
                  onClick={() =>
                    goTo((index - 1 + images.length) % images.length)
                  }
                  className={stepClassName}
                >
                  <ChevronLeftIcon aria-hidden className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next photograph"
                  onClick={() => goTo((index + 1) % images.length)}
                  className={stepClassName}
                >
                  <ChevronRightIcon aria-hidden className="size-4" />
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-5 px-5 pt-6 pb-8">
          <div className="flex flex-col gap-2">
            <SheetTitle className="font-serif text-2xl leading-tight font-normal">
              {product.title}
            </SheetTitle>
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
          <SheetDescription className="leading-relaxed">
            {product.description}
          </SheetDescription>
          <OptionGroups product={product} choice={choice} />
          <ul className="flex flex-col gap-1.5 border-t pt-4 text-sm text-muted-foreground">
            {product.features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span
                  aria-hidden
                  className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground"
                />
                {feature}
              </li>
            ))}
          </ul>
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

      {/* The add bar stays in reach however far the details scroll. */}
      <div
        data-slot="quick-view-footer"
        className="flex flex-col gap-2 border-t bg-background px-5 pt-4 pb-3"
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
        <AddedNote message={quick.message} className="min-h-8 text-xs" />
      </div>
    </>
  )
}

function DrawerQuickView() {
  const cart = useQuickCart()

  return (
    <>
      <QuickViewPage
        store={store}
        title="The living room"
        products={products}
        bagCount={cart.count}
        hint="Press Quick view: the product opens in a drawer beside the grid, which stays in view."
        action={(product) => (
          <SheetTrigger
            handle={quickView}
            payload={product}
            className={triggerClassName}
          >
            <PanelRightOpenIcon aria-hidden className="size-4" />
            Quick view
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
              side="right"
              showCloseButton={false}
              data-slot="quick-view"
              className="w-full gap-0 overflow-hidden p-0 sm:max-w-md"
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b px-5">
                <p className="text-sm font-medium">Quick view</p>
                <SheetClose
                  aria-label="Close quick view"
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="-mr-2 text-muted-foreground"
                    />
                  }
                >
                  <XIcon aria-hidden />
                </SheetClose>
              </div>
              <DrawerBody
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
  return <DrawerQuickView />
}
