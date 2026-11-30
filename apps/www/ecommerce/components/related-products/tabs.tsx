"use client"

import * as React from "react"
import { HistoryIcon } from "lucide-react"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import { Skeleton } from "@/registry/fujin/ui/skeleton"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/fujin/ui/tabs"

import { findProduct, ProductCard, ProductPage, useBag } from "./shared"

const store = stores.beauty
const current = findProduct(store, "beauty-golden-hour-face-oil")

const recommended = [
  "beauty-night-renewal-serum",
  "beauty-neroli-toning-mist",
  "beauty-rich-night-cream",
  "beauty-kaolin-clay-mask",
].map((id) => findProduct(store, id))

/* What this visitor looked at earlier in the session, newest first. */
const earlier = ["beauty-amber-body-oil", "beauty-bergamot-candle"].map((id) =>
  findProduct(store, id)
)

const SHOWN = 4
const SIZES = "(min-width: 1280px) 280px, (min-width: 768px) 22vw, 45vw"

/*
 * Stands in for the request a theme makes for each list: Shopify's
 * recommendations endpoint for one tab, product cards for the stored
 * handles for the other. Both are real round trips on a live store, which
 * is why each tab has a loading state at all.
 */
const REQUEST_MS = 700

type ListState = "idle" | "loading" | "ready"

/*
 * Loads a list once, the first time it is needed. `start` is safe to call
 * repeatedly; only the first call does anything.
 */
function useListRequest() {
  const [state, setState] = React.useState<ListState>("idle")
  const started = React.useRef(false)
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const start = React.useCallback(() => {
    if (started.current) return
    started.current = true
    setState("loading")
    timer.current = window.setTimeout(() => setState("ready"), REQUEST_MS)
  }, [])

  return [state, start] as const
}

/* Same footprint as a loaded card, so nothing shifts when the list lands. */
function CardSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      <Skeleton className="aspect-4/5 w-full rounded-lg motion-reduce:animate-none" />
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-4 w-3/4 motion-reduce:animate-none" />
        <Skeleton className="h-3 w-1/3 motion-reduce:animate-none" />
        <Skeleton className="h-4 w-1/4 motion-reduce:animate-none" />
      </div>
    </div>
  )
}

function ProductGrid({
  state,
  products,
  label,
  onAdd,
  onOpen,
}: {
  state: ListState
  products: Product[]
  label: string
  onAdd: (product: Product) => void
  onOpen?: (product: Product) => void
}) {
  if (state !== "ready") {
    return (
      <div
        role="status"
        aria-label={`Loading ${label}`}
        className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5"
      >
        {Array.from({ length: SHOWN }, (_, index) => (
          <CardSkeleton key={index} />
        ))}
      </div>
    )
  }

  return (
    <ul
      aria-label={label}
      className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5"
    >
      {products.slice(0, SHOWN).map((product, index) => (
        <motion.li
          key={product.id}
          // Cards replace their skeletons in place, fading up in order.
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: duration.base,
            ease: ease.out,
            delay: index * stagger,
          }}
        >
          <ProductCard
            product={product}
            sizes={SIZES}
            onAdd={onAdd}
            onOpen={onOpen}
          />
        </motion.li>
      ))}
    </ul>
  )
}

function TabsRelatedProducts({ onAdd }: { onAdd: (product: Product) => void }) {
  const [tab, setTab] = React.useState("recommended")
  const [viewed, setViewed] = React.useState<Product[]>(earlier)
  const [recommendedState, loadRecommended] = useListRequest()
  const [viewedState, loadViewed] = useListRequest()
  const [note, setNote] = React.useState("")
  const sectionRef = React.useRef<HTMLElement | null>(null)

  // Like Dawn's related products, nothing is fetched until the section is
  // about to scroll into view.
  React.useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) loadRecommended()
      },
      { rootMargin: "200px 0px" }
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [loadRecommended])

  // Following a card's link would open its page; here it records the visit.
  const open = (product: Product) => {
    setViewed((list) => [
      product,
      ...list.filter((item) => item.id !== product.id),
    ])
    setNote(`${product.title} opened. It is now first in Recently viewed.`)
  }

  const clearHistory = () => {
    setViewed([])
    setNote("Recently viewed cleared.")
  }

  return (
    <section
      ref={sectionRef}
      data-slot="related-products"
      aria-labelledby="related-tabs-title"
      className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12"
    >
      <h2 id="related-tabs-title" className="sr-only">
        More products
      </h2>
      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(String(value))
          if (value === "viewed") loadViewed()
        }}
        className="gap-6 md:gap-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b">
          <TabsList
            variant="line"
            indicator
            aria-label="More products"
            className="-mb-px gap-6 border-b-0"
          >
            <TabsTrigger
              value="recommended"
              className="h-11 px-0 font-serif text-xl font-normal md:text-2xl"
            >
              Recommended
            </TabsTrigger>
            <TabsTrigger
              value="viewed"
              className="h-11 px-0 font-serif text-xl font-normal md:text-2xl"
            >
              Recently viewed
              <span className="font-sans text-xs text-muted-foreground tabular-nums">
                {viewed.length}
              </span>
            </TabsTrigger>
          </TabsList>
          {tab === "viewed" && viewed.length > 0 && viewedState === "ready" ? (
            <button
              type="button"
              data-slot="related-products-clear"
              onClick={clearHistory}
              className="mb-2.5 inline-flex min-h-6 cursor-pointer items-center rounded-sm text-sm text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              Clear history
            </button>
          ) : null}
        </div>

        <TabsContent value="recommended" className="text-base">
          <p className="mb-5 text-sm text-muted-foreground">
            Often bought with the {current.title}.
          </p>
          <ProductGrid
            state={recommendedState}
            products={recommended}
            label="Recommended products"
            onAdd={onAdd}
            onOpen={open}
          />
        </TabsContent>

        <TabsContent value="viewed" className="text-base">
          {viewedState === "ready" && viewed.length === 0 ? (
            <div
              data-slot="related-products-empty"
              className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center"
            >
              <HistoryIcon
                aria-hidden
                className="size-6 text-muted-foreground"
              />
              <p className="font-medium">Nothing here yet</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Products you open are kept here for this visit, so you can find
                your way back to them.
              </p>
              <button
                type="button"
                onClick={() => setTab("recommended")}
                className="mt-2 inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                See recommendations
              </button>
            </div>
          ) : (
            <>
              <p className="mb-5 text-sm text-muted-foreground">
                Kept on this device for this visit only.
              </p>
              <ProductGrid
                state={viewedState}
                products={viewed}
                label="Recently viewed products"
                onAdd={onAdd}
                onOpen={open}
              />
            </>
          )}
        </TabsContent>
      </Tabs>
      <p role="status" className="sr-only">
        {note}
      </p>
    </section>
  )
}

export default function Preview() {
  const bag = useBag()

  return (
    <ProductPage
      store={store}
      bagCount={bag.count}
      announcement={bag.announcement}
      hint="Open a recommended product to add it to Recently viewed; clear the history to see the empty state."
    >
      <TabsRelatedProducts onAdd={bag.addToBag} />
    </ProductPage>
  )
}
