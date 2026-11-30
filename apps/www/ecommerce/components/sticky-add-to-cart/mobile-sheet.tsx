"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { Button } from "@/registry/fujin/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import { AddButton } from "../buy-box/add-button"
import { OptionGroup } from "../buy-box/option-group"
import { useAddStatus } from "../buy-box/use-add-status"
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

const store = stores.tech
const product = findProduct(store, "k65-mechanical-keyboard")

export default function Preview() {
  const cart = useDemoCart()
  const [options, setOptions] = React.useState(() => defaultOptions(product))
  const [announcement, setAnnouncement] = React.useState("")
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const { status, run } = useAddStatus()
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const footerRef = React.useRef<HTMLElement>(null)
  const visible = useStickyBar(buttonRef, footerRef)
  const available = isAvailable(product, options)
  const image = product.images[0]

  const add = (closeSheet: boolean) => {
    const chosen = { ...options }
    run(() => {
      cart.add(product, 1, chosen)
      const total = cart.count + 1
      setAnnouncement(
        `Added ${product.title}, ${variantTitle(product, chosen)}. ${total} ${total === 1 ? "item" : "items"} in your cart.`
      )
      // The sheet's job is done once the item is in: close it, and let the
      // bar and the header confirm.
      if (closeSheet) setSheetOpen(false)
    })
  }

  const optionGroups = (prefix: string, size?: "sm") =>
    product.options.map((option) => (
      <OptionGroup
        key={option.name}
        name={`${prefix}-${option.name}`}
        option={option}
        size={size}
        value={options[option.name] ?? ""}
        onValueChange={(label) =>
          setOptions((current) => ({ ...current, [option.name]: label }))
        }
      />
    ))

  return (
    <>
      <PageHeader
        store={store}
        count={cart.count}
        announcement={announcement}
        links={["Listen", "Work", "Wear", "Power", "Support"]}
        brandClassName="text-lg font-semibold tracking-[0.2em] uppercase"
      />
      <PreviewHint className="mx-4 mt-3">
        Scroll down, then tap Choose options in the bar.
      </PreviewHint>
      <ProductHero product={product} ratio={4 / 3}>
        <div data-slot="buy-box" className="flex flex-col gap-6">
          <BuyBoxHeading product={product} />
          {optionGroups("page")}
          <AddButton
            ref={buttonRef}
            status={status}
            label={available ? "Add to cart" : "Sold out"}
            addedLabel="Added to cart"
            disabled={!available}
            onClick={() => add(false)}
          />
        </div>
      </ProductHero>
      <ProductStory store={store} product={product} />
      <PageFooter ref={footerRef} store={store} />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <AnimatePresence>
          {visible ? (
            <motion.div
              key="bar"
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
              <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
                {image ? (
                  <div className="w-10 shrink-0 overflow-hidden rounded-md">
                    <StoreImage
                      image={image}
                      ratio={1}
                      sizes="40px"
                      maxWidth={160}
                      alt=""
                    />
                  </div>
                ) : null}
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="truncate text-sm font-medium">
                    {product.title}
                  </p>
                  <Price
                    price={product.price}
                    compareAtPrice={product.compareAtPrice}
                    className="text-sm text-muted-foreground"
                  />
                </div>
                <SheetTrigger
                  render={
                    <Button className="h-11 w-40 shrink-0 overflow-hidden text-[15px]" />
                  }
                >
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={status === "added" ? "added" : "choose"}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: duration.fast, ease: ease.out }}
                      className="inline-flex items-center gap-2"
                    >
                      {status === "added" ? (
                        <>
                          <CheckIcon aria-hidden className="size-4" />
                          Added
                        </>
                      ) : (
                        "Choose options"
                      )}
                    </motion.span>
                  </AnimatePresence>
                </SheetTrigger>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <SheetContent
          side="bottom"
          className="mx-auto w-full max-w-lg gap-0 rounded-t-2xl sm:border-x"
        >
          <SheetHeader className="flex-row items-center gap-3">
            {image ? (
              <div className="w-14 shrink-0 overflow-hidden rounded-md">
                <StoreImage
                  image={image}
                  ratio={1}
                  sizes="56px"
                  maxWidth={160}
                  alt=""
                />
              </div>
            ) : null}
            <div className="flex min-w-0 flex-col gap-0.5">
              <SheetTitle>{product.title}</SheetTitle>
              <SheetDescription>
                <Price
                  price={product.price}
                  compareAtPrice={product.compareAtPrice}
                />{" "}
                · {variantTitle(product, options)}
              </SheetDescription>
            </div>
          </SheetHeader>
          <div className="flex flex-col gap-5 px-4 pt-2 pb-4">
            {optionGroups("sheet")}
          </div>
          <div className="border-t p-4">
            <AddButton
              status={status}
              label={available ? "Add to cart" : "Sold out"}
              addedLabel="Added to cart"
              disabled={!available}
              className="w-full"
              onClick={() => add(true)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
