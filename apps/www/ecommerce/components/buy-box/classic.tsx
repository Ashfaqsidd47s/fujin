"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/fujin/ui/accordion"
import { Button } from "@/registry/fujin/ui/button"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/fujin/ui/number-field"

import { AddButton } from "./add-button"
import { CheckoutDialog, type CheckoutLine } from "./checkout-dialog"
import { findProduct, itemCount } from "./find-product"
import { Gallery } from "./gallery"
import { OptionGroup } from "./option-group"
import { StoreHeader } from "./store-header"
import { useAddStatus } from "./use-add-status"

const store = stores.fashion
const product = findProduct(store, "hale-belted-wrap-coat")

type ClassicBuyBoxProps = {
  product: Product
  onAdd: (quantity: number, options: Record<string, string>) => void
  onBuyNow: (quantity: number, options: Record<string, string>) => void
  onImageChange: (index: number) => void
}

function ClassicBuyBox({
  product,
  onAdd,
  onBuyNow,
  onImageChange,
}: ClassicBuyBoxProps) {
  const [options, setOptions] = React.useState(() => defaultOptions(product))
  const [quantity, setQuantity] = React.useState(1)
  const { status, run } = useAddStatus()

  // A variant is unavailable when any one of its chosen values is.
  const unavailable = product.options.some((option) =>
    option.values.some(
      (value) =>
        value.label === options[option.name] && value.available === false
    )
  )

  const choose = (name: string, label: string) => {
    setOptions((current) => ({ ...current, [name]: label }))
    const value = product.options
      .find((option) => option.name === name)
      ?.values.find((candidate) => candidate.label === label)
    if (value?.imageIndex !== undefined) onImageChange(value.imageIndex)
  }

  return (
    <div data-slot="buy-box" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
          {product.type}
        </p>
        <h1 className="font-serif text-3xl leading-tight md:text-4xl">
          {product.title}
        </h1>
        <a
          href="#reviews"
          className="w-fit rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          onClick={(event) => event.preventDefault()}
        >
          <Rating value={product.rating.average} count={product.rating.count} />
        </a>
      </div>

      <div className="flex flex-col gap-1">
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-xl"
        />
        <p className="text-xs text-muted-foreground">
          Taxes included. Delivery calculated at checkout.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {product.options.map((option) => (
          <OptionGroup
            key={option.name}
            name={`classic-${option.name}`}
            option={option}
            value={options[option.name] ?? ""}
            onValueChange={(label) => choose(option.name, label)}
          />
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex gap-3">
          <NumberField
            value={quantity}
            onValueChange={(value) => setQuantity(value ?? 1)}
            min={1}
            max={10}
            disabled={unavailable}
            className="w-32 shrink-0"
          >
            <NumberFieldGroup className="h-12">
              <NumberFieldDecrement className="w-10" />
              <NumberFieldInput aria-label="Quantity" />
              <NumberFieldIncrement className="w-10" />
            </NumberFieldGroup>
          </NumberField>
          <AddButton
            status={status}
            label={unavailable ? "Sold out" : "Add to bag"}
            addedLabel="Added to bag"
            disabled={unavailable}
            className="flex-1"
            onClick={() => {
              // Read the selection now: the shopper may change it while the
              // request is in flight.
              const chosen = { ...options }
              const count = quantity
              run(() => onAdd(count, chosen))
            }}
          />
        </div>
        <Button
          variant="outline"
          className="h-12 text-[15px]"
          disabled={unavailable}
          onClick={() => onBuyNow(quantity, { ...options })}
        >
          Buy it now
        </Button>
        <p className="min-h-5 text-sm text-muted-foreground">
          {unavailable
            ? `${options.Size ?? "This size"} is sold out. The other sizes ship within two working days.`
            : "Free delivery over $150. Free returns within 30 days."}
        </p>
      </div>

      <Accordion className="border-t">
        <AccordionItem value="details">
          <AccordionTrigger>Details and composition</AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            <p className="mb-3">{product.description}</p>
            <ul className="flex list-disc flex-col gap-1 pl-4">
              {product.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="delivery">
          <AccordionTrigger>Delivery and returns</AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            Carbon-neutral tracked delivery, free on orders over $150. Return
            anything unworn within 30 days for a full refund; the label is in
            the box.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="care">
          <AccordionTrigger>Care</AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            Dry clean only. Brush down after wear and let it rest on a shaped
            hanger between days.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [image, setImage] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")
  // Lines outlive the open state so the dialog keeps its content while it
  // fades out.
  const [checkoutLines, setCheckoutLines] = React.useState<CheckoutLine[]>([])
  const [checkoutOpen, setCheckoutOpen] = React.useState(false)
  const openCheckout = (lines: CheckoutLine[]) => {
    setCheckoutLines(lines)
    setCheckoutOpen(true)
  }

  return (
    <>
      <StoreHeader
        storeName={store.name}
        links={["New in", "Outerwear", "Knitwear", "Shirts", "Journal"]}
        cart={cart}
        announcement={announcement}
        onCheckout={() => openCheckout(cart.lines)}
      />
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-6 md:grid-cols-[1.1fr_1fr] md:gap-10 md:px-8 md:py-10 lg:gap-16">
        <Gallery
          images={product.images}
          index={image}
          onIndexChange={setImage}
          frameClassName="aspect-square md:aspect-[4/5]"
          rail
          sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw"
          className="md:sticky md:top-6 md:self-start"
        />
        <ClassicBuyBox
          product={product}
          onImageChange={setImage}
          onAdd={(quantity, options) => {
            cart.add(product, quantity, options)
            const total = cart.count + quantity
            setAnnouncement(
              `Added ${quantity} ${product.title}, size ${options.Size}. Your bag has ${itemCount(total)}.`
            )
          }}
          onBuyNow={(quantity, options) =>
            openCheckout([{ id: "buy-now", product, quantity, options }])
          }
        />
      </div>
      <CheckoutDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        lines={checkoutLines}
        orderPrefix="LO"
      />
    </>
  )
}
