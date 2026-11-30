"use client"

import * as React from "react"
import { CheckIcon, PlusIcon } from "lucide-react"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/registry/fujin/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import {
  CartDrawerHeader,
  CartLineItem,
  CartLineList,
  CartStatus,
  drawerMotion,
  EmptyCart,
  preventNavigation,
  productById,
} from "./cart-parts"
import { CartIconButton, ProductPage } from "./product-page"
import { useCartDrawer } from "./use-cart-drawer"

const store = stores.home
const product = productById(store, "home-column-table-lamp")
const initialLines = [
  createLine(productById(store, "home-merino-throw"), 1, { Colour: "Olive" }),
  createLine(productById(store, "home-speckled-dinner-plate"), 4, {
    Glaze: "Oat",
    Size: "Single",
  }),
]
const pairings = [
  "home-paper-clay-vessels",
  "home-turned-oak-planter",
  "home-pebble-oak-mirror",
  "home-reclaimed-elm-coffee-table",
].map((id) => productById(store, id))

function PairingRow({
  item,
  inCart,
  onAdd,
  index,
  animate,
}: {
  item: Product
  inCart: boolean
  onAdd: (item: Product) => void
  index: number
  /** Stagger in once the panel has landed (desktop panel only). */
  animate: boolean
}) {
  const image = item.images[0]

  return (
    <motion.li
      data-slot="cart-pairing"
      initial={animate ? { opacity: 0, x: -12 } : false}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: duration.base,
        ease: ease.out,
        delay: 0.25 + index * stagger,
      }}
      className="flex items-center gap-3 py-3.5"
    >
      <div className="w-16 shrink-0 overflow-hidden rounded-md bg-muted">
        {image ? (
          <StoreImage image={image} ratio={4 / 5} sizes="64px" alt="" />
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-sm leading-5 font-medium">{item.title}</h4>
        <p className="text-xs text-muted-foreground">{item.type}</p>
        <Price
          price={item.price}
          compareAtPrice={item.compareAtPrice}
          className="mt-0.5 text-sm"
        />
      </div>
      <button
        type="button"
        className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-3 text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => onAdd(item)}
      >
        {inCart ? (
          <CheckIcon aria-hidden className="size-4" />
        ) : (
          <PlusIcon aria-hidden className="size-4" />
        )}
        {inCart ? "Add another" : "Add"}
        <span className="sr-only"> {item.title}</span>
      </button>
    </motion.li>
  )
}

function PairingList({
  inCart,
  onAdd,
  animate,
  className,
}: {
  inCart: (item: Product) => boolean
  onAdd: (item: Product) => void
  animate: boolean
  className?: string
}) {
  return (
    <ul className={cn("divide-y", className)}>
      {pairings.map((item, index) => (
        <PairingRow
          key={item.id}
          item={item}
          index={index}
          animate={animate}
          inCart={inCart(item)}
          onAdd={onAdd}
        />
      ))}
    </ul>
  )
}

function TwoPanelCartDrawer() {
  const cart = useCartDrawer(initialLines)
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const panelHeadingId = React.useId()
  const railHeadingId = React.useId()
  const empty = cart.lines.length === 0
  const inCart = (item: Product) =>
    cart.lines.some((line) => line.product.id === item.id)
  const addPairing = (item: Product) => cart.addFromDrawer(item)

  return (
    <Sheet open={cart.open} onOpenChange={cart.setOpen}>
      <ProductPage
        store={store}
        product={product}
        onAdd={cart.addAndOpen}
        hint="On a wide screen the bag opens with a second panel of pieces that suit it. Add one and watch it join the bag."
        cartControl={
          <SheetTrigger render={<CartIconButton count={cart.count} />} />
        }
      />

      <SheetContent
        data-slot="cart-drawer"
        showCloseButton={false}
        className={cn(drawerMotion, "w-full gap-0 sm:max-w-md lg:max-w-4xl")}
      >
        <SheetDescription className="sr-only">{cart.summary}</SheetDescription>
        <CartStatus message={cart.status} />
        <div className="flex min-h-0 flex-1 flex-row-reverse">
          {/*
           * The cart comes first in the DOM (focus and reading order), and
           * sits at the screen edge; the pairings panel opens beside it.
           */}
          <div className="flex min-w-0 flex-1 flex-col">
            <CartDrawerHeader count={cart.count} titleRef={titleRef} />
            {empty ? (
              <EmptyCart
                store={store}
                className="overflow-y-auto px-5 py-8"
                action={
                  <SheetClose
                    render={
                      <Button
                        variant="outline"
                        className="h-12 w-full text-base"
                      />
                    }
                  >
                    Continue shopping
                  </SheetClose>
                }
              />
            ) : (
              <>
                <div className="min-h-0 flex-1 overflow-y-auto px-5">
                  <CartLineList
                    lines={cart.lines}
                    renderLine={(line) => (
                      <CartLineItem
                        line={line}
                        highlight={line.id === cart.lastAddedId}
                        onQuantityChange={cart.changeQuantity}
                        onRemove={cart.remove}
                        onFocusLost={() => titleRef.current?.focus()}
                      />
                    )}
                  />
                  {/* Below the wide breakpoint the pairings follow the lines. */}
                  <section
                    aria-labelledby={railHeadingId}
                    className="border-t pt-5 pb-2 lg:hidden"
                  >
                    <h3 id={railHeadingId} className="text-sm font-medium">
                      Pairs well with your bag
                    </h3>
                    <PairingList
                      inCart={inCart}
                      onAdd={addPairing}
                      animate={false}
                    />
                  </section>
                </div>
                <div
                  data-slot="cart-drawer-footer"
                  className="flex shrink-0 flex-col gap-3 border-t px-5 pt-4 pb-5"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm">Subtotal</span>
                    <span className="text-lg font-medium tabular-nums">
                      {formatMoney(cart.subtotal)}
                    </span>
                  </div>
                  <p className="-mt-2 text-xs text-muted-foreground">
                    Furniture ships with white-glove delivery. Taxes are worked
                    out at checkout.
                  </p>
                  <a
                    href="#"
                    onClick={preventNavigation}
                    className={cn(buttonVariants(), "h-12 w-full text-base")}
                  >
                    Checkout
                  </a>
                </div>
              </>
            )}
          </div>

          <section
            data-slot="cart-drawer-pairings"
            aria-labelledby={panelHeadingId}
            className="hidden w-96 shrink-0 flex-col border-r bg-muted/50 lg:flex"
          >
            <div className="flex h-16 shrink-0 items-center border-b px-6">
              <h3 id={panelHeadingId} className="font-serif text-xl">
                Pairs well with your bag
              </h3>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-2">
              <PairingList inCart={inCart} onAdd={addPairing} animate />
            </div>
            <p className="shrink-0 border-t px-6 py-4 text-xs leading-5 text-muted-foreground">
              Chosen by our studio to sit with what is already in your bag.
              Everything here ships together.
            </p>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default function Preview() {
  return <TwoPanelCartDrawer />
}
