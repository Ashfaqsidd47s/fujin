"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { AddButton } from "./add-button"
import { findProduct, itemCount } from "./find-product"
import { OptionGroup } from "./option-group"
import { StoreHeader } from "./store-header"
import { useAddStatus } from "./use-add-status"

const store = stores.beauty
const product = findProduct(store, "bergamot-candle")
// Wide, candlelit bath for desktop; a portrait in evening light for phones.
const wideImage = store.heroes[3]
const tallImage = store.lifestyle[4]

/*
 * A compact buy box for editorial pages. It sits on the photograph rather
 * than beside it, and stays pinned while the picture scrolls underneath, so
 * the story keeps the full width and the product is never more than a tap
 * away. It holds only what a decision needs: one option and one button.
 */
function FloatingBuyCard({
  product,
  onAdd,
  className,
}: {
  product: Product
  onAdd: (options: Record<string, string>) => void
  className?: string
}) {
  const [options, setOptions] = React.useState(() => defaultOptions(product))
  const { status, run } = useAddStatus()
  const image = product.images[0]
  const option = product.options[0]

  return (
    <section
      data-slot="buy-box"
      aria-label={`Shop the ${product.title}`}
      className={cn(
        "flex w-full flex-col gap-4 rounded-xl border bg-background p-4 text-foreground shadow-lg sm:w-80 md:p-5",
        className
      )}
    >
      <div className="flex gap-3">
        {image ? (
          <div className="w-14 shrink-0 overflow-hidden rounded-md sm:w-[4.5rem]">
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="72px"
              maxWidth={320}
            />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-col justify-center gap-1">
          <p className="hidden text-xs text-muted-foreground sm:block">
            {store.name} · {product.type}
          </p>
          <h2 className="font-serif text-xl leading-tight">{product.title}</h2>
          <Price price={product.price} className="text-sm" />
        </div>
      </div>
      <div className="flex items-end gap-3">
        {option ? (
          <OptionGroup
            name="floating-scent"
            option={option}
            size="sm"
            value={options[option.name] ?? ""}
            onValueChange={(label) =>
              setOptions((current) => ({ ...current, [option.name]: label }))
            }
            className="shrink-0"
          />
        ) : null}
        <AddButton
          status={status}
          label="Add to bag"
          addedLabel="Added"
          className="h-11 min-w-0 flex-1"
          onClick={() => {
            const chosen = { ...options }
            run(() => onAdd(chosen))
          }}
        />
      </div>
    </section>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [announcement, setAnnouncement] = React.useState("")

  return (
    <>
      <StoreHeader
        storeName={store.name}
        links={["Face", "Body", "Home", "Gifts", "Journal"]}
        cart={cart}
        announcement={announcement}
      />
      <PreviewHint className="my-3">
        Scroll down: the card stays on the photograph until the story begins.
      </PreviewHint>
      <article>
        {/*
         * The section is taller than the screen and the card sits at its
         * end with `sticky bottom`, so it rides the bottom edge of the
         * viewport while the photograph scrolls underneath, then leaves
         * with the section. No scroll listeners involved.
         */}
        <div className="relative flex h-[135svh] flex-col justify-end">
          {wideImage ? (
            <StoreImage
              image={wideImage}
              sizes="100vw"
              alt=""
              priority
              className="absolute inset-0 hidden md:block"
            />
          ) : null}
          {tallImage ? (
            <StoreImage
              image={tallImage}
              sizes="100vw"
              alt=""
              className="absolute inset-0 md:hidden"
            />
          ) : null}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-72 bg-linear-to-b from-black/55 to-transparent"
          />
          <header className="absolute inset-x-0 top-0 mx-auto max-w-6xl px-4 pt-10 text-white md:px-8 md:pt-16">
            <p className="text-xs tracking-[0.18em] uppercase opacity-80">
              Journal · Rituals
            </p>
            <h1 className="mt-3 max-w-xl font-serif text-4xl leading-[1.05] md:text-6xl">
              The slow hours, by candlelight
            </h1>
          </header>
          <div className="sticky bottom-3 px-3 pb-3 md:bottom-8 md:px-8 md:pb-8">
            <div className="mx-auto flex max-w-6xl justify-end">
              <FloatingBuyCard
                product={product}
                onAdd={(options) => {
                  cart.add(product, 1, options)
                  setAnnouncement(
                    `Added ${product.title} in ${options.Scent}. Your bag has ${itemCount(cart.count + 1)}.`
                  )
                }}
              />
            </div>
          </div>
        </div>
        <div className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-14 text-lg leading-relaxed md:px-8">
          <p>
            The hour after dinner is the one we protect. Phones in another room,
            the bath running, one candle lit rather than five. Bergamot first,
            then black tea, and the cedar arrives once the wax has pooled to the
            edge of the glass.
          </p>
          <p className="text-muted-foreground">
            Let the first burn run for two hours so the surface melts evenly,
            trim the wick to five millimetres before each light, and keep it out
            of a draught.
          </p>
        </div>
        <PageFiller rows={1} />
      </article>
    </>
  )
}
