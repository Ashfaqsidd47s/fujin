"use client"

import * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import type {
  Product,
  Store,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { PageFiller } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { describeConsent, necessaryOnly, type Consent } from "./consent"

/* Links that would leave the preview stay on the page. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

export const linkClassName =
  "rounded-sm underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"

/** The look of every preview-only button: dashed, like `PreviewHint`. */
export const previewButtonClassName =
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-foreground/40 bg-background px-3 text-xs font-medium text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

/*
 * Preview scaffolding, not part of the component. A store shows its consent
 * request on the first visit; the gallery cannot be a first visit every
 * time, so this labelled control stands in for it.
 */
export function PreviewControl({
  note,
  children,
}: {
  note: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div
      data-slot="preview-control"
      className="mx-auto flex w-fit max-w-[calc(100%-2rem)] flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-2xl border border-dashed bg-background px-3 py-2 text-center text-xs text-muted-foreground"
    >
      <span className="font-medium tracking-[0.14em] uppercase">Preview</span>
      <span className="text-pretty">{note}</span>
      {children}
    </div>
  )
}

/*
 * The state every variant needs around the component itself: whether it is
 * showing, what was last saved, where focus goes back to, and what to tell
 * screen readers. A store would persist `saved` in a first-party cookie.
 */
export function useConsentDemo() {
  const [open, setOpen] = React.useState(false)
  // "first" is a first visit; "manage" is a return from Cookie settings.
  const [mode, setMode] = React.useState<"first" | "manage">("first")
  const [saved, setSaved] = React.useState<Consent | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const openerRef = React.useRef<HTMLElement | null>(null)

  // When the banner closes from inside, focus would fall to the page; hand
  // it back to whatever opened it instead.
  const returnFocus = React.useCallback(() => {
    if (document.activeElement?.closest('[data-slot^="cookie-consent"]')) {
      openerRef.current?.focus()
    }
  }, [])

  const show = React.useCallback(
    (opener: HTMLElement | null, nextMode: "first" | "manage") => {
      openerRef.current = opener
      setMode(nextMode)
      if (nextMode === "first") setSaved(null)
      setAnnouncement("")
      setOpen(true)
    },
    []
  )

  const save = React.useCallback(
    (consent: Consent) => {
      returnFocus()
      setSaved(consent)
      setOpen(false)
      setAnnouncement(
        `Saved: ${describeConsent(consent)}. You can change this any time from Cookie settings at the foot of the page.`
      )
    },
    [returnFocus]
  )

  // Leaving without a choice: nothing optional runs, and a store asks again
  // on the next page. Nothing is recorded as consent.
  const dismiss = React.useCallback(() => {
    returnFocus()
    setOpen(false)
    setAnnouncement(
      "Closed without a choice. Only necessary cookies are in use; you will be asked again on your next visit."
    )
  }, [returnFocus])

  return {
    open,
    mode,
    saved,
    /** What the switches start from: the last choice, or nothing optional. */
    initial: saved ?? necessaryOnly,
    announcement,
    show,
    save,
    dismiss,
  }
}

export function SavedNote({ saved }: { saved: Consent | null }) {
  return (
    <span className="text-foreground">
      {saved ? `Saved: ${describeConsent(saved)}.` : "No choice saved yet."}
    </span>
  )
}

/*
 * Preview scaffolding: a plain store page with a real footer, because
 * "Cookie settings" in the footer is how a shopper changes their mind.
 */
export function StorePage({
  store,
  links,
  control,
  hero,
  products,
  onCookieSettings,
  reserveBottom = false,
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
  onCookieSettings: (button: HTMLButtonElement) => void
  /** Extra room at the end, so a fixed bar never hides the footer. */
  reserveBottom?: boolean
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
        <PageFiller rows={1} />
      </main>

      <footer className="border-t">
        <div
          className={cn(
            "mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-8 text-sm text-muted-foreground md:px-8",
            reserveBottom && "pb-80 sm:pb-48 lg:pb-36"
          )}
        >
          <span>© 2026 {store.name}</span>
          <a href="#" onClick={stayOnPage} className={linkClassName}>
            Privacy policy
          </a>
          <a href="#" onClick={stayOnPage} className={linkClassName}>
            Cookie policy
          </a>
          <button
            type="button"
            data-slot="footer-cookie-settings"
            className={cn(linkClassName, "min-h-6 cursor-pointer")}
            onClick={(event) => onCookieSettings(event.currentTarget)}
          >
            Cookie settings
          </button>
        </div>
      </footer>
      {children}
    </div>
  )
}
