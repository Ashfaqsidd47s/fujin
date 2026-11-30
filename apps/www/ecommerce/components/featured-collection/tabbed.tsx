"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/fujin/ui/tabs"

import { ProductTile, ShelfPage, stayOnPage, useShelfCart } from "./shared"

const store = stores.fashion

type TabId = "new" | "bestsellers" | "sale"

/* Each tab is a real slice of the catalogue, capped at one row of four. */
const tabs: { id: TabId; label: string; products: Product[] }[] = [
  {
    id: "new",
    label: "New in",
    products: store.products
      .filter((product) => product.badges.includes("new"))
      .slice(0, 4),
  },
  {
    id: "bestsellers",
    label: "Bestsellers",
    // Most-reviewed stands in for best-selling in the demo data.
    products: [...store.products]
      .filter((product) => product.inventory > 0)
      .sort((a, b) => b.rating.count - a.rating.count)
      .slice(0, 4),
  },
  {
    id: "sale",
    label: "Sale",
    products: store.products
      .filter(
        (product) =>
          product.compareAtPrice !== undefined &&
          product.compareAtPrice > product.price
      )
      .slice(0, 4),
  },
]

const SIZES = "(min-width: 1280px) 290px, (min-width: 768px) 23vw, 46vw"

const grid = {
  hidden: {},
  visible: { transition: { staggerChildren: stagger } },
}
const item = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.base, ease: ease.out },
  },
}

function TabbedFeaturedCollection({
  onAdd,
}: {
  onAdd: React.ComponentProps<typeof ProductTile>["onAdd"]
}) {
  const [tab, setTab] = React.useState<TabId>("new")

  return (
    <section
      data-slot="featured-collection"
      aria-labelledby="featured-tabbed-title"
      className="mx-auto max-w-7xl px-4 pt-8 pb-12 md:px-8 md:pt-10 md:pb-16"
    >
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as TabId)}
        className="gap-0"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2
            id="featured-tabbed-title"
            className="font-serif text-3xl tracking-tight md:text-4xl"
          >
            This season
          </h2>
          {/*
           * Base UI tabs: arrow keys move between them, and the indicator
           * slides to the active one (200ms) instead of jumping.
           */}
          <TabsList
            variant="line"
            indicator
            aria-label="Choose a shelf"
            className="gap-6"
          >
            {tabs.map((entry) => (
              <TabsTrigger
                key={entry.id}
                value={entry.id}
                className="h-10 cursor-pointer px-0 text-base"
              >
                {entry.label}
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {entry.products.length}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {tabs.map((entry) => (
          <TabsContent
            key={entry.id}
            value={entry.id}
            className="mt-6 text-base md:mt-8"
          >
            {/*
             * A fresh list mounts for each tab, so its tiles rise in with a
             * short stagger. Reduced motion drops the rise; they only fade.
             */}
            <motion.ul
              variants={grid}
              initial="hidden"
              animate="visible"
              // Four across from tablet up: every shelf is at most one row.
              className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5"
            >
              {entry.products.map((product) => (
                <motion.li key={product.id} variants={item}>
                  <ProductTile
                    product={product}
                    sizes={SIZES}
                    onAdd={onAdd}
                    // "New" on every tile of the New shelf says nothing.
                    showBadge={entry.id !== "new"}
                  />
                </motion.li>
              ))}
              {entry.products.length < 4 ? (
                <motion.li variants={item} className="col-span-2 flex">
                  {/*
                   * A short shelf ends honestly instead of being padded with
                   * full-price products.
                   */}
                  <div className="flex w-full flex-col items-start justify-center gap-4 rounded-lg border border-dashed p-6 md:p-8">
                    <p className="font-serif text-2xl leading-tight">
                      That is everything on sale right now.
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Markdowns are taken once, at the end of a season, and
                      never on new arrivals.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab("new")}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      See what is new
                      <ArrowRightIcon aria-hidden className="size-4" />
                    </button>
                  </div>
                </motion.li>
              ) : null}
            </motion.ul>
          </TabsContent>
        ))}
      </Tabs>

      <div className="mt-10 flex justify-center">
        <a
          href="#"
          onClick={stayOnPage}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity duration-150 outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Shop {tabs.find((entry) => entry.id === tab)?.label.toLowerCase()}
          <ArrowRightIcon aria-hidden className="size-4" />
        </a>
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
      hint="Switch tabs with a click or the arrow keys."
    >
      <TabbedFeaturedCollection onAdd={(product) => cart.addToBag(product)} />
    </ShelfPage>
  )
}
