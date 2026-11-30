"use client"

import * as React from "react"
import {
  CheckIcon,
  PlusIcon,
  SearchIcon,
  ShoppingBagIcon,
  UserIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Person, Product, Store } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/*
 * Shared by the UGC variants: the page around the gallery, the author line,
 * the add button and a cart that confirms additions in place. No toaster is
 * mounted in the preview, so the header count and a polite status line do
 * that job.
 */

export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

/** The cart plus the sentence a screen reader hears after each addition. */
export function useGalleryCart() {
  const cart = useDemoCart()
  const [message, setMessage] = React.useState("")
  const { add, count } = cart

  const addProduct = React.useCallback(
    (product: Product, options?: Record<string, string>) => {
      add(product, 1, options)
      // Including the new count makes a repeat addition a new sentence, so
      // it is announced again.
      const items = count + 1
      setMessage(
        `${product.title} added. ${items} ${items === 1 ? "item" : "items"} in your bag.`
      )
    },
    [add, count]
  )

  return { count: cart.count, message, addProduct }
}

export function DemoPage({
  store,
  links,
  cartCount,
  status,
  hint,
  children,
}: {
  store: Store
  links: string[]
  cartCount: number
  /** Read out politely when it changes. */
  status: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <>
      <div
        aria-hidden
        className="flex h-14 shrink-0 items-center justify-between border-b bg-background px-4 md:px-8"
      >
        <span className="font-serif text-xl tracking-tight md:text-2xl">
          {store.name}
        </span>
        <div className="hidden gap-7 text-sm lg:flex">
          {links.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </div>
        <div className="flex items-center gap-4 text-muted-foreground">
          <SearchIcon className="size-5" />
          <UserIcon className="hidden size-5 sm:block" />
          <span className="relative">
            <ShoppingBagIcon className="size-5" />
            <span
              key={cartCount}
              className={cn(
                "absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-primary text-[0.625rem] font-medium text-primary-foreground tabular-nums",
                cartCount === 0 && "invisible",
                "motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-50"
              )}
            >
              {cartCount}
            </span>
          </span>
        </div>
      </div>
      <p role="status" className="sr-only">
        {status}
      </p>
      {hint ? <PreviewHint className="mt-6">{hint}</PreviewHint> : null}
      {children}
      <PageFiller rows={1} />
    </>
  )
}

export function AuthorLine({
  author,
  handle,
  posted,
  tone = "default",
  className,
}: {
  author: Person
  handle: string
  posted?: string
  /** `on-image` sets white text for use over a photograph. */
  tone?: "default" | "on-image"
  className?: string
}) {
  return (
    <div
      data-slot="ugc-author"
      className={cn("flex min-w-0 items-center gap-2", className)}
    >
      <span
        className={cn(
          "size-7 shrink-0 overflow-hidden rounded-full",
          tone === "on-image" ? "ring-1 ring-white/60" : "ring-1 ring-border"
        )}
      >
        <StoreImage image={author.avatar} ratio={1} sizes="28px" alt="" />
      </span>
      <span className="min-w-0 truncate text-sm font-medium">@{handle}</span>
      {posted ? (
        <span
          className={cn(
            "shrink-0 text-xs",
            tone === "on-image" ? "text-white/75" : "text-muted-foreground"
          )}
        >
          <span className="sr-only">posted </span>
          {posted}
          <span className="sr-only"> ago</span>
        </span>
      ) : null}
    </div>
  )
}

/*
 * An add button that confirms in place: the plus turns into a tick and the
 * label into "Added" for two seconds. It never disables itself, so focus
 * stays put and a second press adds another.
 */
export function AddButton({
  product,
  onAdd,
  label = "Add",
  variant = "outline",
  compact = false,
  className,
}: {
  product: Product
  onAdd: (product: Product) => void
  /** Visible label; the accessible name always names the product. */
  label?: string
  variant?: "outline" | "solid" | "on-image"
  /** Icon only (the accessible name still carries the product). */
  compact?: boolean
  className?: string
}) {
  const [added, setAdded] = React.useState(false)
  const [token, setToken] = React.useState(0)

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2000)
    return () => window.clearTimeout(timer)
  }, [added, token])

  return (
    <button
      type="button"
      data-slot="ugc-add"
      aria-label={`Add ${product.title} to bag`}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-medium transition-colors duration-150 outline-none focus-visible:ring-2",
        compact ? "size-8" : "h-8 px-3",
        variant === "outline" &&
          "border border-input bg-background hover:bg-accent focus-visible:ring-ring",
        variant === "solid" &&
          "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        variant === "on-image" &&
          "bg-white text-neutral-900 hover:bg-white/85 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black",
        className
      )}
      onClick={() => {
        onAdd(product)
        setAdded(true)
        setToken((current) => current + 1)
      }}
    >
      <span aria-hidden className="relative size-3.5">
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
              <CheckIcon className="size-3.5" />
            ) : (
              <PlusIcon className="size-3.5" />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
      {compact ? null : <span aria-hidden>{added ? "Added" : label}</span>}
    </button>
  )
}
