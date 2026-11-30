"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  SearchIcon,
  ShoppingBagIcon,
  TrendingUpIcon,
  XIcon,
} from "lucide-react"
import { motion } from "motion/react"

import type { Collection, Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/registry/fujin/ui/skeleton"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import { homeIndex, homeTrending, productsByIds } from "./content"
import { resultCount } from "./search-index"
import {
  chipClassName,
  Completion,
  Highlight,
  NoResults,
  OpenedNotice,
  SearchStatus,
  useOpenedNotice,
} from "./search-parts"
import { useListbox } from "./use-listbox"
import { usePredictiveSearch } from "./use-predictive-search"

const index = homeIndex
const store = index.store
const popularProducts = productsByIds(store.products, [
  "home-arlo-boucle-lounge-chair",
  "home-column-table-lamp",
  "home-round-jute-rug",
  "home-paper-clay-vessels",
])
const popularCollections = store.collections.slice(0, 4)

type Entry =
  | { id: string; kind: "suggestion"; text: string }
  | { id: string; kind: "product"; product: Product }
  | { id: string; kind: "collection"; collection: Collection }
  | { id: string; kind: "all" }

/*
 * The panel drops from the top edge (400ms, ease-out-quint) and goes back up
 * faster (250ms, ease-in-quart). The Sheet removes the travel under reduced
 * motion.
 */
const panelMotion =
  "duration-400 ease-out-quint data-[ending-style]:duration-250 data-[ending-style]:ease-in-quart"

const groupLabelClassName =
  "pb-3 text-xs font-medium tracking-widest text-muted-foreground uppercase"

const highlightRing =
  "data-highlighted:ring-2 data-highlighted:ring-ring data-highlighted:ring-offset-2 data-highlighted:ring-offset-background"

function ProductTile({ product, term }: { product: Product; term: string }) {
  const image = product.images[0]
  return (
    <>
      <span className="block aspect-4/5 overflow-hidden rounded-md bg-muted">
        {image ? (
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes="(min-width: 1024px) 200px, (min-width: 768px) 25vw, 45vw"
            maxWidth={640}
            alt=""
            className="ease-out-quint transition-transform duration-500 group-data-highlighted:scale-[1.03] motion-reduce:transition-none"
          />
        ) : null}
      </span>
      <span className="flex flex-col gap-0.5 pt-2.5">
        <span className="text-sm leading-snug">
          <Highlight text={product.title} term={term} />
        </span>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="text-sm text-muted-foreground"
        />
      </span>
    </>
  )
}

function OverlaySearch({ onOpened }: { onOpened: (message: string) => void }) {
  const baseId = React.useId()
  const optionId = (key: string) => `${baseId}-${key}`
  const listboxId = `${baseId}-listbox`
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [open, setOpen] = React.useState(false)
  // Kept when the panel closes, so reopening shows what was typed.
  const [query, setQuery] = React.useState("")

  const search = usePredictiveSearch(index, query, {
    limits: { products: 8, suggestions: 4, collections: 3, content: 0 },
  })
  const shown = search.results ?? (search.loading ? search.previous : null)
  const empty = search.term === ""

  const entries: Entry[] = []
  if (empty) {
    for (const text of homeTrending)
      entries.push({ id: optionId(`s-${text}`), kind: "suggestion", text })
    for (const product of popularProducts)
      entries.push({
        id: optionId(`p-${product.id}`),
        kind: "product",
        product,
      })
    for (const collection of popularCollections)
      entries.push({
        id: optionId(`c-${collection.handle}`),
        kind: "collection",
        collection,
      })
  } else if (shown && resultCount(shown) > 0) {
    for (const text of shown.suggestions)
      entries.push({ id: optionId(`s-${text}`), kind: "suggestion", text })
    for (const product of shown.products)
      entries.push({
        id: optionId(`p-${product.id}`),
        kind: "product",
        product,
      })
    for (const collection of shown.collections)
      entries.push({
        id: optionId(`c-${collection.handle}`),
        kind: "collection",
        collection,
      })
    entries.push({ id: optionId("all"), kind: "all" })
  }

  const runQuery = (next: string) => {
    setQuery(next)
    inputRef.current?.focus()
  }

  const submit = () => {
    if (!search.term) return
    setOpen(false)
    onOpened(`Search results for “${search.term}”`)
  }

  const openEntry = (id: string) => {
    const entry = entries.find((item) => item.id === id)
    if (!entry) return
    if (entry.kind === "suggestion") return runQuery(entry.text)
    if (entry.kind === "all") return submit()
    setOpen(false)
    onOpened(
      entry.kind === "product"
        ? `Opening ${entry.product.title}`
        : `Opening the ${entry.collection.title} collection`
    )
  }

  const listbox = useListbox({
    ids: entries.map((entry) => entry.id),
    onOpen: openEntry,
    onSubmit: submit,
  })

  // A fresh set of results enters with a short stagger; keyed on the term so
  // dimmed, stale results do not replay it.
  const tileMotion = (position: number) => ({
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: duration.base,
      ease: ease.out,
      delay: Math.min(position, 7) * 0.03,
    },
  })

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Search"
        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring md:border md:pr-5 md:pl-4"
      >
        <SearchIcon aria-hidden className="size-4.5" />
        <span aria-hidden className="hidden text-muted-foreground md:inline">
          Search
        </span>
      </SheetTrigger>

      <SheetContent
        data-slot="predictive-search"
        side="top"
        showCloseButton={false}
        initialFocus={inputRef}
        className={cn(panelMotion, "gap-0 overflow-hidden")}
      >
        <SheetTitle className="sr-only">Search {store.name}</SheetTitle>
        <SheetDescription className="sr-only">
          Results appear as you type. Use the arrow keys to move through them.
        </SheetDescription>

        <div className="mx-auto flex w-full max-w-6xl shrink-0 items-center gap-3 border-b px-4 md:px-8">
          <SearchIcon
            aria-hidden
            className="size-5 shrink-0 text-muted-foreground"
          />
          <label htmlFor={`${baseId}-input`} className="sr-only">
            Search {store.name}
          </label>
          <input
            ref={inputRef}
            id={`${baseId}-input`}
            type="text"
            inputMode="search"
            role="combobox"
            aria-expanded
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={listbox.activeId ?? undefined}
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Search sofas, lamps, rugs"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={listbox.onKeyDown}
            className="h-16 min-w-0 flex-1 bg-transparent font-serif text-xl outline-none placeholder:text-muted-foreground md:h-20 md:text-3xl"
          />
          {query ? (
            <button
              type="button"
              className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full px-3 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => runQuery("")}
            >
              Clear
            </button>
          ) : null}
          <SheetClose
            aria-label="Close search"
            className="-mr-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <XIcon aria-hidden className="size-5" />
          </SheetClose>
        </div>

        <SearchStatus results={search.results} />

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div
            id={listboxId}
            // Only a listbox while it holds options: the no-results state has
            // real buttons, which a listbox may not contain.
            role={entries.length > 0 ? "listbox" : undefined}
            aria-label={entries.length > 0 ? "Search suggestions" : undefined}
            onMouseDown={(event) => event.preventDefault()}
            className="mx-auto w-full max-w-6xl px-4 pt-6 pb-8 md:px-8"
          >
            {empty ? (
              <div className="grid gap-8 md:grid-cols-[12rem_1fr] lg:grid-cols-[12rem_1fr_16rem] lg:gap-10">
                <div role="group" aria-labelledby={`${baseId}-trending`}>
                  <div
                    id={`${baseId}-trending`}
                    role="presentation"
                    className={groupLabelClassName}
                  >
                    Trending
                  </div>
                  <div className="flex flex-wrap gap-2 md:flex-col md:gap-0">
                    {homeTrending.map((text) => (
                      <div
                        key={text}
                        {...listbox.optionProps(optionId(`s-${text}`))}
                        onClick={() => openEntry(optionId(`s-${text}`))}
                        className={cn(
                          chipClassName,
                          "data-highlighted:bg-accent md:h-10 md:rounded-md md:border-0 md:px-2"
                        )}
                      >
                        <TrendingUpIcon
                          aria-hidden
                          className="mr-2 hidden size-4 text-muted-foreground md:block"
                        />
                        {text}
                      </div>
                    ))}
                  </div>
                </div>

                <div role="group" aria-labelledby={`${baseId}-popular`}>
                  <div
                    id={`${baseId}-popular`}
                    role="presentation"
                    className={groupLabelClassName}
                  >
                    Popular right now
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
                    {popularProducts.map((product) => (
                      <div
                        key={product.id}
                        {...listbox.optionProps(optionId(`p-${product.id}`))}
                        onClick={() => openEntry(optionId(`p-${product.id}`))}
                        className={cn(
                          "group cursor-pointer rounded-md",
                          highlightRing
                        )}
                      >
                        <ProductTile product={product} term="" />
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  role="group"
                  aria-labelledby={`${baseId}-collections`}
                  className="md:col-span-2 lg:col-span-1"
                >
                  <div
                    id={`${baseId}-collections`}
                    role="presentation"
                    className={groupLabelClassName}
                  >
                    Popular collections
                  </div>
                  <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                    {popularCollections.map((collection) => (
                      <div
                        key={collection.handle}
                        {...listbox.optionProps(
                          optionId(`c-${collection.handle}`)
                        )}
                        onClick={() =>
                          openEntry(optionId(`c-${collection.handle}`))
                        }
                        className="flex min-h-14 cursor-pointer items-center gap-3 rounded-md p-1.5 transition-colors data-highlighted:bg-accent"
                      >
                        <span className="size-11 shrink-0 overflow-hidden rounded-md bg-muted">
                          <StoreImage
                            image={collection.image}
                            ratio={1}
                            sizes="44px"
                            maxWidth={320}
                            alt=""
                          />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm">
                          {collection.title}
                        </span>
                        <ArrowRightIcon
                          aria-hidden
                          className="mr-1 hidden size-4 text-muted-foreground sm:block"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : !shown ? (
              <div
                data-slot="predictive-search-skeleton"
                aria-hidden
                className="flex flex-col gap-6"
              >
                <div className="flex gap-2">
                  {Array.from({ length: 3 }, (_, item) => (
                    <Skeleton key={item} className="h-9 w-28 rounded-full" />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {Array.from({ length: 4 }, (_, item) => (
                    <div key={item} className="flex flex-col gap-2.5">
                      <Skeleton className="aspect-4/5" />
                      <Skeleton className="h-3.5 w-3/4" />
                      <Skeleton className="h-3.5 w-1/4" />
                    </div>
                  ))}
                </div>
              </div>
            ) : resultCount(shown) === 0 ? (
              <NoResults
                results={shown}
                fallback={index.fallback}
                onSearch={runQuery}
                className={cn("py-4", search.loading && "opacity-60")}
              />
            ) : (
              <div
                key={shown.term}
                aria-busy={search.loading || undefined}
                className={cn(
                  "flex flex-col gap-8 transition-opacity duration-150",
                  search.loading && "opacity-60"
                )}
              >
                {shown.suggestions.length > 0 ? (
                  <div
                    role="group"
                    aria-labelledby={`${baseId}-suggestions`}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <div
                      id={`${baseId}-suggestions`}
                      role="presentation"
                      className="sr-only"
                    >
                      Suggestions
                    </div>
                    {shown.suggestions.map((text) => (
                      <div
                        key={text}
                        {...listbox.optionProps(optionId(`s-${text}`))}
                        onClick={() => openEntry(optionId(`s-${text}`))}
                        className={cn(
                          chipClassName,
                          "data-highlighted:bg-accent"
                        )}
                      >
                        <SearchIcon
                          aria-hidden
                          className="mr-1.5 size-3.5 text-muted-foreground"
                        />
                        <Completion text={text} term={shown.term} />
                      </div>
                    ))}
                  </div>
                ) : null}

                {shown.products.length > 0 ? (
                  <div role="group" aria-labelledby={`${baseId}-products`}>
                    <div
                      id={`${baseId}-products`}
                      role="presentation"
                      className={groupLabelClassName}
                    >
                      Products
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
                      {shown.products.map((product, position) => (
                        <motion.div
                          key={product.id}
                          {...tileMotion(position)}
                          {...listbox.optionProps(optionId(`p-${product.id}`))}
                          onClick={() => openEntry(optionId(`p-${product.id}`))}
                          className={cn(
                            "group cursor-pointer rounded-md",
                            highlightRing
                          )}
                        >
                          <ProductTile product={product} term={shown.term} />
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {shown.collections.length > 0 ? (
                  <div
                    role="group"
                    aria-labelledby={`${baseId}-result-collections`}
                  >
                    <div
                      id={`${baseId}-result-collections`}
                      role="presentation"
                      className={groupLabelClassName}
                    >
                      Collections
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {shown.collections.map((collection) => (
                        <div
                          key={collection.handle}
                          {...listbox.optionProps(
                            optionId(`c-${collection.handle}`)
                          )}
                          onClick={() =>
                            openEntry(optionId(`c-${collection.handle}`))
                          }
                          className="flex min-h-14 cursor-pointer items-center gap-3 rounded-md border p-1.5 transition-colors data-highlighted:bg-accent"
                        >
                          <span className="size-11 shrink-0 overflow-hidden rounded-md bg-muted">
                            <StoreImage
                              image={collection.image}
                              ratio={1}
                              sizes="44px"
                              maxWidth={320}
                              alt=""
                            />
                          </span>
                          <span className="min-w-0 flex-1 truncate text-sm">
                            <Highlight
                              text={collection.title}
                              term={shown.term}
                            />
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div
                  {...listbox.optionProps(optionId("all"))}
                  onClick={() => openEntry(optionId("all"))}
                  className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 self-start rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground data-highlighted:ring-2 data-highlighted:ring-ring data-highlighted:ring-offset-2 data-highlighted:ring-offset-background"
                >
                  View all results for “{shown.term}”
                  <ArrowRightIcon aria-hidden className="size-4" />
                </div>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default function Preview() {
  const [notice, setNotice] = useOpenedNotice()

  return (
    <div className="min-h-svh">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 md:px-8">
          <span className="font-serif text-2xl tracking-tight">
            {store.name}
          </span>
          <nav
            aria-hidden
            className="hidden flex-1 justify-center gap-7 text-sm text-muted-foreground lg:flex"
          >
            {store.collections.map((collection) => (
              <span key={collection.handle}>{collection.title}</span>
            ))}
          </nav>
          <div className="-mr-2 flex items-center gap-2">
            <OverlaySearch onOpened={setNotice} />
            <span
              aria-hidden
              className="inline-flex size-11 items-center justify-center text-muted-foreground"
            >
              <ShoppingBagIcon className="size-5" />
            </span>
          </div>
        </div>
      </header>
      <PreviewHint className="mt-6 max-w-[calc(100%-2rem)]">
        Open Search: trending searches, popular products and collections are
        there before you type. Then try “oak” or “boucle”.
      </PreviewHint>
      <PageFiller rows={2} />
      <OpenedNotice message={notice} />
    </div>
  )
}
