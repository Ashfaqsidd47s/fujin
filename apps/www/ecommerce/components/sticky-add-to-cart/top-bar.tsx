"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/fujin/ui/select"

import { AddButton } from "../buy-box/add-button"
import { OptionGroup } from "../buy-box/option-group"
import { useAddStatus, type AddStatus } from "../buy-box/use-add-status"
import {
  BuyBoxHeading,
  findProduct,
  isAvailable,
  PageFooter,
  PageHeader,
  ProductHero,
  ProductStory,
  useStickyBar,
  variantTitle,
} from "./page"

const store = stores.fashion
const product = findProduct(store, "lumen-mohair-crewneck")
const HEADER_HEIGHT = 56

type Variant = {
  value: string
  label: string
  options: Record<string, string>
  available: boolean
}

/** Every combination of the product's options, as one flat list. */
function variantsOf(product: Product): Variant[] {
  let combos: Record<string, string>[] = [{}]
  for (const option of product.options) {
    combos = combos.flatMap((combo) =>
      option.values.map((value) => ({ ...combo, [option.name]: value.label }))
    )
  }
  return combos.map((options) => ({
    value: product.options.map((option) => options[option.name]).join("|"),
    label: variantTitle(product, options),
    options,
    available: isAvailable(product, options),
  }))
}

const variants = variantsOf(product)
const items = variants.map(({ value, label }) => ({ value, label }))

type BarProps = {
  product: Product
  options: Record<string, string>
  onOptionsChange: (options: Record<string, string>) => void
  status: AddStatus
  onAdd: () => void
}

/*
 * An extended bar under the header: thumbnail, title, price and a single
 * select that lists every variant, so a size can be changed without
 * scrolling back up. Sold-out combinations stay listed, marked and disabled.
 */
function StickyTopBar({
  product,
  options,
  onOptionsChange,
  status,
  onAdd,
}: BarProps) {
  const image = product.images[0]
  const current = variants.find(
    (variant) => variant.label === variantTitle(product, options)
  )
  const available = current?.available ?? true

  return (
    <motion.div
      data-slot="sticky-add-to-cart"
      role="region"
      aria-label="Quick add"
      initial={{ y: "-100%" }}
      animate={{
        y: 0,
        transition: { duration: duration.base, ease: ease.out },
      }}
      exit={{ y: "-100%", transition: { duration: 0.2, ease: ease.in } }}
      className="fixed inset-x-0 z-20 border-b bg-background"
      style={{ top: HEADER_HEIGHT }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:gap-4 md:px-8">
        {image ? (
          <div className="hidden w-10 shrink-0 overflow-hidden rounded-md sm:block">
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="40px"
              maxWidth={160}
              alt=""
            />
          </div>
        ) : null}
        <div className="hidden min-w-0 flex-1 flex-col sm:flex">
          <p className="truncate text-sm font-medium">{product.title}</p>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="text-sm text-muted-foreground"
          />
        </div>
        <Select
          items={items}
          value={current?.value ?? null}
          onValueChange={(value) => {
            const next = variants.find((variant) => variant.value === value)
            if (next) onOptionsChange(next.options)
          }}
        >
          <SelectTrigger
            aria-label="Colour and size"
            className="h-11 min-w-0 flex-1 sm:w-48 sm:flex-none"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className="min-w-48">
            {variants.map((variant) => (
              <SelectItem
                key={variant.value}
                value={variant.value}
                disabled={!variant.available}
              >
                {variant.label}
                {variant.available ? null : (
                  <span className="ml-auto text-xs text-muted-foreground">
                    Sold out
                  </span>
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <AddButton
          status={status}
          label={available ? "Add to bag" : "Sold out"}
          addedLabel="Added"
          disabled={!available}
          className="h-11 w-32 shrink-0 md:w-40"
          onClick={onAdd}
        />
      </div>
    </motion.div>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [options, setOptions] = React.useState(() => defaultOptions(product))
  const [announcement, setAnnouncement] = React.useState("")
  const { status, run } = useAddStatus()
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const footerRef = React.useRef<HTMLElement>(null)
  // The header is sticky, so "scrolled away" means "gone under the header".
  const visible = useStickyBar(buttonRef, footerRef, {
    topOffset: HEADER_HEIGHT,
  })
  const available = isAvailable(product, options)

  const add = () => {
    const chosen = { ...options }
    run(() => {
      cart.add(product, 1, chosen)
      const total = cart.count + 1
      setAnnouncement(
        `Added ${product.title}, ${variantTitle(product, chosen)}. ${total} ${total === 1 ? "item" : "items"} in your bag.`
      )
    })
  }

  return (
    <>
      <PageHeader
        store={store}
        count={cart.count}
        announcement={announcement}
        links={["New in", "Outerwear", "Knitwear", "Shirts", "Journal"]}
        sticky
      />
      <PreviewHint className="mt-3">
        Scroll down: the bar slides out from under the header, with its own size
        picker.
      </PreviewHint>
      <ProductHero product={product}>
        <div data-slot="buy-box" className="flex flex-col gap-6">
          <BuyBoxHeading product={product} />
          {product.options.map((option) => (
            <OptionGroup
              key={option.name}
              name={`top-bar-${option.name}`}
              option={option}
              value={options[option.name] ?? ""}
              onValueChange={(label) =>
                setOptions((current) => ({ ...current, [option.name]: label }))
              }
            />
          ))}
          <AddButton
            ref={buttonRef}
            status={status}
            label={available ? "Add to bag" : "Sold out"}
            addedLabel="Added to bag"
            disabled={!available}
            onClick={add}
          />
        </div>
      </ProductHero>
      <ProductStory store={store} product={product} />
      <PageFooter ref={footerRef} store={store} />
      <AnimatePresence>
        {visible ? (
          <StickyTopBar
            key="bar"
            product={product}
            options={options}
            onOptionsChange={setOptions}
            status={status}
            onAdd={add}
          />
        ) : null}
      </AnimatePresence>
    </>
  )
}
