"use client"

import * as React from "react"
import { CheckIcon, HeartIcon, PlusIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  CardBadge,
  CollectionPage,
  isSoldOut,
  optionSummary,
  pickProducts,
  stayOnPage,
  useCardCart,
  useTransientFlag,
} from "./shared"

const store = stores.beauty

const products = pickProducts(store, [
  "beauty-bergamot-candle",
  "beauty-golden-hour-face-oil",
  "beauty-rich-night-cream",
  "beauty-evening-ritual-set",
  "beauty-amber-body-oil",
  "beauty-night-renewal-serum",
  "beauty-tinted-lip-balm",
  "beauty-kaolin-clay-mask",
])

const SIZES =
  "(min-width: 1280px) 296px, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 48vw"

function WishlistButton({
  product,
  saved,
  onToggle,
}: {
  product: Product
  saved: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      data-slot="product-card-wishlist"
      aria-pressed={saved}
      aria-label={`Save ${product.title} to wishlist`}
      onClick={onToggle}
      className="absolute top-2 right-2 z-10 inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-background text-foreground shadow-sm transition-colors duration-150 outline-none hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {/* The heart pops when it fills, so the save registers at a glance. */}
      <motion.span
        key={saved ? "saved" : "unsaved"}
        initial={saved ? { scale: 0.6 } : false}
        animate={{ scale: 1 }}
        transition={spring.snappy}
        className="inline-flex"
      >
        <HeartIcon
          aria-hidden
          className={cn(
            "size-[1.125rem] transition-colors duration-150",
            saved && "fill-destructive text-destructive"
          )}
        />
      </motion.span>
    </button>
  )
}

function AddButton({
  product,
  added,
  summary,
  onAdd,
  className,
}: {
  product: Product
  added: boolean
  summary: string
  onAdd: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      data-slot="product-card-add"
      onClick={onAdd}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        added
          ? "bg-primary text-primary-foreground"
          : "bg-primary text-primary-foreground hover:bg-primary/90",
        className
      )}
    >
      <span aria-hidden className="relative size-4 shrink-0">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={added ? "added" : "add"}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ duration: duration.fast, ease: ease.out }}
            className="absolute inset-0"
          >
            {added ? (
              <CheckIcon className="size-4" />
            ) : (
              <PlusIcon className="size-4" />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
      <span data-slot="product-card-add-label">
        {added ? "Added" : "Add to bag"}
      </span>
      <span className="sr-only">, {product.title}</span>
      {summary ? (
        <span className="text-xs font-normal opacity-70">{summary}</span>
      ) : null}
    </button>
  )
}

function EditorialCard({
  product,
  saved,
  onToggleSaved,
  onAdd,
}: {
  product: Product
  saved: boolean
  onToggleSaved: () => void
  onAdd: (product: Product, options: Record<string, string>) => void
}) {
  const [added, flashAdded] = useTransientFlag()
  const soldOut = isSoldOut(product)
  const options = defaultOptions(product)
  const summary = optionSummary(options)
  const add = () => {
    onAdd(product, options)
    flashAdded()
  }

  return (
    <article
      data-slot="product-card"
      className="group/card relative flex flex-col gap-3"
    >
      <div
        data-slot="product-card-media"
        className="relative overflow-hidden rounded-sm bg-muted"
      >
        {product.images[0] ? (
          <StoreImage
            image={product.images[0]}
            ratio={2 / 3}
            sizes={SIZES}
            className={cn(
              "ease-out-quint transition-transform duration-700 motion-reduce:transition-none",
              "pointer-fine:motion-safe:group-hover/card:scale-[1.03]",
              soldOut && "opacity-70"
            )}
          />
        ) : null}
        <CardBadge product={product} className="absolute top-3 left-3" />
        <WishlistButton
          product={product}
          saved={saved}
          onToggle={onToggleSaved}
        />

        {/*
         * Details for a mouse or keyboard: they rise over the photograph on
         * hover or focus. Touch gets the add button under the title instead,
         * so nothing depends on hovering.
         */}
        <div
          data-slot="product-card-details"
          className={cn(
            "absolute inset-x-2 bottom-2 hidden flex-col gap-2.5 rounded-sm bg-background p-3.5 text-foreground shadow-md pointer-fine:flex",
            "ease-out-quint opacity-0 transition-[opacity,translate] duration-250 motion-safe:translate-y-3",
            "group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 group-hover/card:translate-y-0 group-hover/card:opacity-100",
            added && "translate-y-0 opacity-100"
          )}
        >
          <p className="line-clamp-3 text-sm leading-relaxed">
            {product.blurb}
          </p>
          <Rating
            value={product.rating.average}
            count={product.rating.count}
            className="text-xs"
          />
          {soldOut ? (
            <p className="inline-flex h-9 items-center justify-center rounded-md bg-muted text-sm text-muted-foreground">
              Sold out
            </p>
          ) : (
            <AddButton
              product={product}
              added={added}
              summary={summary}
              onAdd={add}
              className="h-9 w-full"
            />
          )}
        </div>
      </div>

      <div
        data-slot="product-card-info"
        className="flex items-start justify-between gap-3"
      >
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3
            data-slot="product-card-title"
            className="font-serif text-base leading-snug md:text-lg"
          >
            <a
              href="#"
              onClick={stayOnPage}
              className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {product.title}
            </a>
          </h3>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="text-sm"
          />
        </div>
        {soldOut ? null : (
          <button
            type="button"
            data-slot="product-card-add-touch"
            onClick={add}
            aria-label={`${added ? "Added" : "Add to bag"}, ${product.title}${summary ? `, ${summary}` : ""}`}
            className={cn(
              "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-fine:hidden",
              added && "border-primary bg-primary text-primary-foreground"
            )}
          >
            {added ? (
              <CheckIcon aria-hidden className="size-4" />
            ) : (
              <PlusIcon aria-hidden className="size-4" />
            )}
          </button>
        )}
      </div>
    </article>
  )
}

function EditorialGrid() {
  const cart = useCardCart()
  const [saved, setSaved] = React.useState<string[]>([])
  const [wishlistNote, setWishlistNote] = React.useState("")

  const toggleSaved = (product: Product) => {
    const isSaved = saved.includes(product.id)
    setSaved((current) =>
      isSaved
        ? current.filter((id) => id !== product.id)
        : [...current, product.id]
    )
    setWishlistNote(
      isSaved
        ? `${product.title} removed from your wishlist.`
        : `${product.title} saved to your wishlist.`
    )
  }

  return (
    <CollectionPage
      store={store}
      title="The evening edit"
      count={products.length}
      bagCount={cart.count}
      announcement={cart.announcement}
      hint="Hover or tab to a photograph for details. The heart saves to your wishlist."
    >
      <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-14">
        {products.map((product) => (
          <li key={product.id}>
            <EditorialCard
              product={product}
              saved={saved.includes(product.id)}
              onToggleSaved={() => toggleSaved(product)}
              onAdd={(item, options) => cart.addToBag(item, 1, options)}
            />
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        {wishlistNote}
      </p>
    </CollectionPage>
  )
}

export default function Preview() {
  return <EditorialGrid />
}
