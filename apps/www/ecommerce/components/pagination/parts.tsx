"use client"

import type * as React from "react"
import { SearchIcon, ShoppingBagIcon } from "lucide-react"

import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/registry/fujin/ui/skeleton"

import { DEPARTMENT_STORE, isSoldOut, swatches, type Tile } from "./catalogue"

/*
 * Markup shared by the pagination variants: the store page around the grid,
 * a product tile, its loading skeleton and a footer that must stay reachable.
 */

export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

export const gridClassName =
  "grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5 lg:gap-x-6 lg:gap-y-10"

export const TILE_SIZES =
  "(min-width: 1280px) 290px, (min-width: 768px) 23vw, 46vw"

export function PageShell({
  crumb,
  title,
  blurb,
  hint,
  children,
}: {
  crumb: string
  title: string
  blurb: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
          <span className="font-serif text-xl whitespace-nowrap">
            {DEPARTMENT_STORE}
          </span>
          <div
            aria-hidden
            className="hidden flex-1 justify-center gap-7 text-sm text-muted-foreground lg:flex"
          >
            <span>Wear</span>
            <span>Skin</span>
            <span>Home</span>
            <span>Pantry</span>
            <span>Desk</span>
          </div>
          <div aria-hidden className="flex gap-4 text-muted-foreground">
            <SearchIcon className="size-5" />
            <ShoppingBagIcon className="size-5" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-16 md:px-8 md:pt-8">
        <p className="text-xs text-muted-foreground">
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Home
          </a>
          <span aria-hidden className="px-1.5">
            /
          </span>
          {crumb}
        </p>
        <h1 className="mt-2 font-serif text-3xl md:text-4xl">{title}</h1>
        <p className="mt-2 max-w-xl text-sm text-pretty text-muted-foreground">
          {blurb}
        </p>
        {hint ? (
          <PreviewHint className="mx-0 mt-4 text-left">{hint}</PreviewHint>
        ) : null}
        {children}
      </main>
    </div>
  )
}

type ProductTileProps = {
  tile: Tile
  /** Lets a variant move focus to a freshly loaded tile. */
  linkRef?: React.Ref<HTMLAnchorElement>
  priority?: boolean
}

export function ProductTile({ tile, linkRef, priority }: ProductTileProps) {
  const { product, image, colour } = tile
  const soldOut = isSoldOut(product)
  const onSale = !!product.compareAtPrice && !soldOut
  const colours = colour ? [] : swatches(product)

  return (
    <article data-slot="product-tile" className="group/tile relative">
      <div className="relative overflow-hidden rounded-md bg-muted">
        <StoreImage
          image={image}
          ratio={4 / 5}
          sizes={TILE_SIZES}
          priority={priority}
          className={cn(
            "ease-out-quint transition-transform duration-500 motion-reduce:transition-none pointer-fine:group-hover/tile:scale-[1.03]",
            soldOut && "opacity-70"
          )}
        />
        {soldOut || onSale ? (
          <span
            className={cn(
              "absolute top-2 left-2 inline-flex h-6 items-center rounded-full px-2.5 text-[0.6875rem] font-medium tracking-wide",
              soldOut
                ? "bg-muted text-muted-foreground"
                : "bg-destructive text-destructive-foreground"
            )}
          >
            {soldOut ? "Sold out" : "Sale"}
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex flex-col gap-0.5 text-sm">
        <p className="text-[0.6875rem] tracking-wide text-muted-foreground uppercase">
          {product.vendor}
        </p>
        <h3 className="leading-snug">
          {/* The link covers the whole tile, so the photograph is a target too. */}
          <a
            ref={linkRef}
            href="#"
            onClick={stayOnPage}
            className="rounded-sm outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.title}
            {colour ? (
              <span className="text-muted-foreground">, {colour}</span>
            ) : null}
          </a>
        </h3>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="mt-0.5 text-muted-foreground"
        />
        {colours.length > 1 ? (
          <span className="mt-1.5 flex items-center gap-1.5">
            <span className="sr-only">{colours.length} colours</span>
            {colours.map((value) => (
              <span
                key={value.label}
                aria-hidden
                className="size-3 rounded-full border border-foreground/15"
                style={{ backgroundColor: value.color }}
              />
            ))}
          </span>
        ) : null}
      </div>
    </article>
  )
}

/** Same footprint as a tile, so nothing shifts when the real one arrives. */
export function TileSkeleton() {
  return (
    <div data-slot="product-tile-skeleton" aria-hidden>
      <Skeleton className="aspect-[4/5] w-full rounded-md" />
      <Skeleton className="mt-3 h-3 w-16" />
      <Skeleton className="mt-2 h-4 w-3/4" />
      <Skeleton className="mt-2 h-4 w-12" />
    </div>
  )
}

/** A real footer, so it is obvious whether infinite loading lets you reach it. */
export function StoreFooter() {
  const columns = [
    { heading: "Shop", links: ["Wear", "Skin", "Home", "Pantry", "Desk"] },
    {
      heading: "Help",
      links: ["Delivery", "Returns", "Track an order", "Contact"],
    },
    { heading: "About", links: ["Our makers", "Stores", "Journal"] },
  ]
  return (
    <footer data-slot="store-footer" className="border-t bg-muted/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[2fr_1fr_1fr_1fr] md:px-8">
        <div>
          <p className="font-serif text-xl">{DEPARTMENT_STORE}</p>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            Five independent makers under one roof, and one basket for all of
            them.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="text-sm font-medium">{column.heading}</h2>
            <ul className="mt-3 flex flex-col gap-1 text-sm text-muted-foreground">
              {column.links.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    onClick={stayOnPage}
                    className="inline-flex min-h-6 items-center rounded-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  )
}

/*
 * Simulated network time for fetching the next page. A real store waits on
 * a request here; the preview waits on a timer so the loading state is seen.
 */
export const NETWORK_DELAY_MS = 650
