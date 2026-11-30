"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { CheckIcon, HeartIcon, LinkIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { formatMoney } from "@/ecommerce/lib/format"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

import {
  firstImage,
  headerControlClassName,
  HeartToggle,
  isSoldOut,
  itemCount,
  productsByHandle,
  stayOnPage,
  StoreHeader,
  useAnnouncer,
  WishlistMark,
} from "./shared"

const store = stores.beauty

const [faceOil, serum, bodyOil, mask, candle] = productsByHandle(store, [
  "golden-hour-face-oil",
  "night-renewal-serum",
  "amber-body-oil",
  "kaolin-clay-mask",
  "bergamot-candle",
]) as [Product, Product, Product, Product, Product]

/** Shown when the list is empty: one tap on a heart starts it again. */
const suggestions = productsByHandle(store, [
  "rich-night-cream",
  "neroli-toning-mist",
  "tinted-lip-balm",
  "evening-ritual-set",
])

type Saved = {
  product: Product
  options: Record<string, string>
  /** The price on the day it was saved, so a drop can be pointed out. */
  savedAt: number
}

const initialSaved: Saved[] = [
  { product: serum, options: { Size: "30 ml" }, savedAt: 88 },
  { product: faceOil, options: { Size: "50 ml" }, savedAt: 68 },
  {
    product: bodyOil,
    options: { Size: "100 ml", Scent: "Amber & Tonka" },
    savedAt: 58,
  },
  { product: mask, options: { Size: "60 ml" }, savedAt: 48 },
  { product: candle, options: { Scent: "Smoked Amber" }, savedAt: 46 },
]

function defaultsFor(product: Product) {
  const options: Record<string, string> = {}
  for (const option of product.options) {
    const value = option.values.find((item) => item.available !== false)
    if (value) options[option.name] = value.label
  }
  return options
}

const SIZES =
  "(min-width: 1280px) 296px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 48vw"

/** "Back in stock in January" -> "back in January", from the product's notes. */
function restockNote(product: Product) {
  const note = product.features.find((feature) => /back in/i.test(feature))
  return note ? note.replace(/^back in stock/i, "back") : null
}

function AddToBag({ product, onAdd }: { product: Product; onAdd: () => void }) {
  const [added, setAdded] = React.useState(false)

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2000)
    return () => window.clearTimeout(timer)
  }, [added])

  return (
    <Button
      variant={added ? "secondary" : "default"}
      aria-label={`${added ? "Added" : "Add to bag"}, ${product.title}`}
      className="h-10 w-full"
      onClick={() => {
        onAdd()
        setAdded(true)
      }}
    >
      <span aria-hidden className="relative size-4">
        <AnimatePresence initial={false} mode="popLayout">
          {added ? (
            <motion.span
              key="added"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: duration.fast, ease: ease.out }}
              className="absolute inset-0"
            >
              <CheckIcon className="size-4" />
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>
      {added ? "Added" : "Add to bag"}
      {/* Balances the icon slot so the label stays centred. */}
      <span aria-hidden className="size-4" />
    </Button>
  )
}

function SavedCard({
  item,
  onRemove,
  onAdd,
}: {
  item: Saved
  onRemove: () => void
  onAdd: () => void
}) {
  const { product, options, savedAt } = item
  const soldOut = isSoldOut(product)
  const summary = Object.values(options).join(" · ")
  const drop = savedAt - product.price
  const back = restockNote(product)

  return (
    <article data-slot="wishlist-page-card" className="flex h-full flex-col">
      <div className="relative overflow-hidden rounded-sm bg-muted">
        <StoreImage
          image={firstImage(product)}
          ratio={4 / 5}
          sizes={SIZES}
          className={cn(soldOut && "opacity-60")}
        />
        <button
          type="button"
          data-focus-key={`${product.id}-remove`}
          aria-label={`Remove ${product.title} from your wishlist`}
          onClick={onRemove}
          className="absolute top-2 right-2 inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-background text-foreground shadow-sm transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <XIcon aria-hidden className="size-4" />
        </button>
      </div>
      <div className="mt-3 flex flex-1 flex-col gap-1 text-sm">
        <h2 className="font-serif text-lg leading-snug">
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.title}
          </a>
        </h2>
        {summary ? <p className="text-muted-foreground">{summary}</p> : null}
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="font-medium"
        />
        {drop > 0 ? (
          <p className="text-xs text-muted-foreground">
            {formatMoney(drop)} less than when you saved it
          </p>
        ) : null}
        <div className="mt-auto pt-3">
          {soldOut ? (
            <p className="flex h-10 items-center justify-center rounded-md bg-muted px-3 text-center text-xs text-muted-foreground">
              Sold out{back ? `, ${back}` : ""}
            </p>
          ) : (
            <AddToBag product={product} onAdd={onAdd} />
          )}
        </div>
      </div>
    </article>
  )
}

function EmptyState({ onSave }: { onSave: (product: Product) => void }) {
  return (
    <div data-slot="wishlist-empty" className="flex flex-col gap-10 py-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-muted">
          <HeartIcon aria-hidden className="size-6" />
        </span>
        <h2
          tabIndex={-1}
          data-slot="wishlist-empty-heading"
          className="rounded-sm font-serif text-3xl outline-none"
        >
          Nothing saved yet
        </h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Tap the heart on anything you would like to come back to. It stays
          here, in the size you chose, and we point out any price change.
        </p>
      </div>
      <section
        aria-labelledby="wishlist-suggestions"
        className="flex flex-col gap-4"
      >
        <h3 id="wishlist-suggestions" className="text-sm font-medium">
          A place to start
        </h3>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-x-6">
          {suggestions.map((product) => (
            <li key={product.id} className="flex flex-col gap-2">
              <div className="relative overflow-hidden rounded-sm bg-muted">
                <StoreImage
                  image={firstImage(product)}
                  ratio={1}
                  sizes="(min-width: 768px) 22vw, 45vw"
                />
                <HeartToggle
                  product={product}
                  saved={false}
                  onToggle={() => onSave(product)}
                  className="absolute top-2 right-2"
                />
              </div>
              <p className="text-sm">{product.title}</p>
              <Price
                price={product.price}
                className="text-sm text-muted-foreground"
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

type Undo = { label: string; items: Saved[] }

function WishlistPage() {
  const reducedMotion = useReducedMotion()
  const [saved, setSaved] = React.useState(initialSaved)
  const [bag, setBag] = React.useState(0)
  const [undo, setUndo] = React.useState<Undo | null>(null)
  const [copied, setCopied] = React.useState(false)
  const [message, announce] = useAnnouncer()
  const pageRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  /*
   * Render the change at once, then move focus before the pressed button
   * vanishes from under it: to the next card's remove button, or to the
   * empty state's heading when nothing is left.
   */
  const commit = (update: () => void, focusSelector: string) => {
    flushSync(update)
    pageRef.current?.querySelector<HTMLElement>(focusSelector)?.focus()
  }

  const remove = (index: number) => {
    const item = saved[index]
    if (!item) return
    const next = saved[index + 1] ?? saved[index - 1]
    commit(
      () => {
        setSaved(saved.filter((_, at) => at !== index))
        setUndo({ label: `Removed ${item.product.title}.`, items: saved })
        announce(
          `Removed ${item.product.title}. ${itemCount(saved.length - 1)} saved.`
        )
      },
      next
        ? `[data-focus-key="${next.product.id}-remove"]`
        : '[data-slot="wishlist-empty-heading"]'
    )
  }

  const clear = () => {
    commit(() => {
      setSaved([])
      setUndo({ label: `Cleared ${itemCount(saved.length)}.`, items: saved })
      announce(`Cleared your wishlist.`)
    }, '[data-slot="wishlist-empty-heading"]')
  }

  const restore = () => {
    if (!undo) return
    commit(() => {
      setSaved(undo.items)
      setUndo(null)
      announce(`Restored. ${itemCount(undo.items.length)} saved.`)
    }, "h1")
  }

  const save = (product: Product) => {
    setSaved((current) => [
      ...current,
      { product, options: defaultsFor(product), savedAt: product.price },
    ])
    setUndo(null)
    announce(`Saved ${product.title}. ${itemCount(saved.length + 1)} saved.`)
  }

  return (
    <div className="min-h-svh bg-background">
      <StoreHeader
        store={store}
        links={["Face", "Body", "Bath & hand", "Home fragrance", "Sets"]}
        bagCount={bag}
        wishlist={
          <a
            href="#"
            onClick={stayOnPage}
            aria-current="page"
            aria-label={`Wishlist, ${itemCount(saved.length)}`}
            className={headerControlClassName}
          >
            <WishlistMark count={saved.length} current />
          </a>
        }
      />
      <div
        ref={pageRef}
        data-slot="wishlist-page"
        className="mx-auto max-w-7xl px-4 pt-8 pb-16 md:px-8 md:pt-10"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="flex flex-col gap-1">
            <h1
              tabIndex={-1}
              className="rounded-sm font-serif text-3xl outline-none md:text-4xl"
            >
              Wishlist
            </h1>
            <p className="text-sm text-muted-foreground">
              {saved.length === 0
                ? "Saved on this device."
                : `${itemCount(saved.length)}, saved on this device.`}{" "}
              <a
                href="#"
                onClick={stayOnPage}
                className="rounded-sm text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Sign in
              </a>{" "}
              to keep it on every device.
            </p>
          </div>
          {saved.length > 0 ? (
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="h-10"
                onClick={() => {
                  // The clipboard can be blocked; the button still confirms,
                  // because the address bar holds the same link.
                  void navigator.clipboard
                    ?.writeText(window.location.href)
                    .catch(() => undefined)
                  setCopied(true)
                  announce("Link to your wishlist copied.")
                }}
              >
                {copied ? <CheckIcon aria-hidden /> : <LinkIcon aria-hidden />}
                {copied ? "Link copied" : "Share list"}
              </Button>
              <Button variant="ghost" className="h-10" onClick={clear}>
                Clear list
              </Button>
            </div>
          ) : null}
        </div>

        {/*
         * One reserved line for "Removed … Undo", so it never pushes the
         * grid down when it appears.
         */}
        <div
          data-slot="wishlist-undo"
          className="mt-4 flex min-h-10 items-center gap-3 text-sm"
        >
          {undo ? (
            <>
              <span>{undo.label}</span>
              <Button
                variant="link"
                size="sm"
                className="h-8 px-1 text-foreground underline"
                onClick={restore}
              >
                Undo
              </Button>
            </>
          ) : saved.length > 0 ? (
            <PreviewHint className="mx-0 text-left">
              Remove a few products, or clear the list, to see Undo and the
              empty state.
            </PreviewHint>
          ) : null}
        </div>

        {saved.length === 0 ? (
          <EmptyState onSave={save} />
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
            <AnimatePresence initial={false} mode="popLayout">
              {saved.map((item, index) => (
                <motion.li
                  key={item.product.id}
                  layout={reducedMotion ? false : "position"}
                  initial={
                    reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0, transition: { duration: duration.fast } }
                      : {
                          opacity: 0,
                          scale: 0.96,
                          transition: {
                            duration: duration.fast,
                            ease: ease.in,
                          },
                        }
                  }
                  transition={{
                    layout: spring.soft,
                    default: { duration: duration.base, ease: ease.out },
                  }}
                >
                  <SavedCard
                    item={item}
                    onRemove={() => remove(index)}
                    onAdd={() => {
                      setBag((count) => count + 1)
                      announce(
                        `Added ${item.product.title} to your bag. ${itemCount(bag + 1)} in your bag.`
                      )
                    }}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  )
}

export default function Preview() {
  return <WishlistPage />
}
