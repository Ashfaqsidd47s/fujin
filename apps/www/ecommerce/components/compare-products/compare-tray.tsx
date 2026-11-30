"use client"

import * as React from "react"
import { PlusIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Product } from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import { Checkbox } from "@/registry/fujin/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/registry/fujin/ui/dialog"

import {
  AddToBagButton,
  SpecTable,
  stayOnPage,
  store,
  StoreBar,
  useCompareBag,
} from "./parts"
import { generalSpecs, isSoldOut, type SpecRow } from "./specs"

const MAX = 4
const products = store.products

const availabilityRow: SpecRow = {
  id: "availability",
  label: "Availability",
  group: "General",
  values: Object.fromEntries(
    products.map((product) => [
      product.id,
      isSoldOut(product)
        ? "Sold out"
        : product.badges.includes("preorder")
          ? "Pre-order"
          : product.inventory < 10
            ? `Only ${product.inventory} left`
            : "In stock",
    ])
  ),
}

const rows = [...generalSpecs, availabilityRow]

function ProductCard({
  product,
  selected,
  full,
  onToggle,
}: {
  product: Product
  selected: boolean
  full: boolean
  onToggle: (product: Product, checked: boolean) => void
}) {
  const [image] = product.images
  const soldOut = isSoldOut(product)
  return (
    <article data-slot="product-card" className="group/tile relative">
      <div className="relative overflow-hidden rounded-md bg-muted">
        {image ? (
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes="(min-width: 1280px) 290px, (min-width: 768px) 23vw, 46vw"
            className={cn(
              "ease-out-quint transition-transform duration-500 motion-reduce:transition-none pointer-fine:group-hover/tile:scale-[1.03]",
              soldOut && "opacity-70"
            )}
          />
        ) : null}
        {soldOut ? (
          <span className="absolute top-2 left-2 inline-flex h-6 items-center rounded-full bg-muted px-2.5 text-[0.6875rem] font-medium tracking-wide text-muted-foreground">
            Sold out
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex flex-col gap-1 text-sm">
        <h3 className="leading-snug">
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.title}
          </a>
        </h3>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-muted-foreground"
        />
      </div>
      {/*
       * Always visible, not on hover: the control sits above the card's
       * stretched link so it receives its own clicks.
       */}
      <label
        className={cn(
          "relative z-10 mt-2 inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-sm pr-2 text-sm select-none",
          full && !selected ? "text-muted-foreground" : "text-foreground"
        )}
      >
        <Checkbox
          data-compare-id={product.id}
          checked={selected}
          onCheckedChange={(checked) => onToggle(product, checked)}
          className="size-5"
        />
        Compare
      </label>
    </article>
  )
}

function CompareTray({
  selected,
  onRemove,
  onClear,
  onCompare,
  headingRef,
}: {
  selected: Product[]
  onRemove: (product: Product) => void
  onClear: () => void
  onCompare: () => void
  headingRef: React.Ref<HTMLHeadingElement>
}) {
  const ready = selected.length >= 2
  return (
    <motion.aside
      data-slot="compare-tray"
      aria-labelledby="compare-tray-title"
      initial={{ y: "100%" }}
      animate={{
        y: 0,
        transition: { duration: duration.slow, ease: ease.out },
      }}
      exit={{
        y: "100%",
        transition: { duration: duration.base, ease: ease.in },
      }}
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.25)]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:gap-6 md:px-8 md:py-4">
        <div className="flex items-baseline justify-between gap-3 md:block md:w-40 md:shrink-0">
          <h2
            id="compare-tray-title"
            ref={headingRef}
            tabIndex={-1}
            className="rounded-sm text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Compare {selected.length} of {MAX}
          </h2>
          <p className="text-xs text-muted-foreground md:mt-0.5">
            {ready ? "Ready to compare" : "Pick at least two"}
          </p>
        </div>

        <ul className="grid flex-1 grid-cols-4 gap-2 md:gap-3">
          {Array.from({ length: MAX }, (_, slot) => {
            const product = selected[slot]
            return (
              <li key={product?.id ?? `empty-${slot}`} className="min-w-0">
                {product ? (
                  <motion.div
                    layout="position"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      ...spring.snappy,
                      opacity: { duration: duration.fast },
                    }}
                    className="relative flex items-center gap-2 rounded-md border p-1.5 md:gap-3 md:p-2"
                  >
                    <div className="size-12 shrink-0 overflow-hidden rounded bg-muted md:size-11">
                      <StoreImage
                        image={product.images[0]!}
                        ratio={1}
                        sizes="48px"
                        maxWidth={320}
                        alt=""
                      />
                    </div>
                    <p className="hidden min-w-0 flex-1 truncate text-xs md:block">
                      {product.title}
                    </p>
                    <button
                      type="button"
                      aria-label={`Remove ${product.title} from comparison`}
                      onClick={() => onRemove(product)}
                      className="absolute -top-2 -right-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-full border bg-background text-muted-foreground shadow-xs outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring md:static md:shrink-0"
                    >
                      <XIcon aria-hidden className="size-3.5" />
                    </button>
                  </motion.div>
                ) : (
                  <div
                    aria-hidden
                    className="flex h-[3.75rem] items-center justify-center rounded-md border border-dashed text-muted-foreground md:h-[3.75rem]"
                  >
                    <PlusIcon className="size-4" />
                  </div>
                )}
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2 md:shrink-0">
          <Button variant="ghost" className="h-11 px-3" onClick={onClear}>
            Clear
          </Button>
          <Button
            className={cn(
              "h-11 flex-1 md:flex-none md:px-6",
              !ready && "cursor-not-allowed opacity-50 hover:bg-primary"
            )}
            // aria-disabled, not disabled: the button keeps focus while the
            // shopper picks a second product.
            aria-disabled={!ready || undefined}
            onClick={() => {
              if (ready) onCompare()
            }}
          >
            Compare{ready ? ` ${selected.length}` : ""}
          </Button>
        </div>
      </div>
    </motion.aside>
  )
}

function CompareTrayPage() {
  const bag = useCompareBag()
  const [selected, setSelected] = React.useState<Product[]>([])
  const [open, setOpen] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const trayHeadingRef = React.useRef<HTMLHeadingElement>(null)
  const pageHeadingRef = React.useRef<HTMLHeadingElement>(null)

  const full = selected.length >= MAX

  const toggle = (product: Product, checked: boolean) => {
    if (checked) {
      if (full) {
        setMessage(
          `You can compare up to ${MAX} products. Remove one to add ${product.title}.`
        )
        return
      }
      setSelected((current) => [...current, product])
      setMessage(`${product.title} added to comparison.`)
    } else {
      setSelected((current) => current.filter((item) => item.id !== product.id))
      setMessage(`${product.title} removed from comparison.`)
    }
  }

  // Removing from the tray keeps focus in the tray; removing the last one
  // sends it back to that product's checkbox, where the shopper started.
  const removeFromTray = (product: Product) => {
    const remaining = selected.filter((item) => item.id !== product.id)
    setSelected(remaining)
    setMessage(`${product.title} removed from comparison.`)
    if (remaining.length > 0) {
      trayHeadingRef.current?.focus()
    } else {
      document
        .querySelector<HTMLElement>(`[data-compare-id="${product.id}"]`)
        ?.focus()
    }
  }

  const clear = () => {
    setSelected([])
    setMessage("Comparison cleared.")
    pageHeadingRef.current?.focus()
  }

  return (
    <div className="min-h-svh bg-background">
      <StoreBar bagCount={bag.count} />
      {/* Bottom padding keeps the last row clear of the tray. */}
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-48 md:px-8 md:pt-8">
        <p className="text-xs text-muted-foreground">
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Home
          </a>
          <span aria-hidden className="px-1.5">
            /
          </span>
          Shop all
        </p>
        <h1
          ref={pageHeadingRef}
          tabIndex={-1}
          className="mt-2 font-serif text-3xl outline-none md:text-4xl"
        >
          Shop all
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Tick up to four products to see their specifications side by side.
        </p>
        <PreviewHint className="mx-0 mt-4 text-left">
          Tick two or more products, then press Compare in the tray.
        </PreviewHint>
        <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5 lg:gap-x-6">
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                selected={selected.some((item) => item.id === product.id)}
                full={full}
                onToggle={toggle}
              />
            </li>
          ))}
        </ul>
      </main>

      <AnimatePresence>
        {selected.length > 0 ? (
          <CompareTray
            key="tray"
            selected={selected}
            onRemove={removeFromTray}
            onClear={clear}
            onCompare={() => setOpen(true)}
            headingRef={trayHeadingRef}
          />
        ) : null}
      </AnimatePresence>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-0 p-0 sm:max-w-5xl">
          <DialogHeader className="border-b px-5 py-4 md:px-6">
            <DialogTitle className="font-serif text-xl font-normal">
              Compare {selected.length} products
            </DialogTitle>
            <DialogDescription>
              Specifications side by side. On a small screen, scroll the table
              sideways.
            </DialogDescription>
          </DialogHeader>
          <SpecTable
            products={selected}
            rows={rows}
            caption={`Comparison of ${selected.map((item) => item.title).join(", ")}`}
            action={(product) => (
              <AddToBagButton
                product={product}
                onAdd={(item) => {
                  bag.addToBag(item)
                  setMessage(`${item.title} added to your bag.`)
                }}
                className="mt-1 h-9 w-full"
              />
            )}
            className="px-5 pt-5 pb-6 md:px-6"
          />
        </DialogContent>
      </Dialog>

      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  )
}

export default function Preview() {
  return <CompareTrayPage />
}
