"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { BuyBoxStub } from "./buy-box-stub"

const product = stores.food.products[0]!
const [bag, bagOnRug, beans] = product.images as [
  StoreImageData,
  StoreImageData,
  StoreImageData,
]
const lifestyle = stores.food.lifestyle

/*
 * Told in order, from the bag to the cup, with farm photographs between the
 * product shots. Captions carry facts from the product copy, so the gallery
 * reads as the story of the coffee rather than a row of pictures.
 */
const frames: { image: StoreImageData; caption: string }[] = [
  { image: bag, caption: "Roasted every Tuesday and Friday" },
  { image: lifestyle[2]!, caption: "Picked ripe, by hand, at 1,750 metres" },
  { image: beans, caption: "A light roast keeps the grapefruit acidity" },
  { image: lifestyle[3]!, caption: "Washed after a 36-hour dry ferment" },
  { image: bagOnRug, caption: "Compostable bag with a one-way valve" },
  { image: lifestyle[0]!, caption: "Best four to twenty days after roasting" },
]

const arrowClassName =
  "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border bg-background transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:bg-background [&_svg]:size-4"

/*
 * Every photograph keeps its own shape at one shared height, so portrait
 * and landscape frames sit side by side like a contact sheet, running from
 * edge to edge of the window. The page still scrolls vertically under the
 * wheel; sideways travel is a trackpad swipe, a touch swipe, the arrow
 * keys or the buttons.
 */
function FullBleedGallery() {
  // Destructured so the lint rule sees `ref` as the only ref in the object.
  const { ref: trackRef, canPrev, canNext, prev, next } = useSnapCarousel()
  const [progress, setProgress] = React.useState(0)
  const [viewport, setViewport] = React.useState(0.3)

  const measure = React.useCallback((node: HTMLElement) => {
    const max = node.scrollWidth - node.clientWidth
    setProgress(max > 0 ? node.scrollLeft / max : 0)
    setViewport(Math.min(1, node.clientWidth / node.scrollWidth))
  }, [])

  // Re-measure when the window or the photos change size.
  React.useEffect(() => {
    const node = trackRef.current
    if (!node) return
    const observer = new ResizeObserver(() => measure(node))
    observer.observe(node)
    return () => observer.disconnect()
  }, [trackRef, measure])

  return (
    <section data-slot="product-gallery" aria-label={`${product.title} photos`}>
      <div
        ref={trackRef}
        data-slot="product-gallery-track"
        tabIndex={0}
        aria-label="Photos, scroll sideways for more"
        className="flex snap-x snap-mandatory [scrollbar-width:none] gap-1 overflow-x-auto overscroll-x-contain outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&::-webkit-scrollbar]:hidden"
        onScroll={(event) => measure(event.currentTarget)}
      >
        {frames.map(({ image, caption }, position) => (
          <figure
            key={image.src}
            data-slot="product-gallery-frame"
            className="shrink-0 snap-start"
          >
            <div
              className="h-[min(66vw,58svh,460px)] overflow-hidden bg-muted"
              style={{ aspectRatio: `${image.width} / ${image.height}` }}
            >
              <StoreImage
                image={image}
                priority={position < 2}
                sizes="(min-width: 768px) 720px, 640px"
                className="h-full w-full"
              />
            </div>
            <figcaption className="mt-2 flex gap-3 px-1 text-xs text-muted-foreground">
              <span aria-hidden className="tabular-nums">
                {String(position + 1).padStart(2, "0")}
              </span>
              {caption}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mx-auto mt-4 flex max-w-7xl items-center gap-4 px-4 md:px-8">
        {/* Shows how much of the row is in view and where; decorative,
            since the buttons and the photos themselves say the same. */}
        <div
          aria-hidden
          className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-border"
        >
          <div
            data-slot="product-gallery-progress"
            className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-foreground"
            style={{
              // Scaled from the left edge first, then slid along the rest.
              transform: `translateX(${progress * (1 - viewport) * 100}%) scaleX(${viewport})`,
            }}
          />
        </div>
        <button
          type="button"
          aria-label="Previous photos"
          className={arrowClassName}
          disabled={!canPrev}
          onClick={prev}
        >
          <ArrowLeftIcon aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Next photos"
          className={arrowClassName}
          disabled={!canNext}
          onClick={next}
        >
          <ArrowRightIcon aria-hidden />
        </button>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <div className="pt-4 md:pt-6">
        <FullBleedGallery />
      </div>
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 pt-8 pb-6 md:grid-cols-2 md:gap-16 md:px-8 md:pt-10">
        {/* First in the source so phones reach the price and button before
            the story; the story takes the left column from tablet up. */}
        <div className="flex flex-col gap-6 md:order-last">
          <BuyBoxStub product={product} />
          <PreviewHint className="mx-0">
            Swipe the photos sideways, or use the arrows. The page still scrolls
            up and down as usual.
          </PreviewHint>
        </div>
        <div>
          <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
            Single origin · Colombia
          </p>
          <p className="mt-4 font-serif text-2xl leading-snug text-pretty">
            {product.description}
          </p>
        </div>
      </div>
      <PageFiller rows={1} />
    </>
  )
}
