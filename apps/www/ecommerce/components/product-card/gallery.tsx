"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  CardBadge,
  CollectionPage,
  gridClassName,
  isSoldOut,
  optionSummary,
  pickProducts,
  stayOnPage,
  useCardCart,
  useTransientFlag,
} from "./shared"

const store = stores.home

const products = pickProducts(store, [
  "home-arlo-boucle-lounge-chair",
  "home-column-table-lamp",
  "home-paper-clay-vessels",
  "home-merino-throw",
  "home-speckled-dinner-plate",
  "home-turned-oak-planter",
  "home-haven-sofa",
  "home-round-jute-rug",
])

const SIZES =
  "(min-width: 1280px) 296px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 48vw"

const arrowClassName = cn(
  "absolute top-1/2 z-10 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-background text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
  "transition-opacity duration-150",
  // Touch: always there. Mouse: shown while the photograph is hovered.
  "pointer-fine:opacity-0 pointer-fine:group-hover/media:opacity-100 pointer-fine:focus-visible:opacity-100"
)

/*
 * The arrows wrap around rather than disabling at the ends: a disabled
 * button would drop keyboard focus on the last photograph.
 */
function CardCarousel({ product }: { product: Product }) {
  const { ref: trackRef, index: current, goTo } = useSnapCarousel()
  const images = product.images
  const soldOut = isSoldOut(product)

  return (
    <div
      data-slot="product-card-media"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${product.title} photographs`}
      className="group/media relative overflow-hidden rounded-lg bg-muted"
    >
      <div
        ref={trackRef}
        data-slot="product-card-carousel"
        className="flex snap-x snap-mandatory scrollbar-none overflow-x-auto overscroll-x-contain"
      >
        {images.map((image, index) => (
          <div
            key={image.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${images.length}`}
            className="w-full shrink-0 snap-start"
          >
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes={SIZES}
              className={cn(soldOut && "opacity-70")}
            />
          </div>
        ))}
      </div>

      <CardBadge product={product} className="absolute top-2.5 left-2.5" />

      {images.length > 1 ? (
        <>
          <button
            type="button"
            aria-label={`Previous photograph of ${product.title}`}
            onClick={() => goTo((current - 1 + images.length) % images.length)}
            className={cn(arrowClassName, "left-2")}
          >
            <ChevronLeftIcon aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-label={`Next photograph of ${product.title}`}
            onClick={() => goTo((current + 1) % images.length)}
            className={cn(arrowClassName, "right-2")}
          >
            <ChevronRightIcon aria-hidden className="size-4" />
          </button>
          {/*
           * Dots are always visible: on a phone they are the only sign that
           * the photograph swipes. Each has a 24px target around a 6px mark.
           */}
          <div
            data-slot="product-card-dots"
            className="absolute inset-x-0 bottom-1.5 flex justify-center"
          >
            {images.map((image, index) => (
              <button
                key={image.src}
                type="button"
                aria-label={`Show photograph ${index + 1} of ${images.length}`}
                aria-current={current === index ? "true" : undefined}
                onClick={() => goTo(index)}
                className="group/dot flex size-6 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  aria-hidden
                  className={cn(
                    "ease-out-quint h-1.5 w-4 rounded-full bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.15)] transition-[opacity,scale] duration-250 motion-reduce:transition-none",
                    current === index
                      ? "opacity-100"
                      : "scale-x-[0.375] opacity-60 group-hover/dot:opacity-90"
                  )}
                />
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}

function GalleryCard({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (product: Product, options: Record<string, string>) => void
}) {
  const [added, flashAdded] = useTransientFlag()
  const soldOut = isSoldOut(product)
  const options = defaultOptions(product)
  const summary = optionSummary(options)

  return (
    <article data-slot="product-card" className="flex w-full flex-col gap-3">
      <CardCarousel product={product} />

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
        {summary ? (
          <p className="text-xs text-muted-foreground">{summary}</p>
        ) : null}
        <Rating
          value={product.rating.average}
          count={product.rating.count}
          className="text-xs"
        />
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className={cn("text-sm", soldOut && "text-muted-foreground")}
        />
        {soldOut ? (
          <span className="text-xs text-muted-foreground">Sold out</span>
        ) : (
          <button
            type="button"
            data-slot="product-card-add"
            onClick={() => {
              onAdd(product, options)
              flashAdded()
            }}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150 outline-none hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              added && "border-primary bg-primary text-primary-foreground"
            )}
          >
            {added ? (
              <CheckIcon aria-hidden className="size-3.5" />
            ) : (
              <PlusIcon aria-hidden className="size-3.5" />
            )}
            {added ? "Added" : "Add"}
            <span className="sr-only">
              , {product.title}
              {summary ? `, ${summary}` : ""}
            </span>
          </button>
        )}
      </div>
    </article>
  )
}

function GalleryGrid() {
  const cart = useCardCart()

  return (
    <CollectionPage
      store={store}
      title="The living room"
      count={products.length}
      bagCount={cart.count}
      announcement={cart.announcement}
      hint="Swipe a photograph, or use its arrows and dots, to see every angle."
    >
      <ul className={gridClassName}>
        {products.map((product) => (
          <li key={product.id} className="flex">
            <GalleryCard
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
  return <GalleryGrid />
}
