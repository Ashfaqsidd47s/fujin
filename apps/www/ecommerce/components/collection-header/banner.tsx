"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { GRID_SIZES, plural, ProductGrid, stayOnPage, StoreBar } from "./parts"

const store = stores.home
const products = store.products
const [banner] = store.heroes

const crumbClassName =
  "inline-flex min-h-6 items-center rounded-sm text-white/80 underline-offset-4 outline-none hover:text-white hover:underline focus-visible:ring-2 focus-visible:ring-white"

function BannerCollectionHeader() {
  const reducedMotion = useReducedMotion()
  const [expanded, setExpanded] = React.useState(false)
  const moreId = React.useId()

  return (
    <section data-slot="collection-header" aria-labelledby="collection-title">
      {/*
       * The photograph carries the title; the description sits below it on
       * the page background, where a paragraph is comfortable to read.
       */}
      <div
        data-slot="collection-header-banner"
        className="relative isolate h-72 overflow-hidden bg-muted md:h-80 lg:h-[22rem]"
      >
        {banner ? (
          <motion.div
            className="absolute inset-0 -z-10"
            // Settles from a slight zoom as the page opens. MotionConfig
            // drops the scale under reduced motion.
            initial={{ scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: duration.slower, ease: ease.out }}
          >
            <StoreImage image={banner} sizes="100vw" priority alt="" />
          </motion.div>
        ) : null}
        {/* Scrim: keeps white text above 4.5:1 on any part of the photo. */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-t from-black/70 via-black/25 to-black/10"
        />
        <div className="mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-7 text-white md:px-8 md:pb-10">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs">
              <li className="inline-flex items-center gap-1.5">
                <a href="#" onClick={stayOnPage} className={crumbClassName}>
                  Home
                </a>
                <span aria-hidden className="text-white/60">
                  /
                </span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <a href="#" onClick={stayOnPage} className={crumbClassName}>
                  Shop
                </a>
                <span aria-hidden className="text-white/60">
                  /
                </span>
              </li>
              <li>
                <span aria-current="page" className="text-white">
                  Furniture &amp; objects
                </span>
              </li>
            </ol>
          </nav>
          <h1
            id="collection-title"
            className="mt-3 max-w-2xl font-serif text-4xl leading-[1.05] text-balance md:text-5xl lg:text-6xl"
          >
            Furniture &amp; objects
          </h1>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 pt-6 md:flex-row md:items-start md:justify-between md:gap-12 md:px-8 md:pt-8">
        <div
          data-slot="collection-header-description"
          className="max-w-2xl text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground"
        >
          <p>
            Pieces made to be used every day and kept for decades: solid oak,
            washed linen, bouclé and stoneware, finished by hand in small
            workshops.
          </p>
          <AnimatePresence initial={false}>
            {expanded ? (
              <motion.div
                key="more"
                id={moreId}
                // Height is not a transform, so MotionConfig would still
                // animate it; reduced motion opens it instantly instead.
                initial={{ height: 0, opacity: 0 }}
                animate={{
                  height: "auto",
                  opacity: 1,
                  transition: {
                    duration: reducedMotion ? 0 : duration.base,
                    ease: ease.out,
                  },
                }}
                exit={{
                  height: 0,
                  opacity: 0,
                  transition: {
                    duration: reducedMotion ? 0 : duration.fast,
                    ease: ease.in,
                  },
                }}
                className="overflow-hidden"
              >
                <p className="pt-3">
                  Everything is made to order or in small runs by the eight
                  workshops we work with in Portugal, Lithuania and the north of
                  England. Upholstery is filled with wool and natural latex
                  rather than foam, the timber comes from managed European
                  forests, and the ceramics are fired slowly, once, so no two
                  glazes are quite alike.
                </p>
                <p className="pt-3">
                  Larger pieces arrive by two-person delivery to the room you
                  choose, and the packaging leaves with the van.
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={expanded ? moreId : undefined}
            onClick={() => setExpanded((current) => !current)}
            className="mt-2 inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-sm text-sm font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {expanded ? "Read less" : "Read more"}
            <ChevronDownIcon
              aria-hidden
              className="size-4 transition-transform duration-200 ease-out data-[open]:rotate-180 motion-reduce:transition-none"
              data-open={expanded ? "" : undefined}
            />
          </button>
        </div>
        <p className="shrink-0 text-sm text-muted-foreground tabular-nums md:pt-0.5">
          {plural(products.length)}
        </p>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <div className="min-h-svh bg-background">
      <StoreBar
        name={store.name}
        nav={["Living", "Dining", "Lighting", "Textiles", "Journal"]}
        current="Living"
      />
      <main>
        <BannerCollectionHeader />
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 md:px-8">
          <PreviewHint className="mx-0 mb-6 text-left">
            Read more opens the rest of the description in place; the grid moves
            down smoothly rather than jumping.
          </PreviewHint>
          <ProductGrid
            products={products}
            sizes={GRID_SIZES}
            label="Furniture & objects"
          />
        </div>
      </main>
    </div>
  )
}
