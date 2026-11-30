"use client"

import type * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage, stayOnPage } from "./shared"

const store = stores.fashion
const coat = store.products.find(
  (product) => product.id === "lo-hale-wrap-coat"
)!

/*
 * Image tiles ease their photograph forward on hover and keyboard focus
 * (scale 1.03, 700ms); the text and product tiles stay still, so the grid
 * never moves as a whole.
 */
const zoomClassName =
  "ease-out-quint transition-transform duration-700 motion-safe:group-focus-visible/tile:scale-[1.03] motion-safe:pointer-fine:group-hover/tile:scale-[1.03]"

const tileClassName =
  "group/tile relative isolate flex size-full overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

function TileAction({
  children,
  onImage = false,
}: {
  children: React.ReactNode
  onImage?: boolean
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "mt-4 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 group-hover/tile:underline",
        onImage ? "text-white" : undefined
      )}
    >
      {children}
      <ArrowRightIcon className="ease-out-quint size-4 transition-transform duration-250 motion-safe:group-hover/tile:translate-x-0.5" />
    </span>
  )
}

function BentoPromoTiles() {
  return (
    <section
      data-slot="promo-tiles"
      aria-labelledby="bento-title"
      className="mx-auto max-w-7xl px-4 py-8 md:px-8"
    >
      <h2 id="bento-title" className="sr-only">
        This season at Linnet &amp; Oake
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4 lg:grid-rows-[17rem_17rem]">
        {/* Large image tile: the campaign. */}
        <li
          data-slot="promo-tile"
          data-kind="image"
          className="col-span-2 aspect-[4/5] sm:aspect-[16/10] lg:row-span-2 lg:aspect-auto"
        >
          <a
            href="#"
            aria-label="Outerwear: coats to keep for a decade. Shop outerwear"
            className={cn(tileClassName, "bg-neutral-900 text-white")}
            onClick={stayOnPage}
          >
            <StoreImage
              image={store.lifestyle[2]!}
              alt=""
              sizes="(min-width: 1024px) 50vw, 100vw"
              className={cn(
                "absolute inset-0 -z-10 object-[50%_12%]",
                zoomClassName
              )}
            />
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-linear-to-t from-black/70 via-black/15 via-40% to-transparent"
            />
            <div className="mt-auto flex flex-col items-start p-6 md:p-8">
              <p className="text-xs font-medium tracking-[0.18em] text-white/80 uppercase">
                Outerwear
              </p>
              <h3 className="mt-3 max-w-sm font-serif text-3xl leading-[1.05] tracking-tight text-balance md:text-5xl">
                Coats to keep for a decade
              </h3>
              <TileAction onImage>Shop outerwear</TileAction>
            </div>
          </a>
        </li>

        {/* Product tile: one hero piece, priced. */}
        <li
          data-slot="promo-tile"
          data-kind="product"
          className="aspect-[3/4] min-h-0 lg:aspect-auto"
        >
          <a
            href="#"
            className={cn(tileClassName, "flex-col bg-muted")}
            onClick={stayOnPage}
          >
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <StoreImage
                image={coat.images[0]!}
                alt=""
                sizes="(min-width: 1024px) 25vw, 50vw"
                className={cn(
                  "absolute inset-0 object-[50%_25%]",
                  zoomClassName
                )}
              />
            </div>
            <div className="flex flex-col gap-0.5 p-3 md:p-4">
              <span className="text-xs text-muted-foreground">Bestseller</span>
              <h3 className="text-sm font-medium">{coat.title}</h3>
              <Price price={coat.price} className="text-sm" />
            </div>
          </a>
        </li>

        {/* Text tile: a service, not a product. */}
        <li data-slot="promo-tile" data-kind="text" className="min-h-0">
          <a
            href="#"
            aria-label="Repairs: mended free, for as long as you own it. How repairs work"
            className={cn(
              tileClassName,
              "flex-col justify-between bg-primary p-4 text-primary-foreground md:p-6"
            )}
            onClick={stayOnPage}
          >
            <p className="text-xs font-medium tracking-[0.18em] text-primary-foreground/70 uppercase">
              Repairs
            </p>
            <div>
              <h3 className="font-serif text-xl leading-tight tracking-tight text-balance sm:text-2xl md:text-3xl">
                Mended free, for as long as you own it
              </h3>
              <p className="mt-2 hidden text-sm leading-relaxed text-primary-foreground/75 sm:block">
                Send any Linnet &amp; Oake piece back to Porto and we will
                repair it at no cost.
              </p>
              <TileAction>How repairs work</TileAction>
            </div>
          </a>
        </li>

        {/* Wide image tile: the story behind the clothes. */}
        <li
          data-slot="promo-tile"
          data-kind="image"
          className="col-span-2 aspect-[3/2] sm:aspect-[16/7] lg:aspect-auto"
        >
          <a
            href="#"
            aria-label="Made in Porto: meet the atelier. Read the story"
            className={cn(tileClassName, "bg-neutral-900 text-white")}
            onClick={stayOnPage}
          >
            <StoreImage
              image={store.lifestyle[6]!}
              alt=""
              sizes="(min-width: 1024px) 50vw, 100vw"
              className={cn(
                "absolute inset-0 -z-10 object-[50%_40%]",
                zoomClassName
              )}
            />
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-linear-to-r from-black/65 via-black/25 via-50% to-transparent"
            />
            <div className="flex max-w-xs flex-col items-start justify-end p-5 md:p-6">
              <p className="text-xs font-medium tracking-[0.18em] text-white/80 uppercase">
                Made in Porto
              </p>
              <h3 className="mt-2 font-serif text-2xl leading-tight tracking-tight text-balance md:text-3xl">
                Meet the atelier
              </h3>
              <TileAction onImage>Read the story</TileAction>
            </div>
          </a>
        </li>
      </ul>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["New in", "Outerwear", "Knitwear", "Footwear", "Journal"]}
      below={
        <PreviewHint>
          Image, product and text tiles share one grid; on phones it folds to
          two columns.
        </PreviewHint>
      }
    >
      <BentoPromoTiles />
    </DemoPage>
  )
}
