"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  AccountLink,
  CartLink,
  MobileMenu,
  navLinkClassName,
  ProductRow,
  SearchSheet,
  stay,
  storeNav,
  useHeaderCart,
  Wordmark,
} from "./parts"

const store = stores.fashion
const nav = storeNav(store, [{ label: "Journal" }])

const COMPACT_AFTER_PX = 80

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true })
  return () => window.removeEventListener("scroll", onChange)
}

/* Read from the browser, never stored: there is no state to fall out of sync. */
function useScrolledPast(offset: number) {
  return React.useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > offset,
    () => false
  )
}

function InlineHeader({ cartCount }: { cartCount: number }) {
  const compact = useScrolledPast(COMPACT_AFTER_PX)

  return (
    /*
     * The outer box keeps the full bar height in the page at all times, so
     * compacting never pulls the content up under the pointer. Only the bar
     * inside shrinks; the strip it leaves is see-through and click-through.
     */
    <div className="pointer-events-none sticky top-0 z-40 h-16 lg:h-18">
      <header
        data-slot="header"
        data-compact={compact || undefined}
        className={cn(
          "group pointer-events-auto h-16 border-b border-transparent bg-background text-foreground lg:h-18",
          "ease-in-out-cubic transition-[height,border-color] duration-250 motion-reduce:transition-none",
          "data-compact:h-14 data-compact:border-border lg:data-compact:h-14"
        )}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center gap-2 px-2 md:px-6 lg:gap-10 lg:px-8">
          <MobileMenu store={store} nav={nav} className="lg:hidden" />
          <Wordmark
            store={store}
            className="ease-in-out-cubic origin-left transition-transform duration-250 group-data-compact:scale-[0.86] motion-reduce:transition-none"
          />
          <nav aria-label="Main" className="hidden flex-1 lg:block">
            <ul className="flex items-center gap-7">
              {nav.map((item) => (
                <li key={item.label}>
                  <a href="#" onClick={stay} className={navLinkClassName}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div
            data-slot="header-utilities"
            className="ml-auto flex items-center lg:ml-0"
          >
            <SearchSheet store={store} />
            <AccountLink className="max-sm:hidden" />
            <CartLink count={cartCount} />
          </div>
        </div>
      </header>
    </div>
  )
}

export default function Preview() {
  const cart = useHeaderCart(store)
  const hero = store.heroes[0]

  return (
    <>
      <InlineHeader cartCount={cart.count} />
      <section aria-label="Autumn collection" className="px-2 md:px-4">
        <div className="relative h-[min(70svh,560px)] overflow-hidden rounded-lg">
          {hero ? (
            <StoreImage
              image={hero}
              sizes="100vw"
              priority
              className="object-[50%_35%]"
            />
          ) : null}
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-black/65 via-black/20 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 p-6 text-white md:p-10">
            <p className="text-xs tracking-[0.2em] uppercase">Autumn 2026</p>
            <h1 className="max-w-xl font-serif text-4xl leading-[1.05] md:text-6xl">
              Wool, cut to outlast the season
            </h1>
            <a
              href="#"
              onClick={stay}
              className="inline-flex h-10 items-center rounded-md bg-white px-5 text-sm font-medium text-black outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              Shop outerwear
            </a>
          </div>
        </div>
      </section>
      <PreviewHint className="mt-6">
        Scroll a little: after 80px the bar tightens and gains a hairline. Add
        something to watch the bag count.
      </PreviewHint>
      <ProductRow
        store={store}
        title="New this week"
        onAdd={(product) => cart.add(product)}
      />
      <PageFiller rows={3} />
    </>
  )
}
