"use client"

import { stores } from "@/ecommerce/data"

import {
  GRID_SIZES,
  linkClassName,
  plural,
  ProductGrid,
  stayOnPage,
  StoreBar,
} from "./parts"

const store = stores.food
const products = store.products

/*
 * Text only, so the first row of products sits as high on the page as it
 * can. No motion: there is nothing here that needs explaining.
 */
function MinimalCollectionHeader() {
  return (
    <section
      data-slot="collection-header"
      aria-labelledby="collection-title"
      className="mx-auto max-w-7xl px-4 pt-6 md:px-8 md:pt-10"
    >
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <li className="inline-flex items-center gap-1.5">
            <a href="#" onClick={stayOnPage} className={linkClassName}>
              Home
            </a>
            <span aria-hidden>/</span>
          </li>
          <li>
            <span aria-current="page" className="text-foreground">
              The pantry
            </span>
          </li>
        </ol>
      </nav>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b pb-5 md:pb-6">
        <h1
          id="collection-title"
          className="font-serif text-3xl leading-tight md:text-4xl"
        >
          The pantry
        </h1>
        <p className="text-sm text-muted-foreground tabular-nums">
          {plural(products.length)}
        </p>
        <p className="w-full text-sm text-pretty text-muted-foreground md:text-[0.9375rem]">
          Coffee roasted on Tuesdays, and the few good things we keep beside it.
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
        nav={["Coffee", "Tea", "Brew gear", "Pantry", "Subscriptions"]}
        current="Pantry"
      />
      <main className="pb-16">
        <MinimalCollectionHeader />
        <div className="mx-auto max-w-7xl px-4 pt-6 md:px-8 md:pt-8">
          <ProductGrid
            products={products}
            sizes={GRID_SIZES}
            label="The pantry"
          />
        </div>
      </main>
    </div>
  )
}
