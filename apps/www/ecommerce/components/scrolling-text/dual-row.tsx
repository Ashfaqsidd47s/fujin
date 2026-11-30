"use client"

import * as React from "react"
import { PauseIcon, PlayIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage } from "./demo-page"

const store = stores.beauty

function product(id: string) {
  const match = store.products.find((candidate) => candidate.id === id)
  if (!match) throw new Error(`No product "${id}" in ${store.name}`)
  return match
}

/* The upper row: what the brand stands for, each word paired with a bottle. */
const values: { word: string; product: Product }[] = [
  { word: "Cold-pressed", product: product("beauty-golden-hour-face-oil") },
  { word: "Amber glass", product: product("beauty-night-renewal-serum") },
  { word: "Small batch", product: product("beauty-amber-body-oil") },
  { word: "Refillable", product: product("beauty-bergamot-candle") },
]

/* The lower row: the products themselves, each a link to its page. */
const featured = [
  "beauty-golden-hour-face-oil",
  "beauty-night-renewal-serum",
  "beauty-rich-night-cream",
  "beauty-neroli-toning-mist",
  "beauty-kaolin-clay-mask",
  "beauty-amber-body-oil",
].map(product)

/** Pixels per second for each row; the rows differ so they never lock step. */
const SPEED = { values: 46, products: 38 }

function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

function ValuesCopy() {
  return (
    <>
      {values.map((item) => (
        <li
          key={item.word}
          className="flex items-center gap-[0.35em] pr-[0.6em]"
        >
          <span className="whitespace-nowrap">{item.word}</span>
          <span className="block size-[0.82em] shrink-0 overflow-hidden rounded-full bg-muted">
            <StoreImage
              image={item.product.images[0]!}
              ratio={1}
              sizes="96px"
              maxWidth={320}
              alt=""
            />
          </span>
        </li>
      ))}
    </>
  )
}

function ProductsCopy() {
  return (
    <>
      {featured.map((item) => (
        <li key={item.id} className="pr-3 md:pr-4">
          <a
            href="#"
            onClick={stayOnPage}
            className="group/item flex items-center gap-3 rounded-full border bg-background py-1.5 pr-5 pl-1.5 transition-colors duration-150 outline-none hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="block size-11 shrink-0 overflow-hidden rounded-full bg-muted md:size-12">
              <StoreImage
                image={item.images[0]!}
                ratio={1}
                sizes="48px"
                maxWidth={320}
                alt=""
              />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-medium whitespace-nowrap md:text-base">
                {item.title}
              </span>
              <Price
                price={item.price}
                compareAtPrice={item.compareAtPrice}
                className="text-xs text-muted-foreground md:text-sm"
              />
            </span>
          </a>
        </li>
      ))}
    </>
  )
}

/*
 * One row of the band. The track holds the copy twice and slides by exactly
 * one copy; `reverse` runs it the other way. The second copy is `inert`, so
 * its links are neither focusable nor read out. The loop's duration follows
 * the measured width of one copy, so both rows move at a steady pixel speed
 * at any screen size.
 */
function Row({
  label,
  speed,
  reverse = false,
  className,
  children,
}: {
  label: string
  speed: number
  reverse?: boolean
  className?: string
  children: React.ReactNode
}) {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const copyRef = React.useRef<HTMLUListElement>(null)

  React.useEffect(() => {
    const track = trackRef.current
    const copy = copyRef.current
    if (!track || !copy) return
    const apply = () =>
      track.style.setProperty(
        "--marquee-duration",
        `${(copy.offsetWidth / speed).toFixed(2)}s`
      )
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(copy)
    return () => observer.disconnect()
  }, [speed])

  return (
    <div
      data-slot="scrolling-text-row"
      className={cn(
        // Soft edges, so the row runs out of view instead of being cut off.
        // With reduced motion the row is a still strip you can scroll.
        "overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]",
        "motion-reduce:[scrollbar-width:thin] motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]",
        className
      )}
    >
      <div
        ref={trackRef}
        data-slot="scrolling-text-track"
        className={cn(
          "animate-marquee flex w-max motion-reduce:animate-none",
          reverse && "[animation-direction:reverse]",
          // Held by the band's pause button, by the pointer and by focus.
          "group-focus-within/band:[animation-play-state:paused] group-hover/band:[animation-play-state:paused] group-data-[paused]/band:[animation-play-state:paused]"
        )}
      >
        <ul
          ref={copyRef}
          aria-label={label}
          className="flex shrink-0 items-center motion-reduce:px-4"
        >
          {children}
        </ul>
        <ul
          aria-hidden
          inert
          className="flex shrink-0 items-center motion-reduce:hidden"
        >
          {children}
        </ul>
      </div>
    </div>
  )
}

function DualRowScrollingText() {
  const [paused, setPaused] = React.useState(false)

  return (
    <section
      data-slot="scrolling-text"
      data-paused={paused || undefined}
      aria-label={`${store.name}, in brief`}
      className="group/band relative flex flex-col gap-5 border-y py-8 md:gap-7 md:py-12"
    >
      <Row
        label="What goes into every bottle"
        speed={SPEED.values}
        className="font-serif text-5xl leading-none tracking-tight md:text-7xl"
      >
        <ValuesCopy />
      </Row>
      <Row label="Bestsellers" speed={SPEED.products} reverse>
        <ProductsCopy />
      </Row>

      {/*
       * One control for both rows. It sits on the band's right edge, outside
       * the moving content, so it never slides away from the pointer.
       */}
      <button
        type="button"
        data-slot="scrolling-text-toggle"
        aria-pressed={paused}
        aria-label={paused ? "Play the moving rows" : "Pause the moving rows"}
        onClick={() => setPaused((current) => !current)}
        className="absolute top-1/2 right-3 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-background shadow-sm transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hidden md:right-6"
      >
        {paused ? (
          <PlayIcon aria-hidden className="size-4" />
        ) : (
          <PauseIcon aria-hidden className="size-4" />
        )}
      </button>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Face", "Body", "Bath & hand", "Home", "Journal"]}
      hint="Both rows hold still under the pointer or while a product has keyboard focus; the round button stops them for good."
    >
      <DualRowScrollingText />
    </DemoPage>
  )
}
