"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { BuyBoxStub } from "./buy-box-stub"

const product = stores.home.products[1]!
// Three studio shots of the throw, then two of throws at home on a sofa.
const images: StoreImageData[] = [
  ...product.images,
  stores.home.lifestyle[4]!,
  stores.home.lifestyle[2]!,
]

/*
 * Desktop and tablet: every photo is on the page at once, so shoppers
 * inspect by scrolling, and the buy box stays in view beside them.
 * Phones get a swipeable carousel instead, because a column of four
 * full-width photos would push the price and the button a whole screen down.
 */
function StackedGrid() {
  return (
    <div
      data-slot="product-gallery-grid"
      className="hidden gap-2 md:grid lg:grid-cols-2"
    >
      {images.map((image, position) => (
        <div
          key={image.src}
          // The lead photo spans the row on large screens, square, so the
          // grid opens on one calm image before the detail pairs.
          className={cn(
            "overflow-hidden rounded-md bg-muted",
            position === 0 && "lg:col-span-2 lg:aspect-square"
          )}
        >
          <StoreImage
            image={image}
            ratio={4 / 5}
            priority={position === 0}
            sizes={
              position === 0
                ? "(min-width: 1024px) 60vw, 55vw"
                : "(min-width: 1024px) 30vw, 55vw"
            }
          />
        </div>
      ))}
    </div>
  )
}

function MobileCarousel() {
  // Destructured so the lint rule sees `ref` as the only ref in the object.
  const { ref: trackRef, index, goTo } = useSnapCarousel()

  return (
    <div
      data-slot="product-gallery-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Photos"
      className="relative md:hidden"
    >
      <div
        ref={trackRef}
        tabIndex={0}
        aria-label="Swipe for more photos"
        className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, position) => (
          <div
            key={image.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${position + 1} of ${images.length}`}
            className="w-full shrink-0 snap-start snap-always"
          >
            <StoreImage
              image={image}
              ratio={4 / 5}
              priority={position === 0}
              sizes="100vw"
            />
          </div>
        ))}
      </div>
      <p
        aria-hidden
        className="absolute top-3 right-3 rounded-full bg-black/50 px-2.5 py-1 text-xs text-white tabular-nums"
      >
        {index + 1} / {images.length}
      </p>
      <div className="mt-1 flex justify-center">
        {images.map((image, position) => (
          <button
            key={image.src}
            type="button"
            aria-label={`Show photo ${position + 1}`}
            aria-current={position === index ? "true" : undefined}
            className="group inline-flex size-7 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => goTo(position)}
          >
            <span
              className={cn(
                "block size-2 rounded-full transition-colors duration-150",
                position === index
                  ? "bg-foreground"
                  : "bg-foreground/25 group-hover:bg-foreground/50"
              )}
            />
          </button>
        ))}
      </div>
    </div>
  )
}

function StackedGridGallery() {
  return (
    <section data-slot="product-gallery" aria-label={`${product.title} photos`}>
      <StackedGrid />
      <MobileCarousel />
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <div className="mx-auto grid w-full max-w-7xl md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-8 md:px-6 md:pt-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-12 lg:px-8">
        <StackedGridGallery />
        {/* `self-start` lets the column be shorter than the gallery, which
            is what gives `sticky` room to work. */}
        <div className="flex flex-col gap-8 px-4 pt-6 pb-4 md:sticky md:top-0 md:self-start md:px-0 md:pt-4">
          <BuyBoxStub product={product} />
          <div className="border-t pt-6">
            <h2 className="text-sm font-medium">Details</h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
              {product.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span aria-hidden>–</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
          <PreviewHint className="mx-0 hidden md:block">
            Scroll the page: the buy box stays beside the photos.
          </PreviewHint>
          <PreviewHint className="mx-0 md:hidden">
            Swipe the photo, or tap the dots under it.
          </PreviewHint>
        </div>
      </div>
      <PageFiller rows={2} />
    </>
  )
}
