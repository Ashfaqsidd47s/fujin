"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/registry/fujin/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/fujin/ui/collapsible"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"
import { Textarea } from "@/registry/fujin/ui/textarea"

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

const store = stores.fashion
const product = productById(store, "lo-lumen-mohair-crewneck")
const initialLines = [
  createLine(productById(store, "lo-hale-wrap-coat"), 1, {
    Colour: "Camel",
    Size: "S",
  }),
  createLine(productById(store, "lo-fen-suede-sneaker"), 1, {
    Colour: "Stone",
    Size: "EU 40",
  }),
]

const NOTE_LIMIT = 250

/* Collapsed by default so the totals stay in view; the text survives closing. */
function OrderNote() {
  const [open, setOpen] = React.useState(false)
  const [note, setNote] = React.useState("")
  const fieldId = React.useId()

  return (
    <Collapsible
      data-slot="cart-note"
      open={open}
      onOpenChange={setOpen}
      className="border-t py-1"
    >
      <CollapsibleTrigger className="flex h-11 w-full cursor-pointer items-center justify-between rounded-md text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span>
          {note ? "Edit your order note" : "Add a note to your order"}
        </span>
        <ChevronDownIcon
          aria-hidden
          className="ease-out-quint size-4 text-muted-foreground transition-transform duration-250 in-data-[panel-open]:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="duration-250">
        <div className="flex flex-col gap-1.5 px-0.5 pt-1 pb-3">
          <label htmlFor={fieldId} className="sr-only">
            Order note
          </label>
          <Textarea
            id={fieldId}
            value={note}
            maxLength={NOTE_LIMIT}
            onChange={(event) => setNote(event.currentTarget.value)}
            placeholder="Gift message, delivery instructions…"
            className="max-h-32 min-h-20"
          />
          <p
            aria-live="polite"
            className="text-right text-xs text-muted-foreground tabular-nums"
          >
            {note.length > NOTE_LIMIT - 30
              ? `${NOTE_LIMIT - note.length} characters left`
              : null}
          </p>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function ClassicCartDrawer() {
  const cart = useCartDrawer(initialLines)
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const empty = cart.lines.length === 0

  return (
    <Sheet open={cart.open} onOpenChange={cart.setOpen}>
      <ProductPage
        store={store}
        product={product}
        onAdd={cart.addAndOpen}
        hint="Add to cart opens the bag with two pieces already in it. Change a quantity, remove a line, or add a note."
        cartControl={
          <SheetTrigger render={<CartIconButton count={cart.count} />} />
        }
      />

      <SheetContent
        data-slot="cart-drawer"
        showCloseButton={false}
        className={cn(drawerMotion, "w-full gap-0 sm:max-w-md")}
      >
        <CartDrawerHeader count={cart.count} titleRef={titleRef} />
        <SheetDescription className="sr-only">{cart.summary}</SheetDescription>
        <CartStatus message={cart.status} />

        {empty ? (
          <EmptyCart
            store={store}
            className="overflow-y-auto px-5 py-8"
            action={
              <SheetClose
                render={
                  <Button variant="outline" className="h-12 w-full text-base" />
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
              <OrderNote />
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
                Shipping and taxes are worked out at checkout.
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
      </SheetContent>
    </Sheet>
  )
}

export default function Preview() {
  return <ClassicCartDrawer />
}
