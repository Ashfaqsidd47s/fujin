"use client"

import * as React from "react"
import { CircleCheckIcon, XIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import {
  createLine,
  useDemoCart,
  type CartLine,
} from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/registry/fujin/ui/button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
} from "@/registry/fujin/ui/popover"

import { productById } from "../cart-drawer/cart-parts"
import { ProductPage } from "../cart-drawer/product-page"
import { CartLink } from "./cart-link"

const store = stores.tech
const product = productById(store, "tech-h1-headphones")
const initialLines = [
  createLine(productById(store, "tech-e1-earbuds"), 1, { Colour: "Chalk" }),
  createLine(productById(store, "tech-felt-desk-mat"), 1, {
    Size: "100 × 40 cm",
    Colour: "Charcoal",
  }),
]

/* Drops 8px out of the header and fades; leaves faster than it came. */
const popoverMotion =
  "transition-[translate,opacity] duration-250 ease-out-quint data-[ending-style]:-translate-y-1 data-[ending-style]:scale-100 data-[ending-style]:duration-150 data-[ending-style]:ease-in-quart data-[starting-style]:-translate-y-2 data-[starting-style]:scale-100 motion-reduce:transition-opacity"

function preventNavigation(event: React.MouseEvent) {
  event.preventDefault()
}

function AddedItem({
  added,
  quantity,
}: {
  added: { product: Product; options: Record<string, string> }
  quantity: number
}) {
  const image = added.product.images[0]
  const options = Object.values(added.options).join(" · ")

  return (
    <div data-slot="cart-notification-item" className="flex gap-3.5 px-4 py-4">
      <div className="w-16 shrink-0 overflow-hidden rounded-md bg-muted">
        {image ? (
          <StoreImage image={image} ratio={1} sizes="64px" alt="" />
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-5 font-medium">{added.product.title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {options}
          {quantity > 1 ? ` · ${quantity} in your bag` : null}
        </p>
        <Price
          price={added.product.price}
          compareAtPrice={added.product.compareAtPrice}
          className="mt-1 text-sm"
        />
      </div>
    </div>
  )
}

function HeaderPopoverNotification() {
  const cart = useDemoCart(initialLines)
  const cartRef = React.useRef<HTMLAnchorElement>(null)
  const [open, setOpen] = React.useState(false)
  const [added, setAdded] = React.useState<CartLine | null>(null)
  const quantity =
    cart.lines.find((line) => line.id === added?.id)?.quantity ?? 1

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <ProductPage
        store={store}
        product={product}
        onAdd={(item, options) => {
          setAdded(cart.add(item, 1, options))
          setOpen(true)
        }}
        hint="Add to cart opens a small panel under the bag icon instead of a drawer. Click away or press Escape to keep browsing."
        cartControl={<CartLink ref={cartRef} count={cart.count} />}
      />

      <PopoverContent
        data-slot="cart-notification"
        anchor={cartRef}
        side="bottom"
        align="end"
        sideOffset={6}
        className={cn(
          popoverMotion,
          "w-[min(23rem,calc(100vw-1.5rem))] rounded-lg p-0 shadow-lg"
        )}
      >
        <div className="flex items-center justify-between border-b py-2 pr-2 pl-4">
          <PopoverTitle className="flex items-center gap-2 text-sm font-medium">
            <CircleCheckIcon aria-hidden className="size-4 text-success" />
            Added to your bag
          </PopoverTitle>
          <PopoverClose
            aria-label="Close"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <XIcon aria-hidden className="size-4" />
          </PopoverClose>
        </div>
        {added ? <AddedItem added={added} quantity={quantity} /> : null}
        <div className="grid grid-cols-2 gap-2 px-4">
          <a
            href="#"
            onClick={preventNavigation}
            className={cn(buttonVariants({ variant: "outline" }), "h-11")}
          >
            View bag ({cart.count})
          </a>
          <a
            href="#"
            onClick={preventNavigation}
            className={cn(buttonVariants(), "h-11")}
          >
            Checkout
          </a>
        </div>
        <PopoverClose className="mx-auto my-2 flex h-9 cursor-pointer items-center rounded-md px-3 text-sm text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
          Continue shopping
        </PopoverClose>
      </PopoverContent>
    </Popover>
  )
}

export default function Preview() {
  return <HeaderPopoverNotification />
}
