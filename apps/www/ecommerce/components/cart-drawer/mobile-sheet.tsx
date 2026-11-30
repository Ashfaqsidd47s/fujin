"use client"

import * as React from "react"
import { TruckIcon, XIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/registry/fujin/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import {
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

const store = stores.food
const product = productById(store, "food-huila-pink-bourbon")
const initialLines = [
  createLine(productById(store, "food-hearth-espresso"), 2, {
    Size: "250 g",
    Grind: "Espresso",
  }),
  createLine(productById(store, "food-dark-milk-bar"), 3, { Size: "70 g bar" }),
]

function MobileSheetCart() {
  const cart = useCartDrawer(initialLines)
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const empty = cart.lines.length === 0

  return (
    <Sheet open={cart.open} onOpenChange={cart.setOpen}>
      <ProductPage
        store={store}
        product={product}
        onAdd={cart.addAndOpen}
        hint="The bag rises as a full-height sheet. Its checkout bar stays under your thumb however long the list gets."
        cartControl={
          <SheetTrigger render={<CartIconButton count={cart.count} />} />
        }
      />

      <SheetContent
        data-slot="cart-drawer"
        side="bottom"
        showCloseButton={false}
        className={cn(
          drawerMotion,
          // Nearly full height: a sliver of page stays visible above, so it
          // still reads as a layer over the product, not a new page.
          "h-[calc(100dvh-0.75rem)] max-h-none gap-0 overflow-hidden rounded-t-2xl sm:mx-auto sm:max-w-lg sm:border-x"
        )}
      >
        <div className="relative flex shrink-0 flex-col items-center border-b px-5 pt-2.5 pb-3">
          {/* A visual cue that this is a sheet; closing is the X button. */}
          <span aria-hidden className="h-1 w-10 rounded-full bg-border" />
          <div className="mt-2.5 flex w-full items-center justify-between">
            <SheetTitle
              ref={titleRef}
              tabIndex={-1}
              className="font-serif text-xl font-normal outline-none"
            >
              Your bag{" "}
              <span className="text-muted-foreground tabular-nums">
                ({cart.count})
              </span>
            </SheetTitle>
            <SheetClose
              aria-label="Close bag"
              render={
                <Button variant="ghost" size="icon" className="-mr-2 size-11" />
              }
            >
              <XIcon aria-hidden className="size-5" />
            </SheetClose>
          </div>
        </div>
        <SheetDescription className="sr-only">{cart.summary}</SheetDescription>
        <CartStatus message={cart.status} />

        {empty ? (
          <EmptyCart
            store={store}
            className="overflow-y-auto px-5 pt-8 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            action={
              <SheetClose
                render={
                  <Button variant="outline" className="h-14 w-full text-base" />
                }
              >
                Continue shopping
              </SheetClose>
            }
          />
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
              <p className="flex items-center gap-2.5 border-b py-3.5 text-sm text-muted-foreground">
                <TruckIcon aria-hidden className="size-4 shrink-0" />
                Roasted on Monday, with you by Thursday.
              </p>
              <CartLineList
                lines={cart.lines}
                renderLine={(line) => (
                  <CartLineItem
                    line={line}
                    size="touch"
                    highlight={line.id === cart.lastAddedId}
                    onQuantityChange={cart.changeQuantity}
                    onRemove={cart.remove}
                    onFocusLost={() => titleRef.current?.focus()}
                  />
                )}
              />
            </div>

            {/* Pinned: the total and the next step never scroll away. */}
            <div
              data-slot="cart-drawer-footer"
              className="shrink-0 border-t bg-background px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <div className="flex items-baseline justify-between pb-3">
                <span className="text-sm text-muted-foreground">
                  Subtotal · {cart.count} {cart.count === 1 ? "item" : "items"}
                </span>
                <span className="text-lg font-medium tabular-nums">
                  {formatMoney(cart.subtotal)}
                </span>
              </div>
              <a
                href="#"
                onClick={preventNavigation}
                className={cn(buttonVariants(), "h-14 w-full text-base")}
              >
                Checkout
              </a>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export default function Preview() {
  return <MobileSheetCart />
}
