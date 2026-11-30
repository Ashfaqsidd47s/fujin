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

import { AddButton } from "../buy-box/add-button"
import { OptionGroup } from "../buy-box/option-group"
import { useAddStatus, type AddStatus } from "../buy-box/use-add-status"
import {
  BuyBoxHeading,
  findProduct,
  PageFooter,
  PageHeader,
  ProductHero,
  ProductStory,
  useStickyBar,
  variantTitle,
} from "./page"

const store = stores.home
const product = findProduct(store, "column-table-lamp")

type BarProps = {
  product: Product
  options: Record<string, string>
  status: AddStatus
  onAdd: () => void
}

/*
 * The bar repeats only what is needed to buy: what, which, how much and the
 * button. It shares state with the buy box above, so an option chosen there
 * is what the bar adds, and both buttons show the same progress.
 */
function StickyBottomBar({ product, options, status, onAdd }: BarProps) {
  const image = product.images[0]

  return (
    <motion.div
      data-slot="sticky-add-to-cart"
      role="region"
      aria-label="Quick add"
      initial={{ y: "100%" }}
      animate={{
        y: 0,
        transition: { duration: duration.base, ease: ease.out },
      }}
      exit={{ y: "100%", transition: { duration: 0.2, ease: ease.in } }}
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center gap-3 px-4 md:gap-4 md:px-8">
        {image ? (
          <div className="hidden w-11 shrink-0 overflow-hidden rounded-md sm:block">
            <StoreImage
              image={image}
              ratio={1}
              sizes="44px"
              maxWidth={160}
              alt=""
            />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-sm font-medium">{product.title}</p>
          <p className="flex min-w-0 items-baseline gap-2 text-sm">
            <Price
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              className="shrink-0"
            />
            <span className="truncate text-muted-foreground">
              {variantTitle(product, options)}
            </span>
          </p>
        </div>
        <AddButton
          status={status}
          label="Add to cart"
          addedLabel="Added"
          className="h-11 w-36 shrink-0 md:w-48"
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
  const visible = useStickyBar(buttonRef, footerRef)

  const add = () => {
    const chosen = { ...options }
    run(() => {
      cart.add(product, 1, chosen)
      const total = cart.count + 1
      setAnnouncement(
        `Added ${product.title}, ${variantTitle(product, chosen)}. ${total} ${total === 1 ? "item" : "items"} in your cart.`
      )
    })
  }

  return (
    <>
      <PageHeader
        store={store}
        count={cart.count}
        announcement={announcement}
        links={["Living", "Dining", "Bedroom", "Lighting", "Objects"]}
      />
      <PreviewHint className="mt-3">
        Scroll past the Add to cart button: the bar rises from the bottom, and
        steps aside for the footer.
      </PreviewHint>
      <ProductHero product={product} ratio={3 / 2}>
        <div data-slot="buy-box" className="flex flex-col gap-6">
          <BuyBoxHeading product={product} />
          {product.options.map((option) => (
            <OptionGroup
              key={option.name}
              name={`bottom-bar-${option.name}`}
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
            label="Add to cart"
            addedLabel="Added to cart"
            onClick={add}
          />
          <p className="text-sm text-muted-foreground">
            Free delivery over $150. Bulb included.
          </p>
        </div>
      </ProductHero>
      <ProductStory store={store} product={product} />
      <PageFooter ref={footerRef} store={store} />
      <AnimatePresence>
        {visible ? (
          <StickyBottomBar
            key="bar"
            product={product}
            options={options}
            status={status}
            onAdd={add}
          />
        ) : null}
      </AnimatePresence>
    </>
  )
}
