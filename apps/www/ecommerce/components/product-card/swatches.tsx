"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type {
  OptionValue,
  Product,
  ProductOption,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  CardBadge,
  CollectionPage,
  gridClassName,
  isSoldOut,
  pickProducts,
  stayOnPage,
  useCardCart,
  useTransientFlag,
} from "./shared"

const store = stores.tech

/*
 * The catalogue only photographs the first colour of most products. These
 * are the store's own photographs that show the other colours, so the
 * swatches can change the image as they would on a real storefront.
 */
const colourPhotos: Record<string, StoreImageData | undefined> = {
  "tech-h1-headphones:Silver": store.heroes[2],
  "tech-h1-headphones:Sage": store.lifestyle[5],
  "tech-e1-earbuds:Carbon": store.collections[1]?.image,
  "tech-cell-power-bank:Chalk marble": store.collections[4]?.image,
}

/*
 * Demo data: every product in the catalogue stops at three colours, so the
 * headphones get three more here to show how a long range collapses into
 * "+3". Those extra colours live on the product page, not on the card.
 */
const extraColours: Record<string, OptionValue[]> = {
  "tech-h1-headphones": [
    { label: "Sand", color: "#cdbb9c" },
    { label: "Navy", color: "#2c3a52" },
    { label: "Oxblood", color: "#5c2a2a" },
  ],
}

const products = pickProducts(store, [
  "tech-h1-headphones",
  "tech-orb-speaker",
  "tech-w1-watch",
  "tech-arm-lamp",
  "tech-e1-earbuds",
  "tech-cell-power-bank",
  "tech-felt-desk-mat",
  "tech-m1-mouse",
])

/** The most swatches a card shows before collapsing the rest into "+N". */
const MAX_SWATCHES = 4

const SIZES =
  "(min-width: 1280px) 296px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 48vw"

function colourOption(product: Product): ProductOption | undefined {
  const option = product.options.find((candidate) =>
    candidate.values.some((value) => value.color)
  )
  if (!option) return undefined
  const extras = extraColours[product.id] ?? []
  return { ...option, values: [...option.values, ...extras] }
}

function photoFor(product: Product, value: OptionValue | undefined) {
  if (!value) return product.images[0]
  if (value.imageIndex !== undefined) return product.images[value.imageIndex]
  return colourPhotos[`${product.id}:${value.label}`]
}

function SwatchCard({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (product: Product, options: Record<string, string>) => void
}) {
  const option = colourOption(product)
  const values = option?.values ?? []
  const [selected, setSelected] = React.useState(
    () =>
      values.find((value) => value.available !== false)?.label ??
      values[0]?.label
  )
  // Hovering a swatch previews its colour; leaving the row shows the choice.
  const [previewed, setPreviewed] = React.useState<string | null>(null)
  const [added, flashAdded] = useTransientFlag()
  const groupName = React.useId()

  const collapse = values.length > MAX_SWATCHES
  const visible = collapse ? values.slice(0, MAX_SWATCHES - 1) : values
  const hidden = collapse ? values.slice(MAX_SWATCHES - 1) : []

  const shownLabel = previewed ?? selected
  const shownValue = values.find((value) => value.label === shownLabel)
  const selectedValue = values.find((value) => value.label === selected)
  const colourSoldOut = selectedValue?.available === false
  const soldOut = isSoldOut(product) || colourSoldOut

  // Every photograph a swatch can show, stacked so changing colour is a
  // cross-fade between images that have already loaded.
  const photos = Array.from(
    new Map(
      [product.images[0], ...visible.map((value) => photoFor(product, value))]
        .filter((image): image is StoreImageData => Boolean(image))
        .map((image) => [image.src, image])
    ).values()
  )
  const shownPhoto = photoFor(product, shownValue) ?? product.images[0]

  return (
    <article
      data-slot="product-card"
      className="relative flex w-full flex-col gap-3"
    >
      <div
        data-slot="product-card-media"
        className="relative aspect-4/5 overflow-hidden rounded-lg bg-muted"
      >
        {photos.map((image) => (
          <StoreImage
            key={image.src}
            image={image}
            ratio={4 / 5}
            sizes={SIZES}
            alt={
              image.src === shownPhoto?.src
                ? `${product.title}, ${shownLabel}`
                : ""
            }
            aria-hidden={image.src === shownPhoto?.src ? undefined : true}
            className={cn(
              "ease-out-quint absolute inset-0 transition-opacity duration-250 motion-reduce:transition-none",
              image.src === shownPhoto?.src ? "opacity-100" : "opacity-0",
              isSoldOut(product) && "grayscale-40"
            )}
          />
        ))}
        <CardBadge product={product} className="absolute top-2.5 left-2.5" />
      </div>

      {option ? (
        <fieldset
          data-slot="product-card-swatches"
          className="flex flex-col gap-1.5"
        >
          <legend className="sr-only">{option.name}</legend>
          <div
            className="flex flex-wrap items-center gap-1"
            onPointerLeave={() => setPreviewed(null)}
          >
            {visible.map((value) => {
              const unavailable = value.available === false
              return (
                <label
                  key={value.label}
                  data-slot="product-card-swatch"
                  data-unavailable={unavailable ? "" : undefined}
                  className="relative flex size-8 cursor-pointer items-center justify-center rounded-full"
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setPreviewed(value.label)
                  }}
                >
                  <input
                    type="radio"
                    name={groupName}
                    value={value.label}
                    checked={selected === value.label}
                    onChange={() => setSelected(value.label)}
                    className="peer sr-only"
                  />
                  <span className="sr-only">
                    {value.label}
                    {unavailable ? ", sold out" : ""}
                  </span>
                  {/*
                   * The ring sits outside a 1px gap so the selected state
                   * reads on any swatch colour, light or dark.
                   */}
                  <span
                    aria-hidden
                    className={cn(
                      "relative size-6 overflow-hidden rounded-full border border-foreground/15 ring-offset-2 ring-offset-background transition-shadow duration-150",
                      "peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                      unavailable &&
                        // A light line between two dark edges, so the strike
                        // shows on black swatches as well as white ones.
                        "after:absolute after:top-1/2 after:left-1/2 after:h-[3px] after:w-[140%] after:-translate-x-1/2 after:-translate-y-1/2 after:-rotate-45 after:border-y after:border-foreground/70 after:bg-background"
                    )}
                    style={{ backgroundColor: value.color }}
                  />
                </label>
              )
            })}
            {hidden.length > 0 ? (
              <a
                href="#"
                onClick={stayOnPage}
                data-slot="product-card-more-swatches"
                className="relative inline-flex h-8 items-center rounded-full px-1.5 text-xs font-medium text-muted-foreground tabular-nums outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span aria-hidden>+{hidden.length}</span>
                <span className="sr-only">
                  {hidden.length} more colours on the product page:{" "}
                  {hidden.map((value) => value.label).join(", ")}
                </span>
              </a>
            ) : null}
          </div>
          <p
            data-slot="product-card-swatch-name"
            aria-hidden
            className="text-xs text-muted-foreground"
          >
            {shownLabel}
            {shownValue?.available === false ? " · Sold out" : null}
            {values.length > 1 ? (
              <span className="text-muted-foreground/80">
                {" "}
                · {values.length} colours
              </span>
            ) : null}
          </p>
        </fieldset>
      ) : null}

      <div data-slot="product-card-info" className="flex flex-col gap-1">
        <h3
          data-slot="product-card-title"
          className="text-sm leading-snug font-medium"
        >
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.title}
          </a>
        </h3>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className={cn("text-sm", soldOut && "text-muted-foreground")}
        />
        <Rating
          value={product.rating.average}
          count={product.rating.count}
          className="text-xs"
        />
      </div>

      <button
        type="button"
        data-slot="product-card-add"
        disabled={soldOut}
        onClick={() => {
          const options = defaultOptions(product)
          if (option && selected) options[option.name] = selected
          onAdd(product, options)
          flashAdded()
        }}
        className={cn(
          "mt-auto inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md border text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground",
          added && "border-primary bg-primary text-primary-foreground"
        )}
      >
        {added ? <CheckIcon aria-hidden className="size-4" /> : null}
        {soldOut ? "Sold out" : added ? "Added" : "Add to bag"}
        <span className="sr-only">
          , {product.title}
          {selected ? `, ${selected}` : ""}
        </span>
      </button>
    </article>
  )
}

function SwatchGrid() {
  const cart = useCardCart()

  return (
    <CollectionPage
      store={store}
      title="Listening & desk"
      count={products.length}
      bagCount={cart.count}
      announcement={cart.announcement}
      hint="Choose a colour to change the photograph. Struck-through colours are sold out."
    >
      <ul className={gridClassName}>
        {products.map((product) => (
          <li key={product.id} className="flex">
            <SwatchCard
              product={product}
              onAdd={(item, options) => cart.addToBag(item, 1, options)}
            />
          </li>
        ))}
      </ul>
    </CollectionPage>
  )
}

export default function Preview() {
  return <SwatchGrid />
}
