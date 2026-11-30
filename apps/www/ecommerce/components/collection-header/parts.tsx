"use client"

import type * as React from "react"
import { SearchIcon, ShoppingBagIcon } from "lucide-react"

import type { Product } from "@/ecommerce/data/types"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/*
 * Preview scaffolding and a small product tile shared by the
 * collection-header variants. The header is the subject; the store bar and
 * the grid only show where it sits.
 */

export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

export function plural(count: number, word = "product") {
  return `${count} ${count === 1 ? word : `${word}s`}`
}

export const linkClassName =
  "rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"

/** A plain store bar, so the collection header is seen under a real header. */
export function StoreBar({
  name,
  nav,
  current,
}: {
  name: string
  nav: string[]
  current?: string
}) {
  return (
    <header
      data-slot="store-bar"
      aria-label={`${name} store`}
      className="border-b bg-background"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
        <span className="font-serif text-xl whitespace-nowrap">{name}</span>
        <div
          aria-hidden
          className="hidden flex-1 justify-center gap-7 text-sm text-muted-foreground lg:flex"
        >
          {nav.map((item) => (
            <span
              key={item}
              className={cn(item === current && "text-foreground")}
            >
              {item}
            </span>
          ))}
        </div>
        <div aria-hidden className="flex gap-4 text-muted-foreground">
          <SearchIcon className="size-5" />
          <ShoppingBagIcon className="size-5" />
        </div>
      </div>
    </header>
  )
}

export function ProductTile({
  product,
  sizes,
}: {
  product: Product
  sizes: string
}) {
  const [image] = product.images
  const soldOut = product.inventory <= 0

  return (
    <article data-slot="collection-product" className="group/tile relative">
      <div className="relative overflow-hidden rounded-md bg-muted">
        {image ? (
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes={sizes}
            className={cn(
              "ease-out-quint transition-transform duration-500 motion-reduce:transition-none pointer-fine:group-hover/tile:scale-[1.03]",
              soldOut && "opacity-70"
            )}
          />
        ) : null}
        {soldOut ? (
          <span className="absolute top-2 left-2 inline-flex h-6 items-center rounded-full bg-muted px-2.5 text-[0.6875rem] font-medium tracking-wide text-muted-foreground">
            Sold out
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex flex-col gap-1 text-sm">
        <h3 className="leading-snug">
          {/* The link covers the whole tile, so the photograph is a target too. */}
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.title}
          </a>
        </h3>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-muted-foreground"
        />
      </div>
    </article>
  )
}

export function ProductGrid({
  products,
  sizes,
  label,
  className,
}: {
  products: Product[]
  sizes: string
  label: string
  className?: string
}) {
  return (
    <ul
      aria-label={label}
      className={cn(
        "grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6",
        className
      )}
    >
      {products.map((product) => (
        <li key={product.id}>
          <ProductTile product={product} sizes={sizes} />
        </li>
      ))}
    </ul>
  )
}

export const GRID_SIZES =
  "(min-width: 1280px) 290px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw"
