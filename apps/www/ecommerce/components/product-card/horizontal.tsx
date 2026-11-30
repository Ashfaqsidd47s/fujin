"use client"

import * as React from "react"
import { CheckIcon, TruckIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"

import {
  CardBadge,
  CollectionPage,
  isSoldOut,
  optionSummary,
  pickProducts,
  stayOnPage,
  useCardCart,
  useTransientFlag,
} from "./shared"

const store = stores.food

const products = pickProducts(store, [
  "food-huila-pink-bourbon",
  "food-hearth-espresso",
  "food-early-harvest-olive-oil",
  "food-uji-ceremonial-matcha",
  "food-raw-wildflower-honey",
  "food-dark-milk-bar",
  "food-buckwheat-granola",
  "food-speckled-stoneware-mug",
])

/* What the store can promise for each line; a real store reads this from its shipping rules. */
const deliveryPromise: Record<string, string> = {
  "food-huila-pink-bourbon": "Roasted to order, dispatched within 2 days",
  "food-hearth-espresso": "Roasted to order, dispatched within 2 days",
  "food-early-harvest-olive-oil": "Next-day delivery available",
  "food-uji-ceremonial-matcha": "Delivered in 2–3 working days",
  "food-raw-wildflower-honey": "Delivered in 2–3 working days",
  "food-dark-milk-bar": "Ships in a cool pack, 2–3 working days",
  "food-buckwheat-granola": "Baked weekly, delivered in 2–3 working days",
}

/** Stock below this reads as "low stock" rather than a plain count. */
const LOW_STOCK = 10
/** A sensible ceiling for one line, even when the warehouse holds more. */
const MAX_PER_ORDER = 24

function StockLine({ product }: { product: Product }) {
  const soldOut = isSoldOut(product)
  const low = !soldOut && product.inventory < LOW_STOCK
  return (
    <p
      data-slot="product-card-stock"
      className="flex items-center gap-2 text-xs"
    >
      <span
        aria-hidden
        className={cn(
          "size-2 shrink-0 rounded-full",
          soldOut ? "bg-muted-foreground" : low ? "bg-warning" : "bg-success"
        )}
      />
      {soldOut
        ? "Sold out"
        : low
          ? `Low stock: ${product.inventory} left`
          : `${product.inventory} in stock`}
    </p>
  )
}

function HorizontalCard({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (
    product: Product,
    quantity: number,
    options: Record<string, string>
  ) => void
}) {
  const soldOut = isSoldOut(product)
  const max = Math.max(1, Math.min(product.inventory, MAX_PER_ORDER))
  const [quantity, setQuantity] = React.useState(1)
  const [added, flashAdded] = useTransientFlag()
  const [addedQuantity, setAddedQuantity] = React.useState(1)
  const options = defaultOptions(product)
  const summary = optionSummary(options)
  const delivery = deliveryPromise[product.id]

  return (
    <article
      data-slot="product-card"
      className="grid h-full grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-4 rounded-lg border p-3 md:grid-cols-[8.5rem_minmax(0,1fr)] md:p-4"
    >
      <div
        data-slot="product-card-media"
        className="relative self-start overflow-hidden rounded-md bg-muted"
      >
        {product.images[0] ? (
          <StoreImage
            image={product.images[0]}
            ratio={1}
            sizes="(min-width: 768px) 136px, 96px"
            maxWidth={480}
            className={cn(soldOut && "opacity-70")}
          />
        ) : null}
      </div>

      <div
        data-slot="product-card-info"
        className="flex min-w-0 flex-col gap-2"
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <CardBadge
            product={product}
            className="h-5 border px-2 text-[0.625rem]"
          />
          <span className="text-xs text-muted-foreground">{product.type}</span>
        </div>
        <h3
          data-slot="product-card-title"
          className="text-base leading-snug font-medium"
        >
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.title}
          </a>
        </h3>
        <Rating
          value={product.rating.average}
          count={product.rating.count}
          className="text-xs"
        />
        {/* The full description where there is room, the one-liner on phones. */}
        <p className="line-clamp-2 text-sm text-muted-foreground max-md:hidden">
          {product.description}
        </p>
        <p className="text-sm text-muted-foreground md:hidden">
          {product.blurb}
        </p>
        <div className="flex flex-col gap-1.5">
          <StockLine product={product} />
          {delivery && !soldOut ? (
            <p
              data-slot="product-card-delivery"
              className="flex items-center gap-2 text-xs text-muted-foreground"
            >
              <TruckIcon aria-hidden className="size-3.5 shrink-0" />
              {delivery}
            </p>
          ) : null}
        </div>
      </div>

      <div
        data-slot="product-card-actions"
        className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-2 border-t pt-3 md:col-span-1 md:col-start-2"
      >
        <div className="mr-auto flex flex-col">
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className={cn(
              "text-base font-medium",
              soldOut && "text-muted-foreground"
            )}
          />
          {summary ? (
            <span className="text-xs text-muted-foreground">{summary}</span>
          ) : null}
        </div>
        {soldOut ? (
          <span className="inline-flex h-9 items-center rounded-md bg-muted px-4 text-sm text-muted-foreground">
            Sold out
          </span>
        ) : (
          <div className="flex items-center gap-2 max-sm:w-full">
            <NumberField
              value={quantity}
              min={1}
              max={max}
              onValueChange={(value) =>
                setQuantity(Math.min(max, Math.max(1, value ?? 1)))
              }
              className="w-28"
            >
              <NumberFieldGroup>
                <NumberFieldDecrement aria-label="Decrease quantity" />
                <NumberFieldInput aria-label={`Quantity of ${product.title}`} />
                <NumberFieldIncrement aria-label="Increase quantity" />
              </NumberFieldGroup>
            </NumberField>
            <button
              type="button"
              data-slot="product-card-add"
              onClick={() => {
                onAdd(product, quantity, options)
                setAddedQuantity(quantity)
                flashAdded()
              }}
              className={cn(
                "inline-flex h-9 min-w-28 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-colors duration-150 outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background max-sm:flex-1"
              )}
            >
              {added ? (
                <>
                  <CheckIcon aria-hidden className="size-4" />
                  Added {addedQuantity}
                </>
              ) : (
                <>
                  Add {quantity}
                  <span aria-hidden className="opacity-60">
                    ·
                  </span>
                  <span className="tabular-nums">
                    {formatMoney(product.price * quantity)}
                  </span>
                </>
              )}
              <span className="sr-only"> {product.title}</span>
            </button>
          </div>
        )}
      </div>
    </article>
  )
}

function HorizontalList() {
  const cart = useCardCart()

  return (
    <CollectionPage
      store={store}
      title="The pantry"
      count={products.length}
      bagCount={cart.count}
      announcement={cart.announcement}
      hint="Set a quantity and add several at once. Steppers stop at what is in stock."
    >
      <ul className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        {products.map((product) => (
          <li key={product.id}>
            <HorizontalCard
              product={product}
              onAdd={(item, quantity, options) =>
                cart.addToBag(item, quantity, options)
              }
            />
          </li>
        ))}
      </ul>
    </CollectionPage>
  )
}

export default function Preview() {
  return <HorizontalList />
}
