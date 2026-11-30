"use client"

import type * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

export const store = stores.food

/*
 * The store's age-restricted line. It is not in the shared catalogue because
 * only the age gate needs it: a coffee liqueur made from the house espresso
 * blend, and a quarterly spirits club. Neither photograph shows a bottle;
 * each is used for the pour it describes, with its own accurate alt text.
 */
export type CellarItem = {
  id: string
  title: string
  maker: string
  detail: string
  price: number
  /** Printed after the price, for subscriptions. */
  per?: string
  blurb: string
  image: StoreImageData
}

export const cellar: CellarItem[] = [
  {
    id: "hearth-coffee-liqueur",
    title: "Hearth Coffee Liqueur",
    maker: "Ochre & Oat × Pell & Rook",
    detail: "50 cl · 24% ABV",
    price: 42,
    blurb:
      "Our Hearth Espresso Blend, steeped cold for two days and finished with a cane spirit. Dark chocolate and molasses; pour it over ice or into an espresso martini.",
    image: store.lifestyle[0]!,
  },
  {
    id: "cellar-tasting-club",
    title: "Cellar Tasting Club",
    maker: "Ochre & Oat",
    detail: "Three 5 cl spirits each quarter",
    price: 64,
    per: "a quarter",
    blurb:
      "Three small bottles chosen to drink beside coffee, with notes from the distillers. Skip or cancel any quarter.",
    image: store.lifestyle[4]!,
  },
]

/* Links that would leave the preview stay on the page. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

/** The look of every preview-only button: dashed, like `PreviewHint`. */
export const previewButtonClassName =
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-foreground/40 bg-background px-3 text-xs font-medium text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

/* Preview scaffolding, not part of the component. */
export function PreviewControl({
  note,
  children,
}: {
  note: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div
      data-slot="preview-control"
      className="mx-auto flex w-fit max-w-[calc(100%-2rem)] flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-2xl border border-dashed bg-background px-3 py-2 text-center text-xs text-muted-foreground"
    >
      <span className="font-medium tracking-[0.14em] uppercase">Preview</span>
      <span className="text-pretty">{note}</span>
      {children}
    </div>
  )
}

const links = ["Coffee", "Tea & Matcha", "Brew Gear", "Pantry", "The Cellar"]

/*
 * Preview scaffolding: the store header. With `bagCount` the bag is real
 * and announces its count; otherwise the header is decoration only.
 */
export function StoreHeader({ bagCount }: { bagCount?: number }) {
  return (
    <header className="flex h-14 items-center justify-between border-b px-4 md:px-8">
      <span aria-hidden className="font-serif text-xl tracking-tight">
        {store.name}
      </span>
      <span aria-hidden className="hidden gap-7 text-sm lg:flex">
        {links.map((link) => (
          <span key={link}>{link}</span>
        ))}
      </span>
      <span className="flex items-center gap-4 text-muted-foreground">
        <SearchIcon aria-hidden className="size-5" />
        <UserIcon aria-hidden className="hidden size-5 sm:block" />
        {bagCount === undefined ? (
          <ShoppingBagIcon aria-hidden className="size-5" />
        ) : (
          <span
            data-slot="demo-bag"
            role="img"
            aria-label={`Bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
            className="relative text-foreground"
          >
            <ShoppingBagIcon aria-hidden className="size-5" />
            <span
              aria-hidden
              className={cn(
                "absolute -top-1.5 -right-2 flex size-4 items-center justify-center overflow-hidden rounded-full bg-primary text-[10px] font-medium text-primary-foreground tabular-nums transition-opacity",
                bagCount === 0 && "opacity-0"
              )}
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={bagCount}
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "-100%" }}
                  transition={{ duration: duration.base, ease: ease.out }}
                >
                  {bagCount}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
        )}
      </span>
    </header>
  )
}
