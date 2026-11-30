"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import {
  getCountdown,
  rollingDeadline,
  useNowInSeconds,
} from "@/ecommerce/lib/use-countdown"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  DemoPage,
  formatEndDate,
  RollingDigits,
  spokenCountdown,
} from "./shared"

const store = stores.beauty

const SALE_IDS = [
  "beauty-golden-hour-face-oil",
  "beauty-evening-ritual-set",
  "beauty-amber-body-oil",
  "beauty-rich-night-cream",
  "beauty-bergamot-candle",
  "beauty-neroli-toning-mist",
]

const saleProducts = SALE_IDS.flatMap((id) => {
  const product = store.products.find((candidate) => candidate.id === id)
  return product ? [product] : []
})

/* The sale takes an exact 15% off, to the cent, while it runs. */
function onSale(product: Product): Product {
  return {
    ...product,
    price: Math.round(product.price * 85) / 100,
    compareAtPrice: product.price,
  }
}

const iconButtonClassName =
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default disabled:opacity-40 disabled:hover:bg-background [&_svg]:size-4"

/* True for two seconds after `trigger()`; a second add restarts the clock. */
function useAddedFlag() {
  const [added, setAdded] = React.useState(false)
  const [token, setToken] = React.useState(0)
  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2000)
    return () => window.clearTimeout(timer)
  }, [added, token])
  const trigger = React.useCallback(() => {
    setAdded(true)
    setToken((current) => current + 1)
  }, [])
  return [added, trigger] as const
}

function SaleCard({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (product: Product) => void
}) {
  const [added, trigger] = useAddedFlag()

  return (
    // `relative` keeps the Price's visually hidden labels (absolutely
    // positioned) inside the rail's clipping, instead of widening the page.
    <li
      data-slot="sale-strip-card"
      className="relative w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[calc((100%-3*1rem)/4)]"
    >
      <div className="relative overflow-hidden rounded-md bg-muted">
        <a
          href="#"
          className="block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={(event) => event.preventDefault()}
          aria-label={product.title}
        >
          <StoreImage
            image={product.images[0]!}
            ratio={4 / 5}
            sizes="(min-width: 1024px) 200px, (min-width: 640px) 30vw, 44vw"
            maxWidth={640}
            alt=""
          />
        </a>
        {/* Always visible: quick add never depends on hover. */}
        <button
          type="button"
          data-slot="sale-strip-add"
          data-added={added || undefined}
          aria-label={`Add ${product.title} to bag`}
          className={cn(
            iconButtonClassName,
            "absolute right-2 bottom-2 border-transparent shadow-sm",
            added && "bg-primary text-primary-foreground hover:bg-primary/90"
          )}
          onClick={() => {
            onAdd(product)
            trigger()
          }}
        >
          <span aria-hidden className="relative size-4">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={added ? "added" : "add"}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: duration.fast, ease: ease.out }}
                className="absolute inset-0"
              >
                {added ? <CheckIcon /> : <PlusIcon />}
              </motion.span>
            </AnimatePresence>
          </span>
        </button>
      </div>
      <h3 className="mt-3 text-sm leading-snug">{product.title}</h3>
      <Price
        price={product.price}
        compareAtPrice={product.compareAtPrice}
        className="mt-1 text-sm"
      />
    </li>
  )
}

function SaleStrip({
  deadlineOverride,
  onAdd,
}: {
  /** Preview only: an earlier deadline, to show the prices reverting. */
  deadlineOverride: number | null
  onAdd: (product: Product) => void
}) {
  // Demo deadline: the end of the current four-day window. A store passes
  // the sale's fixed end date, the same for every visitor.
  const now = useNowInSeconds()
  const deadline =
    deadlineOverride ?? (now === null ? null : rollingDeadline(now, 96))
  const countdown =
    now === null || deadline === null ? null : getCountdown(deadline, now)
  const ended = countdown?.total === 0
  const products = ended ? saleProducts : saleProducts.map(onSale)
  const { ref, canPrev, canNext, prev, next } =
    useSnapCarousel<HTMLUListElement>()

  const units = [
    { label: "d", value: countdown?.days ?? null },
    { label: "h", value: countdown?.hours ?? null },
    { label: "m", value: countdown?.minutes ?? null },
    { label: "s", value: countdown?.seconds ?? null },
  ]

  return (
    <section
      data-slot="sale-strip"
      data-state={ended ? "ended" : "running"}
      aria-labelledby="sale-strip-title"
      className="border-y bg-muted/40"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 md:px-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10 lg:py-10">
        <div
          data-slot="sale-strip-intro"
          className="flex min-h-[9.5rem] flex-col lg:min-h-0 lg:py-1"
        >
          <AnimatePresence mode="wait" initial={false}>
            {ended ? (
              <motion.div
                key="ended"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.slow, ease: ease.out }}
              >
                <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  Solstice sale · Closed
                </p>
                <h2
                  id="sale-strip-title"
                  className="mt-2 font-serif text-3xl leading-tight tracking-tight"
                >
                  The solstice sale has ended
                </h2>
                <p className="mt-3 text-sm text-pretty text-muted-foreground">
                  Everything is back to its usual price. Thank you for shopping
                  it.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="running"
                exit={{ opacity: 0 }}
                transition={{ duration: duration.fast, ease: ease.in }}
              >
                <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  Solstice sale
                </p>
                <h2
                  id="sale-strip-title"
                  className="mt-2 font-serif text-3xl leading-tight tracking-tight"
                >
                  15% off the evening edit
                </h2>
                <p className="mt-3 text-sm text-pretty text-muted-foreground">
                  Face oils, night care and the candle that goes with them.
                </p>
                <div
                  role="timer"
                  data-slot="sale-strip-timer"
                  aria-label={
                    deadline === null
                      ? "Time left in the sale"
                      : `Sale ends ${formatEndDate(deadline)}`
                  }
                  className="mt-4 flex items-baseline gap-2.5"
                >
                  <span className="sr-only">{spokenCountdown(countdown)}</span>
                  <span aria-hidden className="text-sm text-muted-foreground">
                    Ends in
                  </span>
                  {units.map((unit) => (
                    <span
                      key={unit.label}
                      className="flex items-baseline gap-0.5"
                    >
                      <RollingDigits
                        value={unit.value}
                        className="text-2xl font-medium"
                      />
                      <span
                        aria-hidden
                        className="text-xs text-muted-foreground"
                      >
                        {unit.label}
                      </span>
                    </span>
                  ))}
                </div>
                <p className="mt-3 h-10 text-sm text-pretty text-muted-foreground">
                  {deadline === null
                    ? null
                    : `Until ${formatEndDate(deadline)}.`}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
          <a
            href="#"
            className="mt-auto inline-flex h-10 w-fit items-center gap-2 rounded-sm pt-4 text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            onClick={(event) => event.preventDefault()}
          >
            {ended ? "Shop the evening edit" : "Shop the whole sale"}
            <ArrowRightIcon aria-hidden className="size-4" />
          </a>
        </div>

        <div className="min-w-0">
          <div className="mb-3 hidden justify-end gap-2 sm:flex">
            <button
              type="button"
              aria-label="Previous products"
              className={iconButtonClassName}
              disabled={!canPrev}
              onClick={prev}
            >
              <ChevronLeftIcon aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next products"
              className={iconButtonClassName}
              disabled={!canNext}
              onClick={next}
            >
              <ChevronRightIcon aria-hidden />
            </button>
          </div>
          <ul
            ref={ref}
            data-slot="sale-strip-rail"
            aria-label="Products in the sale"
            className="-mx-4 flex snap-x snap-mandatory scroll-px-4 scrollbar-none gap-4 overflow-x-auto px-4 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:scroll-px-0 lg:px-0"
          >
            {products.map((product) => (
              <SaleCard key={product.id} product={product} onAdd={onAdd} />
            ))}
          </ul>
        </div>
      </div>
      <p role="status" className="sr-only">
        {ended
          ? "The solstice sale has ended. Prices are back to normal."
          : null}
      </p>
    </section>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [deadlineOverride, setDeadlineOverride] = React.useState<number | null>(
    null
  )
  const [announcement, setAnnouncement] = React.useState("")

  const add = (product: Product) => {
    cart.add(product, 1, defaultOptions(product))
    const total = cart.count + 1
    setAnnouncement(
      `${product.title} added to your bag. ${total} ${total === 1 ? "item" : "items"} in your bag.`
    )
  }

  return (
    <DemoPage
      store={store}
      links={["Oils & Serums", "Body", "Bath & Hand", "Home Fragrance"]}
      bagCount={cart.count}
      below={
        <>
          <div className="mx-auto mt-6 flex max-w-7xl flex-wrap items-center justify-center gap-3 px-4">
            <PreviewHint className="mx-0">
              The plus on each photograph adds to the bag. Skip to the end to
              see prices return to normal.
            </PreviewHint>
            <button
              type="button"
              data-slot="sale-strip-simulate"
              className="inline-flex h-8 cursor-pointer items-center rounded-full border px-3.5 text-xs font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() =>
                setDeadlineOverride((current) =>
                  current === null ? Math.floor(Date.now() / 1000) + 5 : null
                )
              }
            >
              {deadlineOverride === null
                ? "Skip to the last 5 seconds"
                : "Restart the sale"}
            </button>
          </div>
          <p role="status" className="sr-only">
            {announcement}
          </p>
        </>
      }
    >
      <div className="pt-8 md:pt-10">
        <SaleStrip deadlineOverride={deadlineOverride} onAdd={add} />
      </div>
    </DemoPage>
  )
}
