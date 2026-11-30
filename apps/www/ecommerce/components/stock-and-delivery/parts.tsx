"use client"

import * as React from "react"
import { CheckIcon, ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Product, ProductOption, Store } from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

/** A demo product by handle. Throws early if the catalogue changes under us. */
export function findProduct(store: Store, handle: string): Product {
  const product = store.products.find((item) => item.handle === handle)
  if (!product) throw new Error(`No product "${handle}" in ${store.name}`)
  return product
}

/** The first available value of every option, as a product page loads. */
export function defaultSelection(product: Product) {
  const selection: Record<string, string> = {}
  for (const option of product.options) {
    const value =
      option.values.find((candidate) => candidate.available !== false) ??
      option.values[0]
    if (value) selection[option.name] = value.label
  }
  return selection
}

type CartState = { count: number; announcement: string }

/*
 * Preview scaffolding: a store header and a compact product column, sized
 * for a 560px frame. The photograph sits beside the column on wide screens
 * and shrinks to a thumbnail beside the title on phones, so the part being
 * demonstrated is in view without scrolling.
 */
export function ProductShell({
  store,
  product,
  imageIndex = 0,
  links,
  cart,
  brandClassName = "font-serif text-2xl",
  imageFocus,
  children,
}: {
  store: Store
  product: Product
  imageIndex?: number
  /**
   * An `object-position` class. When set, the photograph is fetched uncropped
   * and the browser crops it here, for subjects that sit off-centre.
   */
  imageFocus?: string
  links: string[]
  cart: CartState
  brandClassName?: string
  children: React.ReactNode
}) {
  const image = product.images[imageIndex] ?? product.images[0]

  return (
    <>
      <header className="flex h-14 items-center justify-between border-b bg-background px-4 md:h-16 md:px-8">
        <span aria-hidden className={brandClassName}>
          {store.name}
        </span>
        <span aria-hidden className="hidden gap-7 text-sm lg:flex">
          {links.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </span>
        <span className="relative text-muted-foreground">
          <ShoppingBagIcon aria-hidden className="size-5" />
          <span className="sr-only">Bag, {cart.count} items</span>
          <AnimatePresence initial={false}>
            {cart.count > 0 ? (
              <motion.span
                key={cart.count}
                aria-hidden
                initial={{ scale: 1.5 }}
                animate={{ scale: 1 }}
                transition={spring.snappy}
                className="absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground tabular-nums"
              >
                {cart.count}
              </motion.span>
            ) : null}
          </AnimatePresence>
        </span>
        <p role="status" className="sr-only">
          {cart.announcement}
        </p>
      </header>

      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-12 md:px-8 md:py-8">
        {image ? (
          <div className="hidden aspect-square overflow-hidden rounded-lg md:block">
            <StoreImage
              image={image}
              ratio={imageFocus ? undefined : 1}
              sizes="(min-width: 1024px) 460px, 45vw"
              className={imageFocus}
              priority
            />
          </div>
        ) : null}
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-4">
            {image ? (
              <div className="w-16 shrink-0 overflow-hidden rounded-md md:hidden">
                <StoreImage
                  image={image}
                  ratio={imageFocus ? undefined : 1}
                  sizes="64px"
                  maxWidth={200}
                  alt=""
                  className={cn("aspect-square", imageFocus)}
                />
              </div>
            ) : null}
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="text-xl leading-tight font-medium md:text-2xl">
                {product.title}
              </h1>
              <Price
                price={product.price}
                compareAtPrice={product.compareAtPrice}
                className="text-muted-foreground"
              />
            </div>
          </div>
          {children}
        </div>
      </div>
    </>
  )
}

/** The demo bag: a count and the sentence read out after each add. */
export function useDemoBag() {
  const [cart, setCart] = React.useState<CartState>({
    count: 0,
    announcement: "",
  })
  const add = React.useCallback((what: string, quantity = 1) => {
    setCart((current) => {
      const count = current.count + quantity
      return {
        count,
        announcement: `Added ${what}. Your bag has ${count} ${count === 1 ? "item" : "items"}.`,
      }
    })
  }, [])
  return { cart, add }
}

type AddStatus = "idle" | "adding" | "added"

/*
 * The primary action. A short wait stands in for the network, then a tick
 * for a moment. Presses while busy are ignored, so nothing is added twice.
 */
export function AddButton({
  label,
  addedLabel = "Added to bag",
  disabled,
  onAdd,
  className,
}: {
  label: string
  addedLabel?: string
  disabled?: boolean
  onAdd: () => void
  className?: string
}) {
  const [status, setStatus] = React.useState<AddStatus>("idle")
  const timers = React.useRef<number[]>([])

  React.useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((timer) => window.clearTimeout(timer))
  }, [])

  return (
    <Button
      data-slot="add-button"
      aria-busy={status === "adding" || undefined}
      disabled={disabled}
      className={cn("h-12 w-full overflow-hidden text-[15px]", className)}
      onClick={() => {
        if (status === "adding") return
        setStatus("adding")
        timers.current.push(
          window.setTimeout(() => {
            onAdd()
            setStatus("added")
            timers.current.push(
              window.setTimeout(() => setStatus("idle"), 1800)
            )
          }, 500)
        )
      }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={disabled ? "disabled" : status}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: duration.fast, ease: ease.out }}
          className="inline-flex items-center gap-2"
        >
          {status === "adding" && !disabled ? (
            "Adding…"
          ) : status === "added" && !disabled ? (
            <>
              <CheckIcon aria-hidden className="size-4" />
              {addedLabel}
            </>
          ) : (
            label
          )}
        </motion.span>
      </AnimatePresence>
    </Button>
  )
}

/*
 * Native radios, visually replaced: one tab stop per option, arrow keys to
 * move, and the chosen value printed beside the name. Swatches when every
 * value has a colour, pills otherwise.
 */
export function OptionPicker({
  option,
  value,
  onValueChange,
  name,
  unavailableLabel = "sold out",
}: {
  option: ProductOption
  value: string
  onValueChange: (value: string) => void
  name: string
  unavailableLabel?: string
}) {
  const swatches = option.values.every((candidate) => candidate.color)
  const selected = option.values.find((candidate) => candidate.label === value)

  return (
    <fieldset data-slot="option-picker" className="min-w-0">
      <legend className="mb-2 text-sm">
        <span className="font-medium">{option.name}:</span>{" "}
        <span className="text-muted-foreground">
          {value}
          {selected?.available === false ? ` (${unavailableLabel})` : null}
        </span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {option.values.map((candidate) => {
          const unavailable = candidate.available === false
          const checked = candidate.label === value
          return (
            <label
              key={candidate.label}
              title={candidate.label}
              className="relative cursor-pointer"
            >
              <input
                type="radio"
                name={name}
                value={candidate.label}
                checked={checked}
                onChange={() => onValueChange(candidate.label)}
                className="peer sr-only"
              />
              {swatches ? (
                <span
                  aria-hidden
                  className={cn(
                    "relative flex size-10 items-center justify-center rounded-full border ring-offset-2 ring-offset-background transition-shadow duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                    checked
                      ? "ring-2 ring-foreground"
                      : "hover:ring-1 hover:ring-muted-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "size-8 rounded-full ring-1 ring-foreground/10 ring-inset",
                      unavailable && "opacity-50"
                    )}
                    style={{ backgroundColor: candidate.color }}
                  />
                  {unavailable ? (
                    <span className="absolute h-px w-[130%] -rotate-45 bg-foreground/70" />
                  ) : null}
                </span>
              ) : (
                <span
                  aria-hidden
                  className={cn(
                    "relative flex h-10 min-w-12 items-center justify-center overflow-hidden rounded-md border px-3 text-sm whitespace-nowrap transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                    checked
                      ? "border-foreground bg-foreground text-background"
                      : "border-input hover:border-foreground",
                    unavailable && !checked && "text-muted-foreground"
                  )}
                >
                  {candidate.label}
                  {unavailable ? (
                    <span
                      className={cn(
                        "pointer-events-none absolute inset-0 m-auto h-px w-[140%] rotate-[-20deg]",
                        checked ? "bg-background/60" : "bg-muted-foreground/60"
                      )}
                    />
                  ) : null}
                </span>
              )}
              <span className="sr-only">
                {candidate.label}
                {unavailable ? `, ${unavailableLabel}` : null}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
