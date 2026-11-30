"use client"

import * as React from "react"
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"

import { ProductTile, ShelfPage, stayOnPage, useShelfCart } from "./shared"

const store = stores.tech
const products = store.products

const SIZES =
  "(min-width: 1280px) 280px, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 44vw"

const arrowClassName =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border bg-background transition-[opacity,background-color] duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:bg-background [&_svg]:size-4"

/*
 * A thumb that shows how much of the rail is in view and where. It follows
 * the scroll position directly (no easing), so it never lags the swipe. It
 * writes its transform straight to the element: a re-render per scroll
 * frame would buy nothing.
 */
function useScrollProgress(scroller: React.RefObject<HTMLElement | null>) {
  const thumbRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    const element = scroller.current
    const thumb = thumbRef.current
    if (!element || !thumb) return

    let frame = 0
    const update = () => {
      const visible = element.clientWidth / element.scrollWidth
      const max = element.scrollWidth - element.clientWidth
      const progress = max > 0 ? element.scrollLeft / max : 0
      thumb.style.width = `${Math.min(1, visible) * 100}%`
      // Translate is a percentage of the thumb's own width.
      thumb.style.transform = `translateX(${progress * ((1 - visible) / visible) * 100}%)`
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    schedule()
    element.addEventListener("scroll", schedule, { passive: true })
    const observer = new ResizeObserver(schedule)
    observer.observe(element)
    return () => {
      cancelAnimationFrame(frame)
      element.removeEventListener("scroll", schedule)
      observer.disconnect()
    }
  }, [scroller])

  return thumbRef
}

function CarouselFeaturedCollection({
  onAdd,
}: {
  onAdd: React.ComponentProps<typeof ProductTile>["onAdd"]
}) {
  const {
    ref: railRef,
    canPrev,
    canNext,
    prev,
    next,
  } = useSnapCarousel<HTMLUListElement>()
  const thumbRef = useScrollProgress(railRef)

  return (
    <section
      data-slot="featured-collection"
      aria-labelledby="featured-carousel-title"
      className="mx-auto max-w-7xl pt-8 pb-12 md:pt-10 md:pb-16"
    >
      <div className="flex items-end justify-between gap-6 px-4 md:px-8">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
            The full range
          </p>
          <h2
            id="featured-carousel-title"
            className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl"
          >
            Built to disappear into the work
          </h2>
        </div>
        <a
          href="#"
          onClick={stayOnPage}
          className="hidden min-h-6 shrink-0 items-center gap-1.5 rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
        >
          Shop all {products.length}
          <ArrowRightIcon aria-hidden className="size-4" />
        </a>
      </div>

      {/*
       * Native scroll with snap points: swipe, trackpad and Shift+wheel work
       * without script, and Tab moves through the tiles. A quarter of the
       * next tile peeks in at every width so the rail reads as scrollable.
       */}
      <ul
        ref={railRef}
        aria-label={`${products.length} products`}
        data-slot="featured-collection-rail"
        className="mt-6 flex snap-x snap-mandatory scroll-px-4 scrollbar-none gap-3 overflow-x-auto px-4 pb-1 md:mt-8 md:scroll-px-8 md:gap-5 md:px-8"
      >
        {products.map((product) => (
          <li
            key={product.id}
            className="w-[44vw] shrink-0 snap-start md:w-[calc((100%-2*1.25rem)/3.3)] lg:w-[calc((100%-3*1.25rem)/4.3)]"
          >
            <ProductTile product={product} sizes={SIZES} onAdd={onAdd} />
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center gap-4 px-4 md:mt-8 md:px-8">
        <div
          aria-hidden
          data-slot="featured-collection-progress"
          className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-border"
        >
          <div
            ref={thumbRef}
            className="absolute inset-y-0 left-0 w-1/4 rounded-full bg-foreground will-change-transform"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous products"
            className={arrowClassName}
            disabled={!canPrev}
            onClick={prev}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next products"
            className={arrowClassName}
            disabled={!canNext}
            onClick={next}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  const cart = useShelfCart()

  return (
    <ShelfPage
      store={store}
      bagCount={cart.count}
      announcement={cart.announcement}
      hint="Swipe the rail or use the arrows; the bar shows where you are."
    >
      <CarouselFeaturedCollection onAdd={(product) => cart.addToBag(product)} />
    </ShelfPage>
  )
}
