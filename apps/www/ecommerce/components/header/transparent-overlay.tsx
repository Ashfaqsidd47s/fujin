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

const store = stores.beauty
const nav = storeNav(store)

/*
 * True once the hero has slid a full header height up under the bar. A
 * sentinel the height of the header sits at the hero's top edge; when it has
 * left the viewport, the bar is no longer over the part of the photo it was
 * designed against, so it turns solid.
 */
function useOverHero() {
  const sentinelRef = React.useRef<HTMLDivElement>(null)
  const [overHero, setOverHero] = React.useState(true)

  React.useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setOverHero(entry.isIntersecting)
    })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  return { sentinelRef, overHero }
}

function TransparentOverlayHeader({
  solid,
  cartCount,
}: {
  solid: boolean
  cartCount: number
}) {
  return (
    <header
      data-slot="header"
      data-solid={solid || undefined}
      className={cn(
        "group fixed inset-x-0 top-0 z-40 text-white data-solid:text-foreground",
        // Colour, not position: the text cross-fades from white to the
        // theme's foreground while the backdrop fades in underneath it.
        "ease-in-out-cubic transition-colors duration-300"
      )}
    >
      <div
        aria-hidden
        data-slot="header-backdrop"
        className="ease-in-out-cubic absolute inset-0 border-b bg-background opacity-0 transition-opacity duration-300 group-data-solid:opacity-100"
      />
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-2 px-2 md:px-6 lg:h-18 lg:px-8">
        <MobileMenu store={store} nav={nav} className="lg:hidden" />
        <Wordmark store={store} className="text-[1.75rem]" />
        <nav aria-label="Main" className="hidden flex-1 lg:block">
          <ul className="flex items-center justify-center gap-8">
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
          <CartLink
            count={cartCount}
            badgeClassName="bg-white text-black transition-colors duration-300 group-data-solid:bg-primary group-data-solid:text-primary-foreground"
          />
        </div>
      </div>
    </header>
  )
}

export default function Preview() {
  const cart = useHeaderCart(store)
  const { sentinelRef, overHero } = useOverHero()
  const hero = store.heroes[3]

  return (
    <>
      <TransparentOverlayHeader solid={!overHero} cartCount={cart.count} />
      <section
        aria-labelledby="overlay-hero-title"
        className="relative h-[88svh] min-h-120 overflow-hidden"
      >
        <div
          ref={sentinelRef}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-16 lg:h-18"
        />
        {hero ? <StoreImage image={hero} sizes="100vw" priority /> : null}
        {/* Two scrims: one keeps the bar legible, one the headline. */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-black/50 to-transparent"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black/60 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-7xl flex-col items-start gap-4 px-4 pb-10 text-white md:px-8 md:pb-14">
          <p className="text-xs tracking-[0.2em] uppercase">
            The evening ritual
          </p>
          <h1
            id="overlay-hero-title"
            className="max-w-xl font-serif text-5xl leading-[1.02] md:text-7xl"
          >
            Slow hours, warm water, amber glass
          </h1>
          <a
            href="#"
            onClick={stay}
            className="inline-flex h-10 items-center rounded-md bg-white px-5 text-sm font-medium text-black outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            Shop the ritual
          </a>
        </div>
      </section>
      <PreviewHint className="mt-8">
        Scroll: once the photograph slides under the bar, it fades to solid.
      </PreviewHint>
      <ProductRow
        store={store}
        title="For the evening"
        onAdd={(product) => cart.add(product)}
      />
      <PageFiller rows={2} />
    </>
  )
}
