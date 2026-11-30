"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/fujin/ui/native-select"

import { hale, haleHighlights } from "./data"
import { DemoPage } from "./demo-page"
import { StoryViewer } from "./story-viewer"

const store = stores.fashion

/*
 * The highlights row: small round covers under the price, one per question
 * a shopper has about the product. Each opens the same viewer as the home
 * page stories, starting at that highlight.
 */
function ProductHighlights({ product }: { product: Product }) {
  const [open, setOpen] = React.useState(false)
  const [startAt, setStartAt] = React.useState(0)
  const [seen, setSeen] = React.useState<ReadonlySet<string>>(new Set())

  const markSeen = React.useCallback((index: number) => {
    const id = haleHighlights[index]?.id
    if (!id) return
    setSeen((current) => (current.has(id) ? current : new Set(current).add(id)))
  }, [])

  return (
    <div data-slot="stories" className="mt-6">
      <h2 className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
        Highlights
      </h2>
      <ul className="mt-3 flex gap-3">
        {haleHighlights.map((story, index) => {
          const viewed = seen.has(story.id)
          return (
            <li key={story.id}>
              <button
                type="button"
                data-slot="story-highlight"
                data-seen={viewed ? "" : undefined}
                aria-haspopup="dialog"
                aria-label={`${story.title}: ${story.slides.length} ${story.slides.length === 1 ? "slide" : "slides"}${viewed ? ", seen" : ""}`}
                className="group flex w-16 cursor-pointer flex-col items-center gap-1.5 rounded-lg p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => {
                  setStartAt(index)
                  setOpen(true)
                }}
              >
                <span
                  className={cn(
                    "block size-14 rounded-full p-[2px] ring-[1.5px] transition-[box-shadow] duration-250",
                    viewed ? "ring-border" : "ring-foreground"
                  )}
                >
                  <span className="block size-full overflow-hidden rounded-full bg-muted">
                    <StoreImage
                      image={story.cover}
                      ratio={1}
                      sizes="56px"
                      alt=""
                      style={{ objectPosition: story.slides[0]?.focus }}
                      className="ease-out-quint transition-[scale] duration-500 group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </span>
                </span>
                <span className="text-xs">{story.title}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <StoryViewer
        open={open}
        onOpenChange={setOpen}
        stories={haleHighlights}
        startAt={startAt}
        owner={product.title}
        onStoryShown={markSeen}
        currentProductId={product.id}
      />
    </div>
  )
}

/* Preview scaffolding: enough of a product page to place the highlights. */
function ProductPage({ product }: { product: Product }) {
  const sizes = product.options.find((option) => option.name === "Size")
  const [size, setSize] = React.useState(sizes?.values[2]?.label ?? "")
  const [added, setAdded] = React.useState(false)

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2400)
    return () => window.clearTimeout(timer)
  }, [added])

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 md:grid-cols-2 md:gap-10 md:px-8 md:pt-8">
      <div className="overflow-hidden bg-muted md:rounded-lg">
        <StoreImage
          image={product.images[0]!}
          ratio={4 / 5}
          sizes="(min-width: 768px) 50vw, 100vw"
          priority
        />
      </div>

      <div className="px-4 md:px-0 md:pt-4">
        <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
          {product.vendor}
        </p>
        <h1 className="mt-2 font-serif text-3xl leading-tight text-balance md:text-4xl">
          {product.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Price price={product.price} className="text-lg" />
          <Rating
            value={product.rating.average}
            count={product.rating.count}
            className="text-xs"
          />
        </div>

        <ProductHighlights product={product} />

        <div className="mt-6 flex gap-2">
          {sizes ? (
            <NativeSelect
              className="w-28 shrink-0"
              aria-label="Size"
              value={size}
              onChange={(event: React.ChangeEvent<HTMLSelectElement>) =>
                setSize(event.target.value)
              }
            >
              {sizes.values.map((value) => (
                <NativeSelectOption key={value.label} value={value.label}>
                  {value.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          ) : null}
          <button
            type="button"
            className="relative inline-flex h-9 flex-1 cursor-pointer items-center justify-center overflow-hidden rounded-md bg-primary text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            onClick={() => setAdded(true)}
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={added ? "added" : "add"}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: duration.fast, ease: ease.out }}
                className="inline-flex items-center gap-1.5"
              >
                {added ? (
                  <>
                    <CheckIcon aria-hidden className="size-4" /> Added
                  </>
                ) : (
                  "Add to bag"
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
        <p role="status" className="sr-only">
          {added ? `${product.title}, size ${size}, added to your bag.` : ""}
        </p>

        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          {product.description}
        </p>
      </div>
    </div>
  )
}

export default function Preview() {
  if (!hale) return null
  return (
    <DemoPage
      store={store}
      links={["New in", "Outerwear", "Knitwear", "Footwear", "Journal"]}
      hint="Tap a highlight under the price: Fit, Fabric, Styling or Details."
    >
      <ProductPage product={hale} />
    </DemoPage>
  )
}
