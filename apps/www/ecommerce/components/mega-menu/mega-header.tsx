"use client"

import type * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import type {
  Store,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  AccountLink,
  CartLink,
  SearchSheet,
  stay,
  Wordmark,
} from "../header/parts"
import { useMegaMenu } from "./use-mega-menu"

export type MegaDepartment = {
  id: string
  label: string
  panel: React.ReactNode
}

const barItemClassName =
  "relative inline-flex h-full cursor-pointer items-center gap-1 px-2 text-sm whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset " +
  // The open department is underlined at the bar's bottom edge, where it
  // meets its panel.
  "after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-250 after:ease-out-quint hover:after:scale-x-100 data-open:after:scale-x-100 motion-reduce:after:transition-none"

/*
 * A working store header that hosts the mega menu. One set of triggers for
 * every width: on wide screens they sit inline beside the logo; below `lg`
 * they wrap to a second, sideways-scrolling row, and a tap opens the same
 * panel full-width, scrollable within the viewport.
 *
 * Panels are positioned against the header itself (it is `sticky`, so it is
 * their containing block). That is also why the scrolling row does not clip
 * them: an absolutely positioned box is only clipped by overflow on its own
 * containing block or inside it.
 */
export function MegaHeader({
  store,
  departments,
  links = [],
  cartCount,
}: {
  store: Store
  departments: MegaDepartment[]
  /** Plain top-level links after the departments. */
  links?: string[]
  cartCount: number
}) {
  const menu = useMegaMenu()
  const anyOpen = menu.openId !== null

  return (
    <header
      {...menu.getRootProps()}
      data-slot="mega-menu"
      className="sticky top-0 z-40 border-b bg-background text-foreground"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center px-2 md:px-6 lg:flex-nowrap lg:gap-8 lg:px-8">
        <Wordmark store={store} className="order-1 h-16 px-2 lg:px-0" />

        <nav
          aria-label="Main"
          className="order-3 -mx-2 w-[calc(100%+1rem)] [scrollbar-width:none] overflow-x-auto border-t md:-mx-6 md:w-[calc(100%+3rem)] lg:order-2 lg:mx-0 lg:w-auto lg:flex-1 lg:overflow-visible lg:border-0"
        >
          <ul className="flex h-12 items-stretch px-2 md:px-5 lg:h-18 lg:gap-3 lg:px-0">
            {departments.map((department) => (
              <li key={department.id} className="flex">
                <button
                  {...menu.getTriggerProps(department.id)}
                  data-slot="mega-menu-trigger"
                  className={barItemClassName}
                >
                  {department.label}
                  <ChevronDownIcon
                    aria-hidden
                    className="ease-out-quint size-3.5 text-muted-foreground transition-transform duration-250 in-data-open:rotate-180 motion-reduce:transition-none"
                  />
                </button>
                <div
                  {...menu.getPanelProps(department.id)}
                  data-slot="mega-menu-panel"
                  // A link inside the panel is a navigation: the menu's job is done.
                  onClick={(event) => {
                    if ((event.target as Element).closest("a")) menu.close()
                  }}
                  className={cn(
                    "group/panel pointer-events-none absolute inset-x-0 top-full z-10 max-h-[calc(100svh-7.25rem)] overflow-y-auto overscroll-contain border-b bg-background shadow-lg lg:max-h-[calc(100svh-4.75rem)] data-open:pointer-events-auto",
                    // Reveal top-down with clip-path, extended below so the
                    // shadow is not cut off. Closing is shorter and eases in.
                    "[clip-path:inset(0_0_100%_0)] data-open:[clip-path:inset(0_0_-2rem_0)]",
                    "ease-in-quart data-open:ease-out-quint transition-[clip-path] duration-200 data-switching:duration-0 data-open:duration-[360ms]",
                    // Reduced motion: no wipe, a short fade instead.
                    "motion-reduce:transition-opacity motion-reduce:[clip-path:none] motion-reduce:not-data-open:opacity-0"
                  )}
                >
                  <div
                    data-slot="mega-menu-content"
                    className="opacity-0 transition-opacity duration-150 group-data-open/panel:opacity-100 group-data-open/panel:duration-[270ms]"
                  >
                    {department.panel}
                  </div>
                </div>
              </li>
            ))}
            {links.map((label) => (
              <li key={label} className="flex">
                <a href="#" onClick={stay} className={barItemClassName}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div
          data-slot="mega-menu-utilities"
          className="order-2 ml-auto flex items-center lg:order-3"
        >
          <SearchSheet store={store} />
          <AccountLink className="max-sm:hidden" />
          <CartLink count={cartCount} />
        </div>
      </div>

      {/* Dims the page under an open panel; a press on it closes the menu. */}
      <div
        aria-hidden
        data-open={anyOpen || undefined}
        onClick={menu.close}
        className="pointer-events-none absolute inset-x-0 top-full h-svh bg-black/30 opacity-0 transition-opacity duration-300 motion-reduce:transition-none data-open:pointer-events-auto data-open:opacity-100"
      />
    </header>
  )
}

/* Preview stage: a hero and some page under the header for the panel to cover. */
export function MegaMenuPage({
  hint,
  hero,
  heroAlt,
  title,
  children,
}: {
  hint: string
  hero?: StoreImageData
  heroAlt?: string
  title: string
  children: React.ReactNode
}) {
  return (
    <>
      {children}
      <PreviewHint className="mt-4">{hint}</PreviewHint>
      <section
        aria-label={title}
        className="mx-auto w-full max-w-7xl px-4 pt-4 md:px-8"
      >
        <div className="relative h-[min(56svh,480px)] overflow-hidden rounded-lg">
          {hero ? (
            <StoreImage image={hero} sizes="100vw" alt={heroAlt} priority />
          ) : null}
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent"
          />
          <h1 className="absolute bottom-0 left-0 max-w-xl p-6 font-serif text-4xl leading-[1.05] text-white md:p-10 md:text-5xl">
            {title}
          </h1>
        </div>
      </section>
      <PageFiller rows={2} />
    </>
  )
}
