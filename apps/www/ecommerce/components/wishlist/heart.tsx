"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  firstImage,
  headerControlClassName,
  HeartToggle,
  isSoldOut,
  itemCount,
  productsByHandle,
  stayOnPage,
  StoreHeader,
  useAnnouncer,
  WishlistMark,
} from "./shared"

const store = stores.fashion

const products = productsByHandle(store, [
  "hale-belted-wrap-coat",
  "lumen-mohair-crewneck",
  "sora-linen-smock-dress",
  "vela-top-handle-bag",
  "arlo-single-breasted-overcoat",
  "holt-leather-chelsea-boot",
  "fen-suede-court-sneaker",
  "lido-acetate-sunglasses",
])

const SIZES =
  "(min-width: 1280px) 296px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 48vw"

function colourNote(product: Product) {
  const colours = product.options.find((option) => option.name === "Colour")
  if (!colours || colours.values.length < 2) return null
  return `${colours.values.length} colours`
}

function SaveableCard({
  product,
  saved,
  onToggle,
}: {
  product: Product
  saved: boolean
  onToggle: () => void
}) {
  const soldOut = isSoldOut(product)
  const colours = colourNote(product)

  return (
    <article data-slot="wishlist-card" className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-sm bg-muted">
        <StoreImage
          image={firstImage(product)}
          ratio={4 / 5}
          sizes={SIZES}
          className={cn(soldOut && "opacity-70")}
        />
        {soldOut ? (
          <span className="absolute top-3 left-3 inline-flex h-6 items-center rounded-full bg-background px-2.5 text-[0.6875rem] font-medium tracking-wide text-muted-foreground">
            Sold out
          </span>
        ) : null}
        {/*
         * Always visible, never hover-only: on touch there is no hover, and
         * the heart is the one control a shopper reaches for while browsing.
         */}
        <HeartToggle
          product={product}
          saved={saved}
          onToggle={onToggle}
          className="absolute top-2 right-2"
        />
      </div>
      <div className="flex flex-col gap-0.5 text-sm">
        <h3 className="font-medium">
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.title}
          </a>
        </h3>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-muted-foreground"
        />
        {colours ? (
          <p className="text-xs text-muted-foreground">{colours}</p>
        ) : null}
      </div>
    </article>
  )
}

function HeartWishlist() {
  // One piece is already saved, as it would be for a returning shopper.
  const [saved, setSaved] = React.useState<string[]>(["lo-vela-top-handle-bag"])
  const [message, announce] = useAnnouncer()

  const toggle = (product: Product) => {
    const wasSaved = saved.includes(product.id)
    const next = wasSaved
      ? saved.filter((id) => id !== product.id)
      : [...saved, product.id]
    setSaved(next)
    announce(
      `${wasSaved ? "Removed" : "Saved"} ${product.title}. ${itemCount(next.length)} in your wishlist.`
    )
  }

  return (
    <div className="min-h-svh bg-background">
      <StoreHeader
        store={store}
        links={["New in", "Outerwear", "Knitwear", "Footwear", "Bags"]}
        bagCount={0}
        wishlist={
          <a
            href="#"
            onClick={stayOnPage}
            aria-label={`Wishlist, ${itemCount(saved.length)}`}
            className={headerControlClassName}
          >
            <WishlistMark count={saved.length} />
          </a>
        }
      />
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 md:px-8 md:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h1 className="font-serif text-3xl md:text-4xl">Winter wardrobe</h1>
          <p className="text-sm text-muted-foreground">
            {products.length} pieces
          </p>
        </div>
        <PreviewHint className="mx-0 mt-4 text-left">
          Tap a heart to save a piece; the count in the header follows.
        </PreviewHint>
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:mt-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
          {products.map((product) => (
            <li key={product.id}>
              <SaveableCard
                product={product}
                saved={saved.includes(product.id)}
                onToggle={() => toggle(product)}
              />
            </li>
          ))}
        </ul>
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  )
}

export default function Preview() {
  return <HeartWishlist />
}
