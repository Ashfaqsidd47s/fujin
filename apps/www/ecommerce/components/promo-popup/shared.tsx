"use client"

import * as React from "react"
import {
  CheckIcon,
  CopyIcon,
  SearchIcon,
  ShoppingBagIcon,
  UserIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type {
  Product,
  Store,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/* Links that would leave the preview stay on the page. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

/** The look of every preview-only button: dashed, like `PreviewHint`. */
export const previewButtonClassName =
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-foreground/40 bg-background px-3 text-xs font-medium text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

/*
 * Preview scaffolding, not part of the component. A popup's real trigger
 * (scroll depth, exit intent, time on page) cannot be waited for in a
 * gallery, so this labelled control stands in for it.
 */
export function PreviewControl({
  label = "Preview",
  note,
  children,
  className,
}: {
  label?: string
  note: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div
      data-slot="preview-control"
      className={cn(
        "mx-auto flex w-fit max-w-[calc(100%-2rem)] flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-2xl border border-dashed bg-background px-3 py-2 text-center text-xs text-muted-foreground",
        className
      )}
    >
      <span className="font-medium tracking-[0.14em] uppercase">{label}</span>
      <span className="text-pretty">{note}</span>
      {children}
    </div>
  )
}

/*
 * Preview scaffolding: a plain store page (header, a hero and a row of
 * products) so the popup is seen over the kind of page it interrupts.
 */
export function StorePage({
  store,
  links,
  control,
  hero,
  products,
  children,
}: {
  store: Store
  links: string[]
  control: React.ReactNode
  hero: {
    image: StoreImageData
    eyebrow: string
    title: string
    text: string
  }
  products: Product[]
  children?: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <header
        aria-hidden
        className="flex h-14 items-center justify-between border-b px-4 md:px-8"
      >
        <span className="font-serif text-xl tracking-tight">{store.name}</span>
        <span className="hidden gap-7 text-sm lg:flex">
          {links.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </span>
        <span className="flex items-center gap-4 text-muted-foreground">
          <SearchIcon className="size-5" />
          <UserIcon className="hidden size-5 sm:block" />
          <ShoppingBagIcon className="size-5" />
        </span>
      </header>

      <div className="px-4 pt-4">{control}</div>

      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-6 md:grid-cols-2 md:gap-12 md:px-8 md:py-10">
          <div className="overflow-hidden rounded-lg md:order-2">
            <StoreImage
              image={hero.image}
              ratio={3 / 2}
              sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
              priority
            />
          </div>
          <div className="flex flex-col gap-3 md:order-1">
            <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
              {hero.eyebrow}
            </p>
            <h1 className="font-serif text-3xl leading-tight tracking-tight text-balance md:text-5xl">
              {hero.title}
            </h1>
            <p className="max-w-md leading-relaxed text-pretty text-muted-foreground">
              {hero.text}
            </p>
          </div>
        </section>

        <section
          aria-label="Featured products"
          className="mx-auto max-w-7xl px-4 pb-4 md:px-8"
        >
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
            {products.map((product) => {
              const image = product.images[0]
              return (
                <li key={product.id} className="flex flex-col gap-2">
                  {image ? (
                    <div className="overflow-hidden rounded-md">
                      <StoreImage
                        image={image}
                        ratio={4 / 5}
                        sizes="(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw"
                      />
                    </div>
                  ) : null}
                  <p className="text-sm leading-snug">{product.title}</p>
                  <Price
                    price={product.price}
                    compareAtPrice={product.compareAtPrice}
                    className="text-sm text-muted-foreground"
                  />
                </li>
              )
            })}
          </ul>
        </section>
        <PageFiller rows={2} />
      </main>
      {children}
    </div>
  )
}

/*
 * A discount code with a copy button. The code stays printed and selectable,
 * because the clipboard can be refused (permissions, insecure origin).
 */
export function CopyCode({
  code,
  className,
  onCopied,
}: {
  code: string
  className?: string
  onCopied?: (code: string) => void
}) {
  const [copied, setCopied] = React.useState(false)
  const [token, setToken] = React.useState(0)

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied, token])

  return (
    <div
      data-slot="promo-code"
      className={cn("flex items-center gap-2", className)}
    >
      <code className="flex h-10 min-w-0 flex-1 items-center rounded-md border border-dashed border-foreground/30 px-3 font-mono text-sm tracking-wider select-all">
        {code}
      </code>
      <button
        type="button"
        data-slot="promo-code-copy"
        data-copied={copied || undefined}
        aria-label={`Copy code ${code}`}
        className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        onClick={() => {
          void navigator.clipboard?.writeText(code).catch(() => undefined)
          setCopied(true)
          setToken((current) => current + 1)
          onCopied?.(code)
        }}
      >
        <span aria-hidden className="relative size-4">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={copied ? "copied" : "copy"}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: duration.fast, ease: ease.out }}
              className="absolute inset-0"
            >
              {copied ? (
                <CheckIcon className="size-4" />
              ) : (
                <CopyIcon className="size-4" />
              )}
            </motion.span>
          </AnimatePresence>
        </span>
        {/* Both labels share one cell, so the button never changes width. */}
        <span aria-hidden className="grid">
          <span className={cn("[grid-area:1/1]", copied && "invisible")}>
            Copy
          </span>
          <span className={cn("[grid-area:1/1]", !copied && "invisible")}>
            Copied
          </span>
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? `Code ${code} copied` : null}
      </span>
    </div>
  )
}
