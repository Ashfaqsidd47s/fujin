"use client"

import * as React from "react"
import { CheckIcon, ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type {
  Product,
  ProductOption,
  Store,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/*
 * Shared by the quick-view variants: the collection page the overlay opens
 * from, the option pickers, the photographs and the add button. Each variant
 * only decides what kind of overlay holds them and how they are arranged.
 */

export function pickProducts(store: Store, ids: string[]) {
  return ids.flatMap((id) => {
    const product = store.products.find((candidate) => candidate.id === id)
    return product ? [product] : []
  })
}

export function isSoldOut(product: Product) {
  return product.inventory <= 0 || product.badges.includes("sold-out")
}

export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

/** The options worth asking about: a single fixed value needs no picker. */
export function choosableOptions(product: Product) {
  return product.options.filter((option) => option.values.length > 1)
}

/*
 * True for `ms` after `trigger()`. Triggering again restarts the clock.
 */
export function useTransientFlag(ms = 2000) {
  const [active, setActive] = React.useState(false)
  const [token, setToken] = React.useState(0)

  React.useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(() => setActive(false), ms)
    return () => window.clearTimeout(timer)
  }, [active, token, ms])

  const trigger = React.useCallback(() => {
    setActive(true)
    setToken((current) => current + 1)
  }, [])

  return [active, trigger] as const
}

/*
 * The shopper's choice inside a quick view: one value per option, and the
 * photograph that goes with it. Picking a colour with its own photograph
 * moves the gallery there, as the product page would.
 */
export function useProductChoice(product: Product) {
  const [selected, setSelected] = React.useState(() => defaultOptions(product))
  const [imageIndex, setImageIndex] = React.useState(0)

  const choose = (option: ProductOption, label: string) => {
    setSelected((current) => ({ ...current, [option.name]: label }))
    const value = option.values.find((candidate) => candidate.label === label)
    if (value?.imageIndex !== undefined && product.images[value.imageIndex]) {
      setImageIndex(value.imageIndex)
    }
  }

  const available =
    !isSoldOut(product) &&
    product.options.every((option) => {
      const value = option.values.find(
        (candidate) => candidate.label === selected[option.name]
      )
      return value?.available !== false
    })

  const summary = choosableOptions(product)
    .map((option) => selected[option.name])
    .filter(Boolean)
    .join(" · ")

  return { selected, choose, imageIndex, setImageIndex, available, summary }
}

export type ProductChoice = ReturnType<typeof useProductChoice>

/* The page's cart; the overlay reports adds inside itself, where focus is. */
export function useQuickCart() {
  const cart = useDemoCart()
  const { add } = cart
  const addToBag = React.useCallback(
    (product: Product, quantity: number, options: Record<string, string>) => {
      add(product, quantity, options)
    },
    [add]
  )
  return { count: cart.count, addToBag }
}

/* -------------------------------------------------------------------------- */
/* Photographs                                                                */
/* -------------------------------------------------------------------------- */

/*
 * Every photograph stacked in one box, so moving between them is a
 * cross-fade between images that are already decoded.
 */
export function MediaStack({
  product,
  index,
  ratio,
  sizes,
  className,
}: {
  product: Product
  index: number
  ratio: number
  sizes: string
  className?: string
}) {
  return (
    <div
      data-slot="quick-view-media"
      className={cn("relative overflow-hidden bg-muted", className)}
      style={{ aspectRatio: ratio }}
    >
      {product.images.map((image, position) => (
        <StoreImage
          key={image.src}
          image={image}
          ratio={ratio}
          sizes={sizes}
          alt={position === index ? image.alt : ""}
          aria-hidden={position === index ? undefined : true}
          className={cn(
            "ease-out-quint absolute inset-0 transition-opacity duration-250 motion-reduce:transition-none",
            position === index ? "opacity-100" : "opacity-0"
          )}
        />
      ))}
    </div>
  )
}

export function Thumbnails({
  images,
  index,
  onSelect,
  className,
}: {
  images: StoreImageData[]
  index: number
  onSelect: (index: number) => void
  className?: string
}) {
  if (images.length < 2) return null
  return (
    <div
      data-slot="quick-view-thumbnails"
      className={cn("flex gap-2", className)}
    >
      {images.map((image, position) => (
        <button
          key={image.src}
          type="button"
          aria-label={`Show photograph ${position + 1} of ${images.length}`}
          aria-current={position === index ? "true" : undefined}
          onClick={() => onSelect(position)}
          className={cn(
            "relative size-14 shrink-0 cursor-pointer overflow-hidden rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "after:absolute after:inset-0 after:rounded-md after:border-2 after:transition-colors after:duration-150",
            position === index
              ? "after:border-foreground"
              : "opacity-70 after:border-transparent hover:opacity-100"
          )}
        >
          <StoreImage
            image={image}
            ratio={1}
            sizes="56px"
            maxWidth={320}
            alt=""
          />
        </button>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Options                                                                    */
/* -------------------------------------------------------------------------- */

/*
 * Native radios underneath, so arrow keys move through each group and a
 * screen reader hears "Size, M, 3 of 5". Sold-out values stay in the list,
 * struck through and disabled.
 */
export function OptionGroups({
  product,
  choice,
  size = "default",
}: {
  product: Product
  choice: ProductChoice
  /** `large` gives 44px targets for thumbs on a phone. */
  size?: "default" | "large"
}) {
  const baseId = React.useId()
  const options = choosableOptions(product)
  if (options.length === 0) return null

  return (
    <div data-slot="quick-view-options" className="flex flex-col gap-4">
      {options.map((option) => {
        const isColour = option.values.some((value) => value.color)
        const current = choice.selected[option.name]
        return (
          <fieldset key={option.name} className="flex flex-col gap-2">
            <legend className="mb-2 text-sm">
              <span className="text-muted-foreground">{option.name}: </span>
              <span className="font-medium">{current}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {option.values.map((value) => {
                const unavailable = value.available === false
                const id = `${baseId}-${option.name}-${value.label}`
                return (
                  <label
                    key={value.label}
                    htmlFor={id}
                    data-slot="quick-view-option"
                    data-unavailable={unavailable ? "" : undefined}
                    className={cn(
                      "relative",
                      unavailable ? "cursor-not-allowed" : "cursor-pointer"
                    )}
                  >
                    <input
                      id={id}
                      type="radio"
                      name={`${baseId}-${option.name}`}
                      value={value.label}
                      checked={current === value.label}
                      disabled={unavailable}
                      onChange={() => choice.choose(option, value.label)}
                      className="peer sr-only"
                    />
                    {isColour ? (
                      <span
                        className={cn(
                          "flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm transition-colors duration-150",
                          "peer-checked:border-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                          size === "large" ? "min-h-11" : "min-h-9",
                          unavailable && "text-muted-foreground line-through"
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "rounded-full border border-foreground/15",
                            size === "large" ? "size-8" : "size-6"
                          )}
                          style={{ backgroundColor: value.color }}
                        />
                        {value.label}
                      </span>
                    ) : (
                      <span
                        className={cn(
                          "flex items-center justify-center rounded-md border px-3 text-sm tabular-nums transition-colors duration-150",
                          "peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                          size === "large"
                            ? "min-h-11 min-w-14"
                            : "min-h-10 min-w-12",
                          unavailable
                            ? "border-dashed text-muted-foreground line-through"
                            : "hover:border-foreground"
                        )}
                      >
                        {value.label}
                      </span>
                    )}
                    {unavailable ? (
                      <span className="sr-only">, sold out</span>
                    ) : null}
                  </label>
                )
              })}
            </div>
          </fieldset>
        )
      })}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Adding                                                                     */
/* -------------------------------------------------------------------------- */

export function AddToBagButton({
  product,
  choice,
  quantity = 1,
  added,
  onAdd,
  className,
}: {
  product: Product
  choice: ProductChoice
  quantity?: number
  added: boolean
  onAdd: () => void
  className?: string
}) {
  const soldOut = !choice.available
  return (
    <button
      type="button"
      data-slot="quick-view-add"
      disabled={soldOut}
      onClick={onAdd}
      className={cn(
        "inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground",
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
              <ShoppingBagIcon className="size-4" />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
      {soldOut
        ? isSoldOut(product)
          ? "Sold out"
          : "This option is sold out"
        : added
          ? "Added to bag"
          : `Add to bag · ${formatMoney(product.price * quantity)}`}
    </button>
  )
}

/*
 * A line under the add button that confirms what went in. Its height is
 * reserved, so the overlay never jumps when it fills.
 */
export function AddedNote({
  message,
  className,
}: {
  message: string
  className?: string
}) {
  return (
    <p
      role="status"
      data-slot="quick-view-added-note"
      className={cn("min-h-5 text-sm text-muted-foreground", className)}
    >
      {message}
    </p>
  )
}

/*
 * Holds the add flag and the confirmation text for one quick view, so each
 * variant only wires a button to it.
 */
export function useQuickAdd({
  product,
  choice,
  quantity = 1,
  bagCount,
  onAdd,
}: {
  product: Product
  choice: ProductChoice
  quantity?: number
  bagCount: number
  onAdd: (
    product: Product,
    quantity: number,
    options: Record<string, string>
  ) => void
}) {
  const [added, flashAdded] = useTransientFlag(2400)
  const [message, setMessage] = React.useState("")

  const add = () => {
    if (!choice.available) return
    onAdd(product, quantity, choice.selected)
    flashAdded()
    const total = bagCount + quantity
    setMessage(
      `Added ${quantity > 1 ? `${quantity} × ` : ""}${product.title}${choice.summary ? `, ${choice.summary}` : ""}. ${total} ${total === 1 ? "item" : "items"} in your bag.`
    )
  }

  return { added, message, add }
}

/* -------------------------------------------------------------------------- */
/* The collection page                                                        */
/* -------------------------------------------------------------------------- */

function BagCount({ count }: { count: number }) {
  return (
    <span
      data-slot="demo-bag"
      role="img"
      aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
      className="flex items-center gap-2 text-sm"
    >
      <ShoppingBagIcon aria-hidden className="size-5" />
      <span
        aria-hidden
        className="relative inline-flex h-5 min-w-5 items-center justify-center overflow-hidden rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground tabular-nums"
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={count}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: duration.base, ease: ease.out }}
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  )
}

/*
 * Preview scaffolding: a store header with a live bag count and a plain
 * product grid. `action` renders each tile's quick-view trigger.
 */
export function QuickViewPage({
  store,
  title,
  products,
  bagCount,
  hint,
  action,
}: {
  store: Store
  title: string
  products: Product[]
  bagCount: number
  hint?: string
  action: (product: Product) => React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-8">
          <span className="font-serif text-xl">{store.name}</span>
          <BagCount count={bagCount} />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pt-8 pb-16 md:px-8 md:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h1 className="font-serif text-2xl md:text-3xl">{title}</h1>
          <p className="text-sm text-muted-foreground">
            {products.length} products
          </p>
        </div>
        {hint ? (
          <PreviewHint className="mx-0 mt-4 text-left">{hint}</PreviewHint>
        ) : null}
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:mt-8 md:grid-cols-4 md:gap-x-5 lg:gap-x-6">
          {products.map((product) => (
            <li key={product.id}>
              <article
                data-slot="product-tile"
                className="flex h-full flex-col gap-3"
              >
                <div className="relative overflow-hidden rounded-lg bg-muted">
                  {product.images[0] ? (
                    <StoreImage
                      image={product.images[0]}
                      ratio={4 / 5}
                      sizes="(min-width: 1280px) 296px, (min-width: 768px) 23vw, 48vw"
                      className={cn(isSoldOut(product) && "opacity-70")}
                    />
                  ) : null}
                  {isSoldOut(product) ? (
                    <span className="absolute top-2.5 left-2.5 inline-flex h-6 items-center rounded-full bg-muted px-2.5 text-[0.6875rem] font-medium text-muted-foreground">
                      Sold out
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-sm leading-snug font-medium">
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
                <div className="mt-auto">{action(product)}</div>
              </article>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}

/** The tile's trigger: always visible, never hover-only. */
export const triggerClassName =
  "inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md border text-sm font-medium transition-colors duration-150 outline-none hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[popup-open]:border-foreground disabled:cursor-not-allowed disabled:text-muted-foreground"
