"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { ProductPage, useBag } from "./shared"

const store = stores.fashion
const collection =
  store.collections.find((item) => item.handle === "new-arrivals") ??
  store.collections[0]
// The collection's running order; the link always points one step along it.
const products = store.products

/* The top of the product page, so following the link visibly lands somewhere. */
function ProductSummary({ product }: { product: Product }) {
  const image = product.images[0]
  return (
    <div
      data-slot="product-summary"
      className="mx-auto grid max-w-6xl grid-cols-[6rem_minmax(0,1fr)] items-center gap-5 px-4 pt-6 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-8 md:px-8 md:pt-10"
    >
      {image ? (
        <div className="overflow-hidden rounded-lg bg-muted">
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes="144px"
            maxWidth={480}
          />
        </div>
      ) : null}
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="text-xs text-muted-foreground">{product.type}</p>
        <h1
          id="next-product-current"
          tabIndex={-1}
          className="font-serif text-2xl leading-tight outline-none md:text-4xl"
        >
          {product.title}
        </h1>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-base"
        />
        <p className="line-clamp-2 max-w-prose text-sm text-muted-foreground">
          {product.blurb}
        </p>
      </div>
    </div>
  )
}

function NextProductLink({
  next,
  position,
  onFollow,
}: {
  next: Product
  /** 1-based position of the next product in the collection. */
  position: number
  onFollow: () => void
}) {
  const image = next.images[0]
  return (
    <a
      href="#"
      data-slot="next-product"
      onClick={(event) => {
        event.preventDefault()
        onFollow()
      }}
      className="group/next grid overflow-hidden rounded-2xl border bg-muted/40 transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
    >
      {/*
       * One link for the whole card, so its name reads in order: where it
       * leads (next in the collection, and how far along), then what it is.
       */}
      <span className="flex flex-col justify-between gap-6 p-5 md:p-8">
        <span className="flex items-center justify-between gap-4 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          <span>Next in {collection?.title}</span>
          <span className="tracking-normal normal-case tabular-nums">
            {position} of {products.length}
          </span>
        </span>
        <span className="flex flex-col gap-3">
          <span className="font-serif text-3xl leading-[1.05] md:text-5xl">
            {next.title}
          </span>
          <span className="flex items-center gap-4 text-sm">
            <Price price={next.price} compareAtPrice={next.compareAtPrice} />
            <span className="text-muted-foreground">{next.type}</span>
          </span>
        </span>
        <span className="inline-flex items-center gap-2 text-sm font-medium">
          View product
          <ArrowRightIcon
            aria-hidden
            className="ease-out-quint size-4 transition-transform duration-250 group-hover/next:translate-x-1 motion-reduce:transition-none"
          />
        </span>
      </span>
      {image ? (
        <span className="relative block aspect-[4/3] overflow-hidden bg-muted md:aspect-auto md:min-h-80">
          <StoreImage
            image={image}
            sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw"
            maxWidth={1080}
            alt=""
            // A slow, slight zoom on fine pointers says the whole card is
            // the link; touch never sees it.
            className="ease-out-quint absolute inset-0 transition-transform duration-700 motion-reduce:transition-none pointer-fine:group-hover/next:scale-[1.03]"
          />
        </span>
      ) : null}
    </a>
  )
}

function NextProductRelatedProducts() {
  const [index, setIndex] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")
  const [followed, setFollowed] = React.useState(false)

  const currentProduct = products[index]
  const nextIndex = (index + 1) % products.length
  const previousIndex = (index - 1 + products.length) % products.length
  const next = products[nextIndex]
  const previous = products[previousIndex]

  // A real link loads the next page at its top; the preview does the same,
  // then hands focus to the new title so keyboard users land with it.
  const go = (target: number) => {
    const product = products[target]
    if (!product) return
    setIndex(target)
    setFollowed(true)
    setAnnouncement(`Now viewing ${product.title}.`)
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })
    window.requestAnimationFrame(() => {
      document
        .getElementById("next-product-current")
        ?.focus({ preventScroll: true })
    })
  }

  if (!currentProduct || !next || !previous) return null

  return (
    <div>
      {/*
       * Like a new page load, the old page is simply gone and the next one
       * settles in (400ms): no exit to wait on, so focus can move to the new
       * title at once. The first page is there before any script runs.
       */}
      <motion.div
        key={currentProduct.id}
        initial={followed ? { opacity: 0, y: 12 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: duration.slow, ease: ease.out }}
      >
        <ProductSummary product={currentProduct} />
      </motion.div>

      <section
        data-slot="related-products"
        aria-label="Continue browsing"
        className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 md:px-8 md:py-10"
      >
        <motion.div
          key={next.id}
          initial={followed ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: duration.slow, ease: ease.out }}
        >
          <NextProductLink
            next={next}
            position={nextIndex + 1}
            onFollow={() => go(nextIndex)}
          />
        </motion.div>
        <a
          href="#"
          data-slot="previous-product"
          onClick={(event) => {
            event.preventDefault()
            go(previousIndex)
          }}
          className="inline-flex min-h-10 w-fit items-center gap-2 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeftIcon aria-hidden className="size-4" />
          <span>
            Previous: <span className="text-foreground">{previous.title}</span>
          </span>
        </a>
      </section>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}

export default function Preview() {
  const bag = useBag()
  return (
    <ProductPage
      store={store}
      bagCount={bag.count}
      announcement={bag.announcement}
      hint="Follow the large card to the next piece in the collection; the page above changes to it."
      filler={0}
    >
      <NextProductRelatedProducts />
    </ProductPage>
  )
}
