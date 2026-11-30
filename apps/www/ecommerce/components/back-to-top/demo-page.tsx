"use client"

import * as React from "react"

import type { Store } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"

/** Every link in a preview stays on the page. */
export function stay(event: React.MouseEvent) {
  event.preventDefault()
}

export const TOP_ID = "back-to-top-target"

/**
 * Scrolls home and puts keyboard focus there too, so the next Tab continues
 * from the top of the page rather than from a button at the bottom of it.
 * Smooth for most people; an instant jump for anyone who asked for less
 * motion.
 */
export function scrollToTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
  document.getElementById(TOP_ID)?.focus({ preventScroll: true })
}

/*
 * Whether the page has been scrolled past `threshold` pixels (one viewport
 * by default). Read once per frame; state changes only when the answer does.
 */
export function useScrolledPast(threshold?: number) {
  const [past, setPast] = React.useState(false)

  React.useEffect(() => {
    let frame = 0
    const update = () =>
      setPast(window.scrollY > (threshold ?? window.innerHeight))
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [threshold])

  return past
}

/*
 * Preview scaffolding: a long collection page, so there is somewhere to come
 * back from. The focus target sits first in the page, before the header.
 */
export function CollectionPage({
  store,
  hint,
  children,
}: {
  store: Store
  hint: string
  children?: React.ReactNode
}) {
  const collection = store.collections[0]
  const products = [...store.products, ...store.products].slice(0, 16)

  return (
    <>
      <span id={TOP_ID} tabIndex={-1} className="sr-only">
        Top of page
      </span>
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 md:px-8">
          <a
            href="#"
            onClick={stay}
            className="rounded-sm font-serif text-2xl leading-none whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {store.name}
            <span className="sr-only">, home</span>
          </a>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex gap-6 text-sm">
              {store.collections.map((item) => (
                <li key={item.handle}>
                  <a
                    href="#"
                    onClick={stay}
                    className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl px-4 pt-10 md:px-8">
        <h1 className="font-serif text-5xl leading-none">
          {collection?.title ?? store.name}
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          {collection?.blurb ?? store.tagline}
        </p>
        <PreviewHint className="mt-6 ml-0">{hint}</PreviewHint>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {products.map((product, index) => (
            <li key={`${product.id}-${index}`}>
              <a
                href="#"
                onClick={stay}
                className="group flex flex-col gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <span className="block overflow-hidden rounded-md">
                  {product.images[0] ? (
                    <StoreImage
                      image={product.images[0]}
                      ratio={4 / 5}
                      sizes="(min-width: 768px) 25vw, 50vw"
                      maxWidth={800}
                    />
                  ) : null}
                </span>
                <span className="text-sm group-hover:underline group-hover:underline-offset-4">
                  {product.title}
                </span>
                <Price
                  price={product.price}
                  compareAtPrice={product.compareAtPrice}
                  className="text-sm"
                />
                <Rating
                  value={product.rating.average}
                  count={product.rating.count}
                  className="text-xs"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <PageFiller rows={3} />
      {children}
    </>
  )
}
