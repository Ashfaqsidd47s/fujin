"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  AddToBagButton,
  ChangingText,
  PickerLayout,
  PickerMedia,
} from "./picker-layout"

const base = stores.tech.products[0]!

type Sibling = {
  handle: string
  colour: string
  swatch: string
  price: number
  rating: { average: number; count: number }
  blurb: string
  images: StoreImageData[]
  soldOut: boolean
}

/*
 * A combined listing: each colour is its own product, with its own handle,
 * price, photographs and reviews, presented on one page as if they were
 * colours of one product. The graphite pair is the catalogue product; the
 * other two siblings are written out here for the demo.
 */
const siblings: Sibling[] = [
  {
    handle: base.handle + "-graphite",
    colour: "Graphite",
    swatch: "#3b3f44",
    price: base.price,
    rating: base.rating,
    blurb: base.blurb,
    images: base.images,
    soldOut: false,
  },
  {
    handle: base.handle + "-oat",
    colour: "Oat",
    swatch: "#d8ccb6",
    price: 479,
    rating: { average: 4.8, count: 212 },
    blurb:
      "Oat protein-leather cushions on a bead-blasted shell. Made in a smaller run, so it costs a little more.",
    images: [stores.tech.lifestyle[0]!],
    soldOut: false,
  },
  {
    handle: base.handle + "-sage",
    colour: "Sage",
    swatch: "#9aa99a",
    price: base.price,
    rating: { average: 4.6, count: 97 },
    blurb: "Anodised sage cups with a matching knit canopy.",
    images: [stores.tech.lifestyle[5]!],
    soldOut: true,
  },
]

function CombinedListing() {
  const [handle, setHandle] = React.useState(siblings[0]!.handle)
  const [imageIndex, setImageIndex] = React.useState(0)
  const headingId = React.useId()
  const sibling =
    siblings.find((candidate) => candidate.handle === handle) ?? siblings[0]!
  const image = sibling.images[imageIndex] ?? sibling.images[0]!
  const title = `${base.title} in ${sibling.colour}`

  return (
    <PickerLayout
      media={
        <div className="flex flex-col gap-3">
          <PickerMedia image={image} className="md:aspect-square" />
          {sibling.images.length > 1 ? (
            <ul aria-label="Photos" className="flex gap-2">
              {sibling.images.map((photo, position) => (
                <li key={photo.src}>
                  <button
                    type="button"
                    aria-label={`Show photo ${position + 1}`}
                    aria-current={position === imageIndex ? "true" : undefined}
                    className={cn(
                      "block size-14 cursor-pointer overflow-hidden rounded-md border-2 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      position === imageIndex
                        ? "border-foreground"
                        : "border-transparent opacity-70 hover:opacity-100"
                    )}
                    onClick={() => setImageIndex(position)}
                  >
                    <StoreImage image={photo} ratio={1} sizes="56px" alt="" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      }
    >
      <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
        {base.vendor}
      </p>
      {/* Each sibling is a different product, so its title, price, rating
          and copy all change, not only the photo. */}
      <h1 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">
        <ChangingText value={title} />
      </h1>
      <div className="mt-3 flex min-h-7 flex-wrap items-center gap-x-4 gap-y-2">
        <AnimatePresence initial={false} mode="wait">
          <motion.span
            key={sibling.handle}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.fast / 1.5, ease: ease.out }}
            className="flex flex-wrap items-center gap-x-4 gap-y-2"
          >
            <Price price={sibling.price} className="text-lg" />
            <Rating
              value={sibling.rating.average}
              count={sibling.rating.count}
              className="text-xs"
            />
          </motion.span>
        </AnimatePresence>
      </div>
      <p className="mt-4 min-h-10 text-sm leading-relaxed text-muted-foreground">
        <ChangingText value={sibling.blurb} />
      </p>

      <nav
        data-slot="variant-picker"
        aria-labelledby={headingId}
        className="mt-7 flex flex-col gap-3"
      >
        <p id={headingId} className="text-sm">
          <span className="text-muted-foreground">Colour: </span>
          <ChangingText value={sibling.colour} className="font-medium" />
        </p>
        <ul className="flex flex-wrap gap-3">
          {siblings.map((candidate) => {
            const current = candidate.handle === handle
            return (
              <li key={candidate.handle}>
                <a
                  href={`/products/${candidate.handle}`}
                  data-slot="variant-picker-sibling"
                  aria-current={current ? "page" : undefined}
                  className="group flex w-16 flex-col items-center gap-1.5 rounded-md text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  onClick={(event) => {
                    // A theme would navigate (or morph the page in place);
                    // the preview swaps the product without leaving.
                    event.preventDefault()
                    setHandle(candidate.handle)
                    setImageIndex(0)
                  }}
                >
                  <span className="relative inline-flex size-14 items-center justify-center rounded-full">
                    {current ? (
                      <motion.span
                        layoutId="sibling-marker"
                        transition={spring.snappy}
                        aria-hidden
                        className="absolute inset-0 rounded-full border-2 border-foreground"
                      />
                    ) : null}
                    <span
                      aria-hidden
                      className={cn(
                        "relative size-11 overflow-hidden rounded-full ring-1 ring-foreground/15 transition-transform duration-150 ring-inset group-hover:scale-95 motion-reduce:transition-none",
                        candidate.soldOut && "opacity-60"
                      )}
                      style={{ backgroundColor: candidate.swatch }}
                    >
                      {candidate.soldOut ? (
                        <span className="absolute top-1/2 left-1/2 h-px w-[140%] -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-background" />
                      ) : null}
                    </span>
                  </span>
                  <span
                    className={cn(
                      current ? "font-medium" : "text-muted-foreground"
                    )}
                  >
                    {candidate.colour}
                    {candidate.soldOut ? (
                      <span className="sr-only">, sold out</span>
                    ) : null}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-7 flex flex-col gap-3">
        <p
          data-slot="variant-picker-stock"
          className={cn(
            "text-sm",
            sibling.soldOut ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {sibling.soldOut
            ? `${sibling.colour} is sold out. Graphite and Oat ship tomorrow.`
            : "In stock. Ships tomorrow."}
        </p>
        <AddToBagButton soldOut={sibling.soldOut} summary={title} />
      </div>

      <PreviewHint className="mx-0 mt-6">
        Each colour is its own product:{" "}
        <span className="font-mono">/products/{sibling.handle}</span>
      </PreviewHint>
    </PickerLayout>
  )
}

export default function Preview() {
  return <CombinedListing />
}
