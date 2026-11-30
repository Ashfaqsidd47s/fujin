"use client"

import * as React from "react"
import { MenuIcon, SearchIcon, ShoppingBagIcon } from "lucide-react"

import type { Store } from "@/ecommerce/data/types"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/*
 * Preview scaffolding shared by the mobile-menu variants: a small header with
 * the menu button where a thumb expects it, and a page to sit over. The
 * search and bag icons are decoration here; only the menu is the component.
 */

export function preventNavigation(event: React.MouseEvent) {
  event.preventDefault()
}

/** The hamburger. 44px square, so it is easy to hit with a thumb. */
export function MenuButton({
  className,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="mobile-menu-trigger"
      aria-label="Open menu"
      className={cn(
        "-ml-2.5 inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      {...props}
    >
      <MenuIcon aria-hidden className="size-5.5" />
    </button>
  )
}

export function StoreHeader({
  store,
  menu,
  end,
  className,
}: {
  store: Store
  /** The menu trigger, usually a `SheetTrigger` rendering `MenuButton`. */
  menu?: React.ReactNode
  /** Replaces the decorative search and bag icons on the right. */
  end?: React.ReactNode
  className?: string
}) {
  return (
    <header
      data-slot="demo-store-header"
      className={cn(
        "sticky top-0 z-30 border-b bg-background/95 backdrop-blur-sm",
        className
      )}
    >
      <div className="mx-auto grid h-14 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-4 md:h-16 md:px-8">
        <div className="flex items-center">{menu}</div>
        <a
          href="#"
          onClick={preventNavigation}
          className="rounded-sm font-serif text-xl tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-2xl"
        >
          {store.name}
        </a>
        <div className="flex items-center justify-end gap-1">
          {end ?? (
            <span
              aria-hidden
              className="-mr-1 flex items-center gap-4 text-muted-foreground"
            >
              <SearchIcon className="size-5" />
              <ShoppingBagIcon className="size-5" />
            </span>
          )}
        </div>
      </div>
    </header>
  )
}

/** A campaign image under the header, so the menu has a real page to cover. */
export function StoreHero({ store }: { store: Store }) {
  const image = store.heroes[0]
  return (
    <section
      aria-hidden
      className="relative mx-auto aspect-4/5 w-full max-w-6xl overflow-hidden bg-muted sm:aspect-video md:mt-6 md:rounded-xl"
    >
      {image ? (
        <StoreImage
          image={image}
          sizes="(min-width: 1152px) 1152px, 100vw"
          priority
          alt=""
        />
      ) : null}
      <div className="absolute inset-0 bg-linear-to-t from-black/55 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-6 text-white md:p-10">
        <p className="text-xs tracking-widest uppercase opacity-80">
          {store.name}
        </p>
        <p className="max-w-md font-serif text-3xl leading-tight md:text-5xl">
          {store.tagline}
        </p>
      </div>
    </section>
  )
}

export function StorePage({
  store,
  header,
  hint,
  children,
  className,
}: {
  store: Store
  header: React.ReactNode
  hint?: string
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div data-slot="demo-store-page" className={cn("min-h-svh", className)}>
      {header}
      <StoreHero store={store} />
      {hint ? (
        <PreviewHint className="mt-6 max-w-[calc(100%-2rem)]">
          {hint}
        </PreviewHint>
      ) : null}
      {children}
      <PageFiller rows={2} />
    </div>
  )
}
