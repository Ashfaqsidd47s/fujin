"use client"

import * as React from "react"
import { Toast } from "@base-ui/react/toast"
import { PlusIcon, XIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import {
  createLine,
  defaultOptions,
  useDemoCart,
  type CartLine,
} from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { productById } from "../cart-drawer/cart-parts"
import { CartLink } from "./cart-link"

const store = stores.food
const grid = [
  "food-huila-pink-bourbon",
  "food-hearth-espresso",
  "food-uji-ceremonial-matcha",
  "food-dark-milk-bar",
  "food-raw-wildflower-honey",
  "food-buckwheat-granola",
  "food-ceramic-cone-dripper",
  "food-speckled-stoneware-mug",
].map((id) => productById(store, id))
const initialLines = [
  createLine(productById(store, "food-smoked-juniper-black-tea"), 1),
]

/*
 * Long enough to read the line and reach Undo (WCAG 2.2.1). Base UI holds
 * every timer while the stack is hovered or holds focus, and F6 moves focus
 * into the stack from anywhere on the page.
 */
const ADDED_TIMEOUT = 6000
const UNDONE_TIMEOUT = 5000

type ToastData = { product: Product }

function optionText(options: Record<string, string>) {
  return Object.values(options).join(" · ")
}

function CartToastList() {
  const { toasts } = Toast.useToastManager<ToastData>()

  return toasts.map((item) => {
    const image = item.data?.product.images[0]
    return (
      <Toast.Root
        key={item.id}
        toast={item}
        swipeDirection={["down", "right"]}
        data-slot="cart-toast"
        className="ease-out-quint data-[ending-style]:ease-in-quart pointer-events-auto relative w-full translate-x-(--toast-swipe-movement-x) translate-y-(--toast-swipe-movement-y) rounded-lg border bg-popover text-popover-foreground shadow-lg transition-[translate,opacity] duration-250 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[limited]:opacity-0 data-[starting-style]:translate-y-4 data-[starting-style]:opacity-0 motion-reduce:transition-opacity motion-reduce:data-[starting-style]:translate-y-0"
      >
        <div className="flex items-center gap-3 p-2.5 pr-2">
          <div className="w-11 shrink-0 overflow-hidden rounded-md bg-muted">
            {image ? (
              <StoreImage image={image} ratio={1} sizes="44px" alt="" />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <Toast.Title className="text-sm leading-5 font-medium" />
            <Toast.Description className="truncate text-xs leading-4 text-muted-foreground" />
          </div>
          <Toast.Action className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-md px-3 text-sm font-medium underline underline-offset-4 transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring" />
          <Toast.Close
            aria-label="Dismiss"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <XIcon aria-hidden className="size-4" />
          </Toast.Close>
        </div>
      </Toast.Root>
    )
  })
}

function ProductTile({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (product: Product) => void
}) {
  const image = product.images[0]
  const soldOut = product.inventory === 0

  return (
    <li data-slot="collection-product" className="flex flex-col gap-2.5">
      <div className="overflow-hidden rounded-lg bg-muted">
        {image ? (
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw"
          />
        ) : null}
      </div>
      <div className="min-w-0">
        <h3 className="truncate text-sm font-medium">{product.title}</h3>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-sm text-muted-foreground"
        />
      </div>
      {/* Always visible: quick add is never hover-only. */}
      <button
        type="button"
        disabled={soldOut}
        onClick={() => onAdd(product)}
        className="mt-auto inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md border text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:bg-transparent"
      >
        {soldOut ? null : <PlusIcon aria-hidden className="size-4" />}
        {soldOut ? "Sold out" : "Add to bag"}
        <span className="sr-only"> {product.title}</span>
      </button>
    </li>
  )
}

function CollectionWithToasts() {
  const cart = useDemoCart(initialLines)
  const toastManager = Toast.useToastManager<ToastData>()
  // Undo runs later, from the toast; it must see the cart as it is then.
  const linesRef = React.useRef<CartLine[]>(cart.lines)
  React.useEffect(() => {
    linesRef.current = cart.lines
  }, [cart.lines])

  const add = (product: Product) => {
    const options = defaultOptions(product)
    const line = cart.add(product, 1, options)
    const toastId = toastManager.add({
      title: "Added to your bag",
      description: [product.title, optionText(options)]
        .filter(Boolean)
        .join(" · "),
      timeout: ADDED_TIMEOUT,
      data: { product },
      actionProps: {
        children: (
          <>
            Undo<span className="sr-only"> adding {product.title}</span>
          </>
        ),
        onClick: () => {
          const current = linesRef.current.find((item) => item.id === line.id)
          if (current) cart.setQuantity(line.id, current.quantity - 1)
          // Confirm in place rather than stacking another message.
          toastManager.update(toastId, {
            title: "Removed from your bag",
            description: product.title,
            timeout: UNDONE_TIMEOUT,
            actionProps: undefined,
          })
        },
      },
    })
  }

  return (
    <div data-slot="demo-collection-page" className="min-h-svh">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
          <span className="font-serif text-xl md:text-2xl">{store.name}</span>
          <div
            aria-hidden
            className="hidden gap-7 text-sm text-muted-foreground md:flex"
          >
            {store.collections.slice(0, 4).map((collection) => (
              <span key={collection.handle}>{collection.title}</span>
            ))}
          </div>
          <CartLink count={cart.count} className="-mr-2" />
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl">The pantry</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Coffee, tea and the things that go with them.
            </p>
          </div>
          <PreviewHint className="mx-0">
            Add a few things. Hover or focus a message to hold it; its Undo
            takes that item back out.
          </PreviewHint>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {grid.map((product) => (
            <ProductTile key={product.id} product={product} onAdd={add} />
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function Preview() {
  return (
    <Toast.Provider limit={3}>
      <CollectionWithToasts />
      <Toast.Portal>
        <Toast.Viewport
          data-slot="cart-toast-viewport"
          className="pointer-events-none fixed inset-x-3 bottom-3 z-50 flex flex-col-reverse gap-2 outline-none sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[23rem]"
        >
          <CartToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}
