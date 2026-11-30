"use client"

import * as React from "react"
import { ArrowUpRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { countLabel, DemoPage, stayOnPage } from "./demo-page"

const store = stores.tech
const collections = store.collections

/*
 * Two layouts from one list. With a fine pointer on a wide screen the names
 * drive a sticky preview beside them; everywhere else (touch, narrow) each
 * row carries its own thumbnail, because there is no hover to reveal one.
 */
const desktopOnly = "hidden lg:pointer-fine:block"
const touchOnly = "lg:pointer-fine:hidden"

function HoverListCollectionList() {
  const [active, setActive] = React.useState(0)
  const current = collections[active]

  return (
    <section
      data-slot="collection-list"
      aria-labelledby="collection-list-hover-title"
      className="mx-auto max-w-7xl px-4 pt-8 pb-12 md:px-8 md:pt-10 md:pb-16"
    >
      <div className="flex items-baseline justify-between gap-6 border-b pb-4">
        <h2
          id="collection-list-hover-title"
          className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase"
        >
          Departments
        </h2>
        <p className="text-xs text-muted-foreground tabular-nums">
          {countLabel(
            collections.reduce((total, item) => total + item.count, 0),
            "product",
            "products"
          )}
        </p>
      </div>

      <div className="lg:pointer-fine:grid lg:pointer-fine:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:pointer-fine:gap-16">
        <ul data-slot="collection-list-links">
          {collections.map((collection, index) => {
            const isActive = index === active
            return (
              <li key={collection.handle} className="border-b">
                <a
                  href="#"
                  onClick={stayOnPage}
                  // Hover and keyboard focus both choose the preview.
                  onPointerEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  data-active={isActive || undefined}
                  data-slot="collection-link"
                  className={cn(
                    "group/link flex items-center gap-4 rounded-sm py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring md:py-5",
                    // Only the desktop layout dims the names that are not
                    // previewed; on touch every row is equally live.
                    "transition-colors duration-200 lg:pointer-fine:text-muted-foreground lg:pointer-fine:data-active:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      touchOnly,
                      "relative block w-24 shrink-0 overflow-hidden rounded-md bg-muted sm:w-32"
                    )}
                  >
                    <StoreImage
                      image={collection.image}
                      ratio={4 / 3}
                      sizes="(min-width: 640px) 128px, 96px"
                      maxWidth={480}
                      alt=""
                    />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-xl leading-[1.05] font-semibold tracking-tight text-balance uppercase sm:text-4xl lg:text-5xl">
                      {collection.title}
                      {/*
                       * "06" rides on the last word like a catalogue
                       * number, however the name wraps.
                       */}
                      <sup className="ml-1.5 align-super text-[0.6875rem] font-medium tracking-normal tabular-nums sm:ml-2 sm:text-sm">
                        <span className="sr-only">, </span>
                        {String(collection.count).padStart(2, "0")}
                        <span className="sr-only"> products</span>
                      </sup>
                    </span>
                    <span
                      className={cn(
                        touchOnly,
                        "mt-1.5 line-clamp-2 text-sm text-muted-foreground"
                      )}
                    >
                      {collection.blurb}
                    </span>
                  </span>
                  <ArrowUpRightIcon
                    aria-hidden
                    className={cn(
                      "size-5 shrink-0 lg:size-8",
                      "ease-out-quint transition-[opacity,translate] duration-300",
                      "lg:pointer-fine:opacity-0 lg:pointer-fine:group-data-active/link:opacity-100",
                      "motion-safe:lg:pointer-fine:-translate-x-2 motion-safe:lg:pointer-fine:group-data-active/link:translate-x-0"
                    )}
                  />
                </a>
              </li>
            )
          })}
        </ul>

        {/*
         * Every photograph is stacked and only the previewed one is opaque, so
         * swapping is a cross-fade with nothing to load mid-hover. Decorative:
         * the link already names the collection.
         */}
        <div aria-hidden className={cn(desktopOnly, "pt-6")}>
          <div className="sticky top-6">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
              {collections.map((collection, index) => (
                <StoreImage
                  key={collection.handle}
                  image={collection.image}
                  sizes="416px"
                  maxWidth={1080}
                  alt=""
                  data-slot="collection-list-preview"
                  data-active={index === active || undefined}
                  className={cn(
                    "ease-out-quint absolute inset-0 opacity-0 transition-[opacity,scale] duration-500 data-active:opacity-100",
                    "motion-safe:scale-104 motion-safe:data-active:scale-100"
                  )}
                />
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              {current?.blurb}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage store={store} hint="Hover or tab through the names.">
      <HoverListCollectionList />
    </DemoPage>
  )
}
