"use client"

import * as React from "react"
import { CheckIcon, PlusIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { AddButton } from "./add-button"
import {
  findProduct,
  itemCount,
  nextTierFor,
  quoteBundle,
  sumPrices,
  tierFor,
  type BundleQuote,
  type BundleTier,
} from "./bundle-pricing"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.tech
const products = [
  "k65-mechanical-keyboard",
  "arm-desk-lamp",
  "cell-10k-power-bank",
  "e1-wireless-earbuds",
  "orb-speaker",
  "h1-wireless-headphones",
  "w1-field-watch",
  "m1-ergonomic-mouse",
].map((handle) => findProduct(store.products, handle))
const tiers: BundleTier[] = [
  { count: 3, percent: 10 },
  { count: 4, percent: 15 },
  { count: 5, percent: 20 },
]
const SLOTS = 5
const MIN = tiers[0]!.count

function bundleMessage(count: number, quote: BundleQuote) {
  const reached = tierFor(tiers, count)
  const next = nextTierFor(tiers, count)
  if (!reached) {
    const more = MIN - count
    return count === 0
      ? `Choose ${MIN} or more to save ${tiers[0]!.percent}%. Five saves ${tiers[2]!.percent}%.`
      : `Add ${more} more to unlock ${tiers[0]!.percent}%.`
  }
  const saving = `${reached.percent}% unlocked: you save ${formatMoney(quote.discount)}.`
  return next
    ? `${saving} Add ${next.count - count} more to unlock ${next.percent}%.`
    : `${saving} That is the most this bundle offers.`
}

function ProductCard({
  product,
  inBundle,
  full,
  onToggle,
}: {
  product: Product
  inBundle: boolean
  full: boolean
  onToggle: () => void
}) {
  const image = product.images[0]
  const soldOut = product.inventory === 0
  const blocked = soldOut || (full && !inBundle)

  return (
    <li
      data-slot="bundle-card"
      data-in-bundle={inBundle || undefined}
      className="flex flex-col gap-2.5"
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-lg bg-muted ring-offset-2 ring-offset-background transition-shadow duration-150",
          inBundle && "ring-2 ring-foreground"
        )}
      >
        {image ? (
          <StoreImage
            image={image}
            ratio={1}
            sizes="(min-width: 1024px) 180px, 45vw"
            maxWidth={500}
            alt=""
            className={cn(soldOut && "opacity-50")}
          />
        ) : null}
        {inBundle ? (
          <span className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-foreground text-background">
            <CheckIcon aria-hidden className="size-3.5" />
          </span>
        ) : null}
      </div>
      <div className="flex min-h-11 flex-col gap-0.5 text-sm">
        <p className="leading-snug">{product.title}</p>
        <Price price={product.price} className="text-muted-foreground" />
      </div>
      <button
        type="button"
        data-slot="bundle-card-toggle"
        aria-pressed={soldOut ? undefined : inBundle}
        aria-disabled={blocked || undefined}
        aria-label={
          soldOut
            ? `${product.title}, sold out`
            : inBundle
              ? `${product.title}, in bundle. Press to remove.`
              : `Add ${product.title} to bundle`
        }
        onClick={() => {
          if (!soldOut) onToggle()
        }}
        className={cn(
          "inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md border text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          inBundle
            ? "border-foreground bg-foreground text-background"
            : "border-input hover:border-foreground",
          blocked &&
            "cursor-not-allowed text-muted-foreground hover:border-input"
        )}
      >
        {soldOut ? (
          "Sold out"
        ) : inBundle ? (
          <>
            <CheckIcon aria-hidden className="size-4" /> In bundle
          </>
        ) : (
          <>
            <PlusIcon aria-hidden className="size-4" /> Add to bundle
          </>
        )}
      </button>
    </li>
  )
}

function Slot({
  index,
  product,
  onRemove,
}: {
  index: number
  product: Product | undefined
  onRemove: (product: Product) => void
}) {
  const tier = tiers.find((item) => item.count === index + 1)
  const image = product?.images[0]

  return (
    <li className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
      <div className="relative aspect-square w-full max-w-12 rounded-md border border-dashed bg-muted/40 lg:max-w-none">
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground"
        >
          {index + 1}
        </span>
        <AnimatePresence initial={false}>
          {product && image ? (
            <motion.div
              key={product.id}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{
                scale: 0.6,
                opacity: 0,
                transition: { duration: duration.fast, ease: ease.in },
              }}
              transition={spring.snappy}
              className="absolute inset-0 overflow-hidden rounded-md border border-solid bg-muted"
            >
              <StoreImage
                image={image}
                ratio={1}
                sizes="64px"
                maxWidth={200}
                alt=""
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
        {product ? (
          <button
            type="button"
            aria-label={`Remove ${product.title} from bundle`}
            onClick={() => onRemove(product)}
            className="absolute -top-2 -right-2 flex size-6 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground shadow-xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <XIcon aria-hidden className="size-3.5" />
          </button>
        ) : null}
      </div>
      <span
        aria-hidden
        className={cn(
          "h-4 text-[11px] tabular-nums",
          product ? "font-medium text-foreground" : "text-muted-foreground"
        )}
      >
        {tier ? `${tier.percent}% off` : ""}
      </span>
    </li>
  )
}

function Tray({
  chosen,
  quote,
  notice,
  onRemove,
  onAdd,
}: {
  chosen: Product[]
  quote: BundleQuote
  notice: string
  onRemove: (product: Product) => void
  onAdd: () => void
}) {
  const { status, run } = useAddStatus()
  const count = chosen.length
  const ready = count >= MIN
  const message = notice || bundleMessage(count, quote)

  return (
    <aside
      data-slot="bundle-tray"
      aria-label="Your bundle"
      className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-3 border-t bg-background px-4 pt-3 pb-4 shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.18)] lg:sticky lg:top-6 lg:bottom-auto lg:self-start lg:rounded-lg lg:border lg:p-5 lg:shadow-none"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium">Your desk bundle</h2>
        <p className="text-xs text-muted-foreground tabular-nums">
          {count} of {SLOTS}
        </p>
      </div>
      <ol className="flex gap-2.5 pt-2" aria-label="Bundle slots">
        {Array.from({ length: SLOTS }, (_, index) => (
          <Slot
            key={index}
            index={index}
            product={chosen[index]}
            onRemove={onRemove}
          />
        ))}
      </ol>
      <p
        data-slot="bundle-message"
        aria-live="polite"
        className="min-h-10 text-sm text-pretty tabular-nums"
      >
        {message}
      </p>
      <dl className="hidden flex-col gap-1.5 border-t pt-3 text-sm tabular-nums lg:flex">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">
            {itemCount(count)} at full price
          </dt>
          <dd>{formatMoney(quote.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">
            Bundle saving{quote.percent ? ` (${quote.percent}%)` : ""}
          </dt>
          <dd className={cn(quote.discount > 0 && "text-destructive")}>
            {quote.discount > 0 ? `−${formatMoney(quote.discount)}` : "$0"}
          </dd>
        </div>
      </dl>
      <div className="flex items-center gap-3 lg:flex-col lg:items-stretch">
        <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between">
          <span className="text-xs text-muted-foreground lg:text-sm">
            Total
          </span>
          <span
            data-slot="bundle-total"
            className="text-lg font-medium tabular-nums lg:text-xl"
          >
            {formatMoney(quote.total)}
          </span>
        </div>
        <AddButton
          status={status}
          className="flex-1"
          addedLabel="Bundle added"
          aria-disabled={!ready || undefined}
          label={
            ready
              ? `Add bundle · ${formatMoney(quote.total)}`
              : `Choose ${MIN - count} more`
          }
          onClick={() => {
            if (!ready) return
            run(onAdd)
          }}
        />
      </div>
    </aside>
  )
}

function SlotsBuilder({
  onAdd,
}: {
  onAdd: (chosen: Product[], quote: BundleQuote) => void
}) {
  const [chosenIds, setChosenIds] = React.useState<string[]>([])
  const [notice, setNotice] = React.useState("")
  const chosen = chosenIds.flatMap((id) => {
    const product = products.find((item) => item.id === id)
    return product ? [product] : []
  })
  const full = chosen.length >= SLOTS
  const tier = tierFor(tiers, chosen.length)
  const quote = quoteBundle(
    sumPrices(chosen.map((product) => ({ product, quantity: 1 }))),
    tier?.percent ?? 0
  )

  const remove = (product: Product) => {
    setNotice("")
    setChosenIds((current) => current.filter((id) => id !== product.id))
  }

  const toggle = (product: Product) => {
    if (chosenIds.includes(product.id)) return remove(product)
    if (full) {
      setNotice(
        `Your bundle is full. Remove a piece to swap in the ${product.title}.`
      )
      return
    }
    setNotice("")
    setChosenIds((current) => [...current, product.id])
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-6 pb-64 md:px-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10 lg:pt-10 lg:pb-10">
      <section
        data-slot="bundle-builder"
        aria-labelledby="bundle-heading"
        className="flex flex-col gap-5"
      >
        <div className="flex flex-col gap-2">
          <h1
            id="bundle-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            Build your desk bundle
          </h1>
          <p className="max-w-prose text-sm text-pretty text-muted-foreground">
            Pick three to five pieces. Three take 10% off the lot, four take 15%
            and five take 20%, applied to the bundle in your bag.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              inBundle={chosenIds.includes(product.id)}
              full={full}
              onToggle={() => toggle(product)}
            />
          ))}
        </ul>
      </section>
      <Tray
        chosen={chosen}
        quote={quote}
        notice={notice}
        onRemove={remove}
        onAdd={() => {
          onAdd(chosen, quote)
          setChosenIds([])
          setNotice(
            `Bundle of ${chosen.length} added for ${formatMoney(quote.total)}. Start another, or head to your bag.`
          )
        }}
      />
    </div>
  )
}

export default function Preview() {
  const [count, setCount] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")

  return (
    <>
      <ShopHeader
        storeName={store.name}
        brandClassName="text-xl font-semibold tracking-tight"
        links={["Headphones", "Speakers", "Keyboards", "Bundles"]}
        count={count}
        announcement={announcement}
      />
      <PreviewHint className="mt-4 lg:hidden">
        Add pieces from the grid; the bundle tray stays at the bottom.
      </PreviewHint>
      <SlotsBuilder
        onAdd={(chosen, quote) => {
          const total = count + chosen.length
          setCount(total)
          setAnnouncement(
            `Added a bundle of ${chosen.length}: ${chosen.map((item) => item.title).join(", ")}, for ${formatMoney(quote.total)}, saving ${formatMoney(quote.discount)}. Your bag has ${itemCount(total)}.`
          )
        }}
      />
    </>
  )
}
