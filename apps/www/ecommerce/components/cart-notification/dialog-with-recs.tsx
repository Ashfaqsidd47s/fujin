"use client"

import * as React from "react"
import { CheckIcon, CircleCheckIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import {
  createLine,
  defaultOptions,
  useDemoCart,
  type CartLine,
} from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/registry/fujin/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/registry/fujin/ui/dialog"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/fujin/ui/native-select"

import { productById } from "../cart-drawer/cart-parts"
import { ProductPage } from "../cart-drawer/product-page"
import { CartLink } from "./cart-link"

const store = stores.fashion
const product = productById(store, "lo-corso-knitted-polo")
const pairings = [
  productById(store, "lo-reed-straight-jean"),
  productById(store, "lo-fen-suede-sneaker"),
]
const initialLines = [createLine(productById(store, "lo-tessa-vermeil-set"), 1)]

/* Scales up from 96% and fades (250ms); closes in 150ms. */
const dialogMotion =
  "duration-250 ease-out-quint data-[ending-style]:duration-150 data-[ending-style]:ease-in-quart"

function preventNavigation(event: React.MouseEvent) {
  event.preventDefault()
}

/** The option a shopper must choose before adding: size, waist... */
function sizeOption(item: Product) {
  return item.options.find((option) => option.values.length > 1) ?? null
}

/*
 * A pairing needs its size before it can be added; guessing a size for
 * someone is worse than asking. Fixed options take their only value.
 */
function PairingCard({
  item,
  added,
  onAdd,
}: {
  item: Product
  added: boolean
  onAdd: (item: Product, options: Record<string, string>) => void
}) {
  const option = sizeOption(item)
  const [value, setValue] = React.useState("")
  const [missing, setMissing] = React.useState(false)
  const image = item.images[0]
  const selectId = React.useId()
  const errorId = React.useId()

  const add = () => {
    if (added) return
    if (option && !value) {
      setMissing(true)
      return
    }
    onAdd(item, {
      ...defaultOptions(item),
      ...(option ? { [option.name]: value } : {}),
    })
  }

  return (
    <li
      data-slot="cart-notification-pairing"
      className="flex gap-3 sm:flex-col"
    >
      <div className="aspect-square w-24 shrink-0 overflow-hidden rounded-md bg-muted sm:aspect-4/3 sm:w-full">
        {image ? (
          <StoreImage
            image={image}
            sizes="(min-width: 640px) 240px, 96px"
            maxWidth={720}
            alt=""
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <h4 className="text-sm leading-5 font-medium">{item.title}</h4>
          <Price
            price={item.price}
            compareAtPrice={item.compareAtPrice}
            className="shrink-0 text-sm"
          />
        </div>
        <div className="flex gap-2">
          {option ? (
            <>
              <label htmlFor={selectId} className="sr-only">
                {option.name} for {item.title}
              </label>
              <NativeSelect
                id={selectId}
                value={value}
                disabled={added}
                aria-invalid={missing || undefined}
                aria-describedby={missing ? errorId : undefined}
                onChange={(event) => {
                  setValue(event.currentTarget.value)
                  setMissing(false)
                }}
                className="min-w-0 flex-1 [&_select]:h-10"
              >
                <NativeSelectOption value="" disabled>
                  {option.name}
                </NativeSelectOption>
                {option.values.map((choice) => (
                  <NativeSelectOption
                    key={choice.label}
                    value={choice.label}
                    disabled={choice.available === false}
                  >
                    {choice.label}
                    {choice.available === false ? " (sold out)" : ""}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </>
          ) : null}
          {/* aria-disabled, not disabled: focus stays on the button. */}
          <button
            type="button"
            aria-disabled={added || undefined}
            onClick={add}
            className={cn(
              "inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              added
                ? "cursor-default bg-muted text-foreground"
                : "border hover:bg-accent"
            )}
          >
            {added ? <CheckIcon aria-hidden className="size-4" /> : null}
            {added ? "Added" : "Add"}
            <span className="sr-only"> {item.title}</span>
          </button>
        </div>
        <p
          id={errorId}
          aria-live="polite"
          className="min-h-4 text-xs text-destructive"
        >
          {missing && option
            ? `Choose a ${option.name.toLowerCase()} first.`
            : null}
        </p>
      </div>
    </li>
  )
}

function DialogWithRecs() {
  const cart = useDemoCart(initialLines)
  const [open, setOpen] = React.useState(false)
  const [added, setAdded] = React.useState<CartLine | null>(null)
  const [pairedIds, setPairedIds] = React.useState<string[]>([])
  const [status, setStatus] = React.useState("")
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const headingId = React.useId()
  const image = added?.product.images[0]

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setStatus("")
      }}
    >
      <ProductPage
        store={store}
        product={product}
        onAdd={(item, options) => {
          setAdded(cart.add(item, 1, options))
          setPairedIds([])
          setStatus("")
          setOpen(true)
        }}
        hint="Add to cart confirms in a dialog with two pieces that go with the polo. Pick a size and add one without leaving."
        cartControl={<CartLink count={cart.count} />}
      />

      <DialogContent
        data-slot="cart-notification"
        // Land on the confirmation itself, not on the first size select.
        initialFocus={titleRef}
        className={cn(
          dialogMotion,
          "max-w-[calc(100%-1.5rem)] gap-0 p-0 sm:max-w-xl"
        )}
      >
        <div className="flex flex-col gap-4 border-b px-5 pt-5 pb-5 sm:px-6">
          <DialogTitle
            ref={titleRef}
            tabIndex={-1}
            className="flex items-center gap-2 text-base font-medium outline-none"
          >
            <CircleCheckIcon aria-hidden className="size-5 text-success" />
            Added to your bag
          </DialogTitle>
          {added ? (
            <div className="flex items-center gap-4 pr-6">
              <div className="w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                {image ? (
                  <StoreImage image={image} ratio={4 / 5} sizes="64px" alt="" />
                ) : null}
              </div>
              <DialogDescription className="min-w-0 flex-1 text-sm text-foreground">
                <span className="block font-medium">{added.product.title}</span>
                <span className="block text-xs text-muted-foreground">
                  {Object.values(added.options).join(" · ")}
                </span>
              </DialogDescription>
              <Price
                price={added.product.price}
                compareAtPrice={added.product.compareAtPrice}
                className="shrink-0 justify-end text-right text-sm"
              />
            </div>
          ) : null}
        </div>

        <section aria-labelledby={headingId} className="px-5 pt-4 pb-1 sm:px-6">
          <h3 id={headingId} className="text-sm font-medium">
            Wears well with it
          </h3>
          <ul className="mt-3 flex flex-col gap-4 sm:grid sm:grid-cols-2">
            {pairings.map((item) => (
              <PairingCard
                key={item.id}
                item={item}
                added={pairedIds.includes(item.id)}
                onAdd={(pairing, options) => {
                  cart.add(pairing, 1, options)
                  setPairedIds((current) => [...current, pairing.id])
                  setStatus(
                    `${pairing.title} added. ${cart.count + 1} items in your bag.`
                  )
                }}
              />
            ))}
          </ul>
        </section>
        <p role="status" className="sr-only">
          {status}
        </p>

        <div className="flex flex-col gap-2 border-t px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <DialogClose className="order-last h-10 cursor-pointer rounded-md px-2 text-sm text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:order-first sm:mr-auto">
            Continue shopping
          </DialogClose>
          <div className="grid grid-cols-2 gap-2">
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
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function Preview() {
  return <DialogWithRecs />
}
