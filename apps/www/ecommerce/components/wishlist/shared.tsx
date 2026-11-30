"use client"

import * as React from "react"
import { HeartIcon, SearchIcon, ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Product, Store } from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

/*
 * Shared by the wishlist variants: product lookup, the heart, the rolling
 * counts in the header and a polite announcer. Nothing here knows how a
 * variant stores its list.
 */

/** Demo products by handle, in the order given. Throws if one is missing. */
export function productsByHandle(store: Store, handles: string[]) {
  return handles.map((handle) => {
    const product = store.products.find((item) => item.handle === handle)
    if (!product) throw new Error(`No product "${handle}" in ${store.name}`)
    return product
  })
}

/** A product's primary photograph. Every demo product has at least one. */
export function firstImage(product: Product) {
  const image = product.images[0]
  if (!image) throw new Error(`${product.title} has no photograph`)
  return image
}

export function isSoldOut(product: Product) {
  return product.inventory <= 0 || product.badges.includes("sold-out")
}

export function itemCount(count: number) {
  return `${count} ${count === 1 ? "item" : "items"}`
}

/* Links that would leave the preview stay where they are. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

/**
 * One polite live region per preview. Saying the same sentence twice in a
 * row would be ignored by screen readers, so a repeat gets a trailing
 * no-break space to make it a new message.
 */
export function useAnnouncer() {
  const [message, setMessage] = React.useState("")
  const announce = React.useCallback((next: string) => {
    setMessage((current) => (current === next ? `${next} ` : next))
  }, [])
  return [message, announce] as const
}

/*
 * The heart glyph. Filling it pops it from 60% on a snappy spring, so a save
 * registers at a glance; emptying it only changes colour, because taking
 * something away is not worth celebrating. MotionConfig drops the scale
 * under reduced motion and leaves the fill.
 */
export function Heart({
  filled,
  className,
}: {
  filled: boolean
  className?: string
}) {
  return (
    <motion.span
      key={filled ? "filled" : "empty"}
      aria-hidden
      initial={filled ? { scale: 0.6 } : false}
      animate={{ scale: 1 }}
      transition={spring.snappy}
      className="inline-flex"
    >
      <HeartIcon
        className={cn(
          "size-4.5 transition-colors duration-150",
          filled && "fill-current",
          className
        )}
      />
    </motion.span>
  )
}

/**
 * The round heart that sits on a product photograph. A toggle button: its
 * name stays "Save <product>" and `aria-pressed` carries the state.
 */
export function HeartToggle({
  product,
  saved,
  onToggle,
  className,
}: {
  product: Product
  saved: boolean
  onToggle: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      data-slot="wishlist-heart"
      aria-pressed={saved}
      aria-label={`Save ${product.title}`}
      onClick={onToggle}
      className={cn(
        "inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-background text-foreground shadow-sm transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
    >
      <Heart filled={saved} />
    </button>
  )
}

/*
 * A number that rolls when it changes: up for more, down for fewer, so the
 * direction says whether something was added or taken away.
 */
export function RollingCount({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const [shown, setShown] = React.useState(value)

  // Derive the direction while rendering instead of in an effect, so the
  // first frame of the new number already rolls the right way.
  if (shown !== value) {
    setDirection(value > shown ? 1 : -1)
    setShown(value)
  }

  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex h-[1.25em] min-w-[1ch] items-center justify-center overflow-hidden tabular-nums",
        className
      )}
    >
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <motion.span
          key={value}
          custom={direction}
          variants={{
            enter: (from: 1 | -1) => ({ y: `${from * 100}%`, opacity: 0 }),
            center: { y: 0, opacity: 1 },
            exit: (from: 1 | -1) => ({ y: `${from * -100}%`, opacity: 0 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: duration.base, ease: ease.out }}
          className="leading-tight"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/**
 * The header's wishlist mark: a heart and a count badge. The count is part of
 * the parent control's accessible name, so everything here is hidden.
 */
export function WishlistMark({
  count,
  current = false,
}: {
  count: number
  current?: boolean
}) {
  // The heart bumps each time the count grows, drawing the eye from the
  // card that was tapped up to where the list lives.
  const [last, setLast] = React.useState(count)
  const [bumps, setBumps] = React.useState(0)
  if (count !== last) {
    if (count > last) setBumps((value) => value + 1)
    setLast(count)
  }

  return (
    <span
      data-slot="wishlist-header-mark"
      aria-hidden
      className="relative inline-flex"
    >
      <motion.span
        key={bumps}
        initial={bumps > 0 ? { scale: 1.25 } : false}
        animate={{ scale: 1 }}
        transition={spring.snappy}
        className="inline-flex"
      >
        <HeartIcon className="size-5" />
      </motion.span>
      {/*
       * The current page is marked with a rule, not a filled heart: a filled
       * heart already means "saved", and would read wrongly on an empty list.
       */}
      {current ? (
        <span className="absolute inset-x-0 -bottom-1.5 h-0.5 rounded-full bg-foreground" />
      ) : null}
      <AnimatePresence initial={false}>
        {count > 0 ? (
          <motion.span
            key="badge"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
          >
            <RollingCount value={count} />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  )
}

/** The bag in the header: a count badge that rolls when something lands. */
export function BagMark({ count }: { count: number }) {
  return (
    <span
      data-slot="wishlist-bag"
      role="img"
      aria-label={`Bag, ${itemCount(count)}`}
      className="relative inline-flex text-foreground"
    >
      <ShoppingBagIcon aria-hidden className="size-5" />
      <AnimatePresence initial={false}>
        {count > 0 ? (
          <motion.span
            key="badge"
            aria-hidden
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
          >
            <RollingCount value={count} />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  )
}

export const headerControlClassName =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"

/*
 * Preview scaffolding: a store header with navigation, search, the wishlist
 * control (passed in, because it is a link on one variant and opens a drawer
 * on another) and the bag.
 */
export function StoreHeader({
  store,
  links,
  wishlist,
  bagCount,
  brandClassName = "font-serif text-2xl",
}: {
  store: Store
  links: string[]
  wishlist: React.ReactNode
  bagCount: number
  brandClassName?: string
}) {
  return (
    <header
      data-slot="wishlist-store-header"
      className="sticky top-0 z-30 border-b bg-background"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-3 md:h-16 md:px-8">
        <span className={cn("shrink-0", brandClassName)}>{store.name}</span>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-7 text-sm">
            {links.map((link) => (
              <li key={link}>
                <a
                  href="#"
                  onClick={stayOnPage}
                  className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <span
            aria-hidden
            className="hidden size-10 items-center justify-center text-muted-foreground sm:inline-flex"
          >
            <SearchIcon className="size-5" />
          </span>
          {wishlist}
          <span className="inline-flex size-10 items-center justify-center">
            <BagMark count={bagCount} />
          </span>
        </div>
      </div>
    </header>
  )
}
