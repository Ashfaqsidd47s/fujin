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
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/*
 * Shared by the shop-the-look variants: the crop-safe photograph and its
 * pins, the option chips, the add button and the store bar with its bag.
 * Each variant decides how a pin leads to a product.
 */

/* -------------------------------------------------------------------------- */
/* Data                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * A product placed on a photograph. `x` and `y` are fractions of the whole,
 * uncropped photograph (0 is the left or top edge), measured on the item
 * itself, so the pin stays on it however the frame crops the image.
 */
export type Spot = {
  product: Product
  x: number
  y: number
}

/** Where a crop keeps its weight: 0 keeps the left/top edge, 1 the right/bottom. */
export type Focus = { x: number; y: number }

export function productById(store: Store, id: string) {
  const product = store.products.find((candidate) => candidate.id === id)
  if (!product) throw new Error(`No product "${id}" in ${store.name}`)
  return product
}

export function isSoldOut(product: Product) {
  return product.inventory <= 0 || product.badges.includes("sold-out")
}

/** The options worth asking about: a single fixed value needs no picker. */
export function choosableOptions(product: Product) {
  return product.options.filter((option) => option.values.length > 1)
}

/* Links that would open a product page; the preview stays where it is. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

/* -------------------------------------------------------------------------- */
/* The photograph                                                             */
/* -------------------------------------------------------------------------- */

/*
 * A photograph cropped with `object-fit: cover` behaviour whose pins stay on
 * their products whatever the frame's ratio. The frame sets its own ratio per
 * breakpoint (`aspect-[4/5] md:aspect-square`); inside it, a canvas with the
 * photograph's own ratio is sized to cover the frame and shifted towards the
 * focal point. Image and pins share that canvas, so a pin at 40% / 60% is
 * always on the same spot of the photograph.
 *
 * The canvas is sized in container units (`cqw`, `cqh`) so this is pure CSS:
 * pins sit in the right place before JavaScript runs and never jump on resize.
 * The layout around it still uses ordinary breakpoints.
 */
export function CropSafeMedia({
  image,
  focus = { x: 0.5, y: 0.5 },
  sizes,
  priority = false,
  alt,
  className,
  imageClassName,
  children,
}: {
  image: StoreImageData
  focus?: Focus
  /** How wide the *canvas* renders, which can exceed the frame. */
  sizes: string
  priority?: boolean
  alt?: string
  className?: string
  imageClassName?: string
  /** Pins, positioned with `pinPosition()`. */
  children?: React.ReactNode
}) {
  const ratio = image.width / image.height
  const width = `max(100cqw, ${(100 * ratio).toFixed(3)}cqh)`
  const height = `max(100cqh, ${(100 / ratio).toFixed(3)}cqw)`

  return (
    <div
      data-slot="shop-the-look-media"
      className={cn("@container-size relative overflow-hidden", className)}
      style={{ backgroundColor: image.color }}
    >
      <div
        data-slot="shop-the-look-canvas"
        className="absolute"
        style={{
          width,
          height,
          left: `calc((100cqw - ${width}) * ${focus.x})`,
          top: `calc((100cqh - ${height}) * ${focus.y})`,
        }}
      >
        <StoreImage
          image={image}
          sizes={sizes}
          priority={priority}
          alt={alt}
          className={cn("absolute inset-0", imageClassName)}
        />
        {children}
      </div>
    </div>
  )
}

export function pinPosition(spot: Pick<Spot, "x" | "y">) {
  return { left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }
}

/*
 * The pin's look. It is a 32px circle with a 44px invisible hit area, so a
 * thumb finds it on a phone, and it inverts while its product is open or
 * highlighted. `scale` is its own property, so it never fights `translate`.
 */
export const pinClassName = cn(
  "group/pin absolute z-10 flex size-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full",
  "bg-background text-xs font-semibold text-foreground tabular-nums shadow-md ring-1 ring-black/10",
  "ease-out-quint transition-[scale,background-color,color,opacity] duration-150 outline-none",
  "before:absolute before:-inset-1.5 before:rounded-full",
  "hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "data-[active]:scale-110 data-[active]:bg-foreground data-[active]:text-background",
  "data-[popup-open]:scale-110 data-[popup-open]:bg-foreground data-[popup-open]:text-background",
  "motion-reduce:transition-none"
)

/*
 * A soft ring that pulses outward three times when the photograph first comes
 * into view, to say "these are tappable", then stops for good. Nothing on the
 * page keeps moving. Under reduced motion there is no pulse.
 */
export function PinPulse({ order = 0 }: { order?: number }) {
  // Hidden by CSS rather than skipped in JS, so the server's markup and the
  // first client render match whatever the shopper's setting.
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-full bg-background motion-reduce:hidden"
      initial={{ opacity: 0, scale: 1 }}
      whileInView={{ opacity: [0.7, 0], scale: [1, 2] }}
      viewport={{ once: true, amount: "all" }}
      transition={{
        duration: 1.4,
        ease: ease.out,
        repeat: 2,
        repeatDelay: 0.3,
        delay: 0.4 + order * 0.12,
      }}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Choosing options                                                           */
/* -------------------------------------------------------------------------- */

/*
 * One value per option. Starts on the first available value, as a product
 * page would, so a single tap on "Add" always adds something real.
 */
export function useChoice(product: Product) {
  const [selected, setSelected] = React.useState(() => defaultOptions(product))

  const choose = (option: ProductOption, label: string) =>
    setSelected((current) => ({ ...current, [option.name]: label }))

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

  return { selected, choose, available, summary }
}

export type Choice = ReturnType<typeof useChoice>

/*
 * Compact option chips on native radios: arrow keys move through a group
 * and a screen reader hears "Fabric, Oatmeal Linen, 2 of 3". Sold-out
 * values stay in the list, struck through and disabled.
 */
export function OptionChips({
  product,
  choice,
  options = choosableOptions(product),
  className,
}: {
  product: Product
  choice: Choice
  options?: ProductOption[]
  className?: string
}) {
  const baseId = React.useId()
  if (options.length === 0) return null

  return (
    <div
      data-slot="shop-the-look-options"
      className={cn("flex flex-col gap-3", className)}
    >
      {options.map((option) => {
        const current = choice.selected[option.name]
        return (
          <fieldset key={option.name} className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-xs">
              <span className="text-muted-foreground">{option.name}: </span>
              <span className="font-medium">{current}</span>
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {option.values.map((value) => {
                const unavailable = value.available === false
                const id = `${baseId}-${option.name}-${value.label}`
                return (
                  <label
                    key={value.label}
                    htmlFor={id}
                    data-slot="shop-the-look-option"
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
                    <span
                      className={cn(
                        "flex min-h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs whitespace-nowrap tabular-nums transition-colors duration-150",
                        "peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background",
                        "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                        unavailable
                          ? "border-dashed text-muted-foreground line-through"
                          : "hover:border-foreground"
                      )}
                    >
                      {value.color ? (
                        <span
                          aria-hidden
                          className="size-3.5 rounded-full border border-foreground/15"
                          style={{ backgroundColor: value.color }}
                        />
                      ) : null}
                      {value.label}
                    </span>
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

/* True for `ms` after `trigger()`; triggering again restarts the clock. */
export function useTransientFlag(ms = 2400) {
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
 * The bag icon swaps to a tick for a moment after adding. The button never
 * disables itself while focused (focus would fall to the page); a sold-out
 * choice is marked `aria-disabled` and the click is ignored.
 */
export function AddButton({
  label,
  addedLabel = "Added to bag",
  unavailableLabel = "Sold out",
  available,
  added,
  onAdd,
  className,
}: {
  label: string
  addedLabel?: string
  unavailableLabel?: string
  available: boolean
  added: boolean
  onAdd: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      data-slot="shop-the-look-add"
      aria-disabled={!available || undefined}
      onClick={() => {
        if (available) onAdd()
      }}
      className={cn(
        "inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 outline-none hover:bg-primary/90",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "aria-disabled:cursor-not-allowed aria-disabled:bg-muted aria-disabled:text-muted-foreground",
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
      {!available ? unavailableLabel : added ? addedLabel : label}
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Page scaffolding                                                           */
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
 * Preview scaffolding: the store's header, so adding has a bag to land in.
 * `announcement` is read politely after each add; leave it out when the
 * variant confirms the add in a status line next to the button instead.
 */
export function StoreBar({
  store,
  links,
  count,
  announcement = "",
}: {
  store: Store
  links: string[]
  count: number
  announcement?: string
}) {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
        <span className="font-serif text-xl">{store.name}</span>
        <span
          aria-hidden
          className="hidden gap-7 text-sm text-muted-foreground lg:flex"
        >
          {links.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </span>
        <BagCount count={count} />
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </header>
  )
}

/** "Added Haven Three-Seat Sofa, Chalk Linen. 2 items in your bag." */
export function addedMessage(titles: string[], summary: string, total: number) {
  const what =
    titles.length === 1
      ? `${titles[0]}${summary ? `, ${summary}` : ""}`
      : `${titles.length} pieces`
  return `Added ${what}. ${total} ${total === 1 ? "item" : "items"} in your bag.`
}
