"use client"

import * as React from "react"
import { SearchIcon, ShoppingBagIcon, Trash2Icon, UserIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { formatMoney } from "@/ecommerce/lib/format"
import { spring } from "@/ecommerce/lib/motion"
import type { DemoCart } from "@/ecommerce/lib/use-demo-cart"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"

const iconButtonClassName =
  "relative inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-5"

/*
 * The count badge re-mounts on every change so it can pop. It starts at its
 * resting scale when the cart is first rendered, so nothing moves on load.
 */
function CartCount({ count }: { count: number }) {
  return (
    <AnimatePresence initial={false}>
      {count > 0 ? (
        <motion.span
          key={count}
          aria-hidden
          data-slot="store-header-cart-count"
          initial={{ scale: 1.5 }}
          animate={{ scale: 1 }}
          transition={spring.snappy}
          className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground tabular-nums"
        >
          {count}
        </motion.span>
      ) : null}
    </AnimatePresence>
  )
}

function MiniCart({
  cart,
  onCheckout,
}: {
  cart: DemoCart
  onCheckout?: () => void
}) {
  if (cart.lines.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Your bag is empty.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="-mx-1 flex max-h-64 flex-col gap-3 overflow-y-auto px-1">
        {cart.lines.map((line) => {
          const details = Object.values(line.options).join(" · ")
          const image = line.product.images[0]
          return (
            <li key={line.id} className="flex gap-3">
              {image ? (
                <div className="w-14 shrink-0 overflow-hidden rounded-md">
                  <StoreImage
                    image={image}
                    ratio={4 / 5}
                    sizes="56px"
                    maxWidth={160}
                    alt=""
                  />
                </div>
              ) : null}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
                <p className="truncate font-medium">{line.product.title}</p>
                <p className="truncate text-muted-foreground">
                  {details ? `${details} · ` : null}Qty {line.quantity}
                </p>
                <p className="tabular-nums">
                  {formatMoney(line.product.price * line.quantity)}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Remove ${line.product.title}`}
                className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => cart.remove(line.id)}
              >
                <Trash2Icon aria-hidden className="size-4" />
              </button>
            </li>
          )
        })}
      </ul>
      <div className="flex items-baseline justify-between border-t pt-3 text-sm">
        <span>Subtotal</span>
        <span className="font-medium tabular-nums">
          {formatMoney(cart.subtotal)}
        </span>
      </div>
      {onCheckout ? (
        <Button className="h-11 w-full" onClick={onCheckout}>
          Check out
        </Button>
      ) : null}
    </div>
  )
}

type StoreHeaderProps = {
  storeName: string
  links: string[]
  cart: DemoCart
  /** Read out politely after an add, e.g. "Added. 2 items in your bag." */
  announcement?: string
  onCheckout?: () => void
  /** Classes for the wordmark, e.g. a sans-serif for a tech brand. */
  brandClassName?: string
  className?: string
}

/*
 * Preview scaffolding with one real part: the bag. Its count pops when an
 * item lands, and its popover lists what is in it, so the buy box can be
 * seen doing its job end to end.
 */
export function StoreHeader({
  storeName,
  links,
  cart,
  announcement,
  onCheckout,
  brandClassName = "font-serif text-2xl",
  className,
}: StoreHeaderProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <header
      data-slot="store-header"
      className={cn(
        "flex h-16 items-center justify-between gap-4 border-b bg-background px-4 md:px-8",
        className
      )}
    >
      <a
        href="#"
        className={cn(
          "rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
          brandClassName
        )}
        onClick={(event) => event.preventDefault()}
      >
        {storeName}
      </a>
      <nav aria-label="Main" className="hidden gap-7 text-sm lg:flex">
        {links.map((link) => (
          <a
            key={link}
            href="#"
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            onClick={(event) => event.preventDefault()}
          >
            {link}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-1">
        <span aria-hidden className={cn(iconButtonClassName, "hidden md:flex")}>
          <SearchIcon />
        </span>
        <span aria-hidden className={cn(iconButtonClassName, "hidden md:flex")}>
          <UserIcon />
        </span>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            className={iconButtonClassName}
            aria-label={`Bag, ${cart.count} ${cart.count === 1 ? "item" : "items"}`}
          >
            <ShoppingBagIcon aria-hidden />
            <CartCount count={cart.count} />
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80">
            <PopoverTitle className="mb-3 text-sm font-medium">
              Your bag{cart.count > 0 ? ` (${cart.count})` : null}
            </PopoverTitle>
            <MiniCart
              cart={cart}
              onCheckout={
                onCheckout
                  ? () => {
                      setOpen(false)
                      onCheckout()
                    }
                  : undefined
              }
            />
          </PopoverContent>
        </Popover>
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </header>
  )
}
