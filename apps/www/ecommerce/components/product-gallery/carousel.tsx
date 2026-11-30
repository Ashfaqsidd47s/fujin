"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { BuyBoxStub } from "./buy-box-stub"

const product = stores.tech.products[1]!
// Studio shots alternate with black closed-backs in use, so the photo that
// peeks in beside the first dark still reads as a different picture.
const images: StoreImageData[] = [
  product.images[0]!,
  stores.tech.lifestyle[1]!,
  product.images[1]!,
  stores.tech.lifestyle[2]!,
]

const arrowClassName =
  "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border bg-background transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:bg-background [&_svg]:size-4"

/*
 * A native scroll-snap carousel: the browser does the swiping, so touch,
 * trackpad and keyboard scrolling all behave as shoppers expect. The next
 * photo peeks in at the edge, which tells people there is more without a
 * word of instruction. Arrows and thumbnails are the non-drag alternative.
 */
function CarouselGallery() {
  // Destructured so the lint rule sees `ref` as the only ref in the object.
  const { ref: trackRef, index, canPrev, canNext, goTo } = useSnapCarousel()
  const thumbnails = React.useRef<HTMLUListElement>(null)

  // Keep the active thumbnail in view when the photos are swiped.
  React.useEffect(() => {
    const strip = thumbnails.current
    const active = strip?.children[index] as HTMLElement | undefined
    if (!strip || !active) return
    const left = active.offsetLeft - strip.offsetLeft
    if (
      left < strip.scrollLeft ||
      left + active.offsetWidth > strip.scrollLeft + strip.clientWidth
    ) {
      strip.scrollTo({ left: left - 8 })
    }
  }, [index])

  return (
    <section
      data-slot="product-gallery"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${product.title} photos`}
      className="min-w-0"
    >
      <div className="relative">
        <div
          ref={trackRef}
          data-slot="product-gallery-track"
          tabIndex={0}
          aria-label="Photos, scroll sideways for more"
          className="-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto overscroll-x-contain px-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:mx-0 md:scroll-px-0 md:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, position) => (
            <div
              key={image.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${position + 1} of ${images.length}`}
              className="aspect-[4/5] w-[84%] shrink-0 snap-start snap-always overflow-hidden rounded-lg bg-muted md:aspect-square md:w-[86%]"
            >
              <StoreImage
                image={image}
                ratio={4 / 5}
                priority={position === 0}
                sizes="(min-width: 1024px) 560px, (min-width: 768px) 46vw, 84vw"
              />
            </div>
          ))}
        </div>
        <p
          data-slot="product-gallery-counter"
          aria-live="polite"
          aria-atomic
          className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-xs text-white tabular-nums"
        >
          <span className="sr-only">Photo </span>
          {index + 1}
          <span aria-hidden> / </span>
          <span className="sr-only"> of </span>
          {images.length}
        </p>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <ul
          ref={thumbnails}
          data-slot="product-gallery-thumbnails"
          aria-label="Choose a photo"
          className="flex min-w-0 flex-1 [scrollbar-width:none] gap-2 overflow-x-auto p-0.5 [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, position) => (
            <li key={image.src} className="shrink-0">
              <button
                type="button"
                aria-label={`Show photo ${position + 1}`}
                aria-current={position === index ? "true" : undefined}
                className={cn(
                  "relative block size-12 cursor-pointer overflow-hidden rounded-md outline-none after:absolute after:inset-0 after:rounded-md after:border-2 after:border-transparent after:transition-colors after:duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background md:size-14",
                  position === index
                    ? "after:border-foreground"
                    : "opacity-60 transition-opacity hover:opacity-100"
                )}
                onClick={() => goTo(position)}
              >
                <StoreImage image={image} ratio={1} sizes="56px" alt="" />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-label="Previous photo"
          className={arrowClassName}
          disabled={!canPrev}
          onClick={() => goTo(index - 1)}
        >
          <ChevronLeftIcon aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Next photo"
          className={arrowClassName}
          disabled={!canNext}
          onClick={() => goTo(index + 1)}
        >
          <ChevronRightIcon aria-hidden />
        </button>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <div className="mx-auto grid w-full max-w-6xl gap-8 overflow-x-clip px-4 py-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-10 md:px-8 md:py-10 lg:gap-16">
        <CarouselGallery />
        <div className="flex flex-col gap-6 md:pt-4">
          <BuyBoxStub product={product} />
          <PreviewHint className="mx-0">
            Swipe or scroll the photos sideways, or use the arrows and
            thumbnails.
          </PreviewHint>
        </div>
      </div>
      <PageFiller rows={1} />
    </>
  )
}
