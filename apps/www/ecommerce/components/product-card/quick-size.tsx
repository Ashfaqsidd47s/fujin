"use client"

import * as React from "react"
import { CheckIcon, PlusIcon, XIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product, ProductOption } from "@/ecommerce/data/types"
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

const store = stores.fashion

const products = pickProducts(store, [
  "lo-hale-wrap-coat",
  "lo-lumen-mohair-crewneck",
  "lo-corso-knitted-polo",
  "lo-reed-straight-jean",
  "lo-arlo-overcoat",
  "lo-marin-linen-shirt",
  "lo-fen-suede-sneaker",
  "lo-lido-sunglasses",
])

const SIZES =
  "(min-width: 1280px) 296px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 48vw"

/* The option a shopper must choose: the first one that is not a colour. */
function sizeOption(product: Product): ProductOption | undefined {
  return product.options.find(
    (option) =>
      option.values.length > 1 && !option.values.some((value) => value.color)
  )
}

/* "EU 37", "EU 38"... read better as "37", "38" under an "EU size" heading. */
function sizeLabels(option: ProductOption) {
  const labels = option.values.map((value) => value.label)
  const prefix = labels.every((label) => label.startsWith("EU ")) ? "EU " : ""
  return {
    heading: prefix
      ? "Choose an EU size"
      : `Choose a ${option.name.toLowerCase()}`,
    short: (label: string) => label.slice(prefix.length),
  }
}

function QuickSizeCard({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (product: Product, options: Record<string, string>) => void
}) {
  const option = sizeOption(product)
  const soldOut = isSoldOut(product)
  const [open, setOpen] = React.useState(false)
  const [added, flashAdded] = useTransientFlag()
  const [addedSize, setAddedSize] = React.useState("")
  const cardRef = React.useRef<HTMLElement>(null)
  const barRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const barId = React.useId()

  // A bar opened with the button closes when the shopper clicks elsewhere.
  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!cardRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  // Opening from the button moves focus to the first size that can be bought.
  React.useEffect(() => {
    if (!open) return
    barRef.current
      ?.querySelector<HTMLButtonElement>(
        "button[data-size]:not([aria-disabled])"
      )
      ?.focus()
  }, [open])

  const close = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

  const choose = (label: string) => {
    if (!option) return
    onAdd(product, { ...defaultOptions(product), [option.name]: label })
    setAddedSize(label)
    flashAdded()
    setOpen(false)
    // The bar hides while the confirmation shows; keep focus on the card.
    triggerRef.current?.focus()
  }

  const labels = option ? sizeLabels(option) : null

  return (
    <article
      ref={cardRef}
      data-slot="product-card"
      className="group/card relative flex flex-col gap-3"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation()
          close()
        }
      }}
    >
      <div
        data-slot="product-card-media"
        className="relative overflow-hidden rounded-lg bg-muted"
      >
        {product.images[0] ? (
          <StoreImage
            image={product.images[0]}
            ratio={3 / 4}
            sizes={SIZES}
            className={cn(soldOut && "opacity-70")}
          />
        ) : null}
        <CardBadge product={product} className="absolute top-2.5 left-2.5" />

        {option && labels && !soldOut ? (
          <>
            <button
              ref={triggerRef}
              type="button"
              data-slot="product-card-quick-add"
              data-added={added ? "" : undefined}
              aria-expanded={open}
              aria-controls={barId}
              onClick={() => setOpen((current) => !current)}
              className={cn(
                "absolute right-2 bottom-2 z-10 inline-flex h-10 min-w-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-background px-2.5 text-sm font-medium text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                "ease-out-quint transition-[opacity,background-color,color] duration-200 hover:bg-primary hover:text-primary-foreground",
                // With a mouse the bar itself appears on hover, so the button
                // only shows for keyboard focus and for the confirmation.
                "pointer-fine:opacity-0 pointer-fine:focus-visible:opacity-100 pointer-fine:data-added:opacity-100",
                added && "bg-primary text-primary-foreground"
              )}
            >
              {added ? (
                <>
                  <CheckIcon aria-hidden className="size-4" />
                  <span className="text-xs">
                    Added{" "}
                    <span className="tabular-nums">
                      {labels.short(addedSize)}
                    </span>
                  </span>
                </>
              ) : (
                <>
                  <PlusIcon aria-hidden className="size-4" />
                  <span className="sr-only">
                    Quick add {product.title}, choose a size
                  </span>
                </>
              )}
            </button>

            <div
              ref={barRef}
              id={barId}
              role="group"
              aria-label={`${labels.heading} for ${product.title}`}
              data-slot="product-card-size-bar"
              data-open={open ? "" : undefined}
              className={cn(
                "absolute inset-x-2 bottom-2 z-20 rounded-md bg-background p-2.5 text-foreground shadow-md",
                // Hidden bars are `invisible`, so their sizes are out of the
                // tab order. Visibility flips at once on the way in (so focus
                // can land) and only after the fade on the way out.
                "ease-out-quint invisible opacity-0 transition-[opacity,translate,visibility] duration-250 motion-safe:translate-y-3",
                // While the confirmation shows, the bar stays away even under
                // the pointer.
                !added && [
                  "data-open:visible data-open:translate-y-0 data-open:opacity-100 data-open:transition-[opacity,translate]",
                  "pointer-fine:group-hover/card:visible pointer-fine:group-hover/card:translate-y-0 pointer-fine:group-hover/card:opacity-100 pointer-fine:group-hover/card:transition-[opacity,translate]",
                ]
              )}
            >
              <div className="flex min-h-6 items-center justify-between gap-2">
                <p className="text-xs font-medium">{labels.heading}</p>
                {open ? (
                  <button
                    type="button"
                    aria-label="Close sizes"
                    onClick={close}
                    className="-mr-1 inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <XIcon aria-hidden className="size-4" />
                  </button>
                ) : null}
              </div>
              <ul className="mt-2 flex flex-wrap gap-1">
                {option.values.map((value) => {
                  const unavailable = value.available === false
                  return (
                    <li key={value.label}>
                      <button
                        type="button"
                        data-size={value.label}
                        aria-disabled={unavailable || undefined}
                        onClick={() => {
                          if (!unavailable) choose(value.label)
                        }}
                        className={cn(
                          "inline-flex h-8 min-w-9 cursor-pointer items-center justify-center rounded-sm border px-2 text-xs font-medium tabular-nums transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          unavailable
                            ? "cursor-not-allowed border-dashed text-muted-foreground line-through"
                            : "hover:border-foreground hover:bg-foreground hover:text-background"
                        )}
                      >
                        {labels.short(value.label)}
                        {unavailable ? (
                          <span className="sr-only">, sold out</span>
                        ) : null}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </>
        ) : null}
      </div>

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
    </article>
  )
}

function QuickSizeGrid() {
  const cart = useCardCart()

  return (
    <CollectionPage
      store={store}
      title="Autumn edit"
      count={products.length}
      bagCount={cart.count}
      announcement={cart.announcement}
      hint="Hover a photograph, or press its + button, and pick a size to add it."
    >
      <ul className={gridClassName}>
        {products.map((product) => (
          <li key={product.id}>
            <QuickSizeCard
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
  return <QuickSizeGrid />
}
