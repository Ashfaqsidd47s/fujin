"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  ClockIcon,
  FileTextIcon,
  SearchIcon,
  ShoppingBagIcon,
  XIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { cn } from "@/lib/utils"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import { fashionIndex, productsByIds } from "./content"
import { resultCount, toTerm } from "./search-index"
import {
  chipClassName,
  Completion,
  Highlight,
  NoResults,
  OpenedNotice,
  ProductRowContent,
  RowsSkeleton,
  SearchStatus,
  Thumb,
  useOpenedNotice,
} from "./search-parts"
import { useListbox } from "./use-listbox"
import { usePredictiveSearch } from "./use-predictive-search"

const index = fashionIndex
const store = index.store
const MAX_RECENT = 5

const initialRecent = ["wrap coat", "linen", "chelsea boots"]
const initialViewed = productsByIds(store.products, [
  "lo-lumen-mohair-crewneck",
  "lo-vela-top-handle-bag",
  "lo-holt-chelsea-boot",
  "lo-sora-linen-smock-dress",
])

type Entry =
  | { id: string; kind: "recent"; text: string }
  | { id: string; kind: "viewed"; product: Product }
  | { id: string; kind: "suggestion"; text: string }
  | { id: string; kind: "product"; product: Product }
  | { id: string; kind: "page"; title: string }
  | { id: string; kind: "all" }

const drawerMotion =
  "duration-400 ease-out-quint data-[ending-style]:duration-250 data-[ending-style]:ease-in-quart"

const optionClassName =
  "flex cursor-pointer items-center gap-3 rounded-md px-2 transition-colors data-highlighted:bg-accent"

const groupLabelClassName =
  "text-xs font-medium tracking-widest text-muted-foreground uppercase"

const textButtonClassName =
  "inline-flex min-h-6 cursor-pointer items-center rounded-sm text-xs text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"

/*
 * Rows that leave fade first, then close their height, so the rows below
 * slide up instead of jumping (Horizon animates cleared recently viewed
 * items out the same way).
 */
const collapse = {
  initial: false as const,
  animate: { opacity: 1, height: "auto" },
  exit: {
    opacity: 0,
    height: 0,
    transition: {
      opacity: { duration: duration.fast, ease: ease.in },
      height: { duration: duration.base, ease: ease.inOut, delay: 0.1 },
    },
  },
}

function DrawerSearch({ onOpened }: { onOpened: (message: string) => void }) {
  const baseId = React.useId()
  const optionId = (key: string) => `${baseId}-${key}`
  const listboxId = `${baseId}-listbox`
  const hintId = `${baseId}-hint`
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [recent, setRecent] = React.useState(initialRecent)
  const [viewed, setViewed] = React.useState(initialViewed)
  const [removal, setRemoval] = React.useState("")

  const search = usePredictiveSearch(index, query, {
    limits: { products: 6, suggestions: 4, collections: 0, content: 2 },
  })
  const shown = search.results ?? (search.loading ? search.previous : null)
  const empty = search.term === ""

  const entries: Entry[] = []
  if (empty) {
    for (const text of recent)
      entries.push({ id: optionId(`r-${text}`), kind: "recent", text })
    for (const product of viewed)
      entries.push({ id: optionId(`v-${product.id}`), kind: "viewed", product })
  } else if (shown && resultCount(shown) > 0) {
    for (const text of shown.suggestions)
      entries.push({ id: optionId(`s-${text}`), kind: "suggestion", text })
    for (const product of shown.products)
      entries.push({
        id: optionId(`p-${product.id}`),
        kind: "product",
        product,
      })
    for (const page of shown.content)
      entries.push({
        id: optionId(`g-${page.id}`),
        kind: "page",
        title: page.title,
      })
    entries.push({ id: optionId("all"), kind: "all" })
  }

  const remember = (text: string) => {
    const term = toTerm(text).toLowerCase()
    if (!term) return
    setRecent((current) =>
      [term, ...current.filter((item) => item !== term)].slice(0, MAX_RECENT)
    )
  }

  const removeRecent = (text: string) => {
    setRecent((current) => current.filter((item) => item !== text))
    setRemoval(`Removed “${text}” from recent searches.`)
  }

  const runQuery = (next: string) => {
    setQuery(next)
    inputRef.current?.focus()
  }

  const submit = () => {
    if (!search.term) return
    remember(search.term)
    setOpen(false)
    onOpened(`Search results for “${search.term}”`)
  }

  const openProduct = (product: Product) => {
    setViewed((current) =>
      [product, ...current.filter((item) => item.id !== product.id)].slice(0, 4)
    )
    if (search.term) remember(search.term)
    setOpen(false)
    onOpened(`Opening ${product.title}`)
  }

  const openEntry = (id: string) => {
    const entry = entries.find((item) => item.id === id)
    if (!entry) return
    if (entry.kind === "recent" || entry.kind === "suggestion") {
      remember(entry.text)
      return runQuery(entry.text)
    }
    if (entry.kind === "all") return submit()
    if (entry.kind === "page") {
      setOpen(false)
      return onOpened(`Opening “${entry.title}”`)
    }
    openProduct(entry.product)
  }

  const listbox = useListbox({
    ids: entries.map((entry) => entry.id),
    onOpen: openEntry,
    onSubmit: submit,
  })

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setRemoval("")
      }}
    >
      <SheetTrigger
        aria-label="Search"
        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        <SearchIcon aria-hidden className="size-5" />
      </SheetTrigger>

      <SheetContent
        data-slot="predictive-search"
        side="right"
        showCloseButton={false}
        initialFocus={inputRef}
        className={cn(drawerMotion, "w-full gap-0 overflow-hidden sm:max-w-md")}
      >
        <div className="flex shrink-0 flex-col gap-3 border-b px-5 pt-3 pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="font-serif text-xl font-normal">
              Search
            </SheetTitle>
            <SheetClose
              aria-label="Close search"
              className="-mr-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              <XIcon aria-hidden className="size-5" />
            </SheetClose>
          </div>
          <SheetDescription className="sr-only">
            Search {store.name}. Results appear as you type.
          </SheetDescription>
          <div className="relative">
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground"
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
              aria-describedby={empty && recent.length > 0 ? hintId : undefined}
              autoComplete="off"
              enterKeyHint="search"
              placeholder="Coats, linen, boots"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                // Delete removes a highlighted recent search, so the X
                // buttons are never the only way to do it.
                const entry = entries.find(
                  (item) => item.id === listbox.activeId
                )
                if (event.key === "Delete" && entry?.kind === "recent") {
                  event.preventDefault()
                  removeRecent(entry.text)
                  return
                }
                listbox.onKeyDown(event)
              }}
              className="h-12 w-full rounded-full border border-input bg-muted/40 pr-12 pl-10 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring dark:bg-input/30"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                className="absolute top-1/2 right-1.5 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => runQuery("")}
              >
                <XIcon aria-hidden className="size-4" />
              </button>
            ) : null}
          </div>
          <p id={hintId} className="sr-only">
            Press Delete to remove a highlighted recent search.
          </p>
        </div>

        <SearchStatus results={search.results} />
        <p role="status" className="sr-only">
          {removal}
        </p>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div
            id={listboxId}
            // Only a listbox while it holds options: the no-results state has
            // real buttons, which a listbox may not contain.
            role={entries.length > 0 ? "listbox" : undefined}
            aria-label={entries.length > 0 ? "Search suggestions" : undefined}
            onMouseDown={(event) => event.preventDefault()}
          >
            {empty ? (
              <div className="flex flex-col gap-6">
                {recent.length === 0 && viewed.length === 0 ? (
                  <div className="flex flex-col gap-3 px-2">
                    <p className="text-sm text-muted-foreground">
                      Your recent searches and the pieces you look at will
                      appear here.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {index.fallback.map((term) => (
                        <button
                          key={term}
                          type="button"
                          className={chipClassName}
                          onClick={() => runQuery(term)}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {recent.length > 0 ? (
                  <div role="group" aria-labelledby={`${baseId}-recent`}>
                    <div className="flex items-center justify-between px-2 pb-2">
                      <span
                        id={`${baseId}-recent`}
                        role="presentation"
                        className={groupLabelClassName}
                      >
                        Recent searches
                      </span>
                      <button
                        type="button"
                        className={textButtonClassName}
                        onClick={() => {
                          setRecent([])
                          setRemoval("Recent searches cleared.")
                          inputRef.current?.focus()
                        }}
                      >
                        Clear<span className="sr-only"> recent searches</span>
                      </button>
                    </div>
                    <AnimatePresence initial={false}>
                      {recent.map((text) => (
                        <motion.div
                          key={text}
                          {...collapse}
                          className="overflow-hidden"
                        >
                          <div
                            {...listbox.optionProps(optionId(`r-${text}`))}
                            onClick={() => openEntry(optionId(`r-${text}`))}
                            className={cn(
                              optionClassName,
                              "min-h-11 pr-1 text-sm"
                            )}
                          >
                            <ClockIcon
                              aria-hidden
                              className="size-4 shrink-0 text-muted-foreground"
                            />
                            <span className="flex-1 truncate">{text}</span>
                            {/*
                             * Pointer shortcut only: hidden from assistive tech
                             * and out of the tab order, because an option may
                             * not contain a control. Delete does the same.
                             */}
                            <span
                              aria-hidden
                              title={`Remove ${text}`}
                              className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                              onClick={(event) => {
                                event.stopPropagation()
                                removeRecent(text)
                              }}
                            >
                              <XIcon className="size-4" />
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                ) : null}

                {viewed.length > 0 ? (
                  <div role="group" aria-labelledby={`${baseId}-viewed`}>
                    <div className="flex items-center justify-between px-2 pb-2">
                      <span
                        id={`${baseId}-viewed`}
                        role="presentation"
                        className={groupLabelClassName}
                      >
                        Recently viewed
                      </span>
                      <button
                        type="button"
                        className={textButtonClassName}
                        onClick={() => {
                          setViewed([])
                          setRemoval("Recently viewed cleared.")
                          inputRef.current?.focus()
                        }}
                      >
                        Clear<span className="sr-only"> recently viewed</span>
                      </button>
                    </div>
                    <AnimatePresence initial={false}>
                      {viewed.map((product) => (
                        <motion.div
                          key={product.id}
                          {...collapse}
                          className="overflow-hidden"
                        >
                          <div
                            {...listbox.optionProps(
                              optionId(`v-${product.id}`)
                            )}
                            onClick={() =>
                              openEntry(optionId(`v-${product.id}`))
                            }
                            className={cn(optionClassName, "py-1.5")}
                          >
                            <Thumb product={product} className="size-14" />
                            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                              <span className="truncate text-sm">
                                {product.title}
                              </span>
                              <span className="truncate text-xs text-muted-foreground">
                                {product.type}
                              </span>
                            </span>
                            <Price
                              price={product.price}
                              compareAtPrice={product.compareAtPrice}
                              className="text-sm"
                            />
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                ) : null}
              </div>
            ) : !shown ? (
              <div className="px-2">
                <RowsSkeleton rows={4} />
              </div>
            ) : resultCount(shown) === 0 ? (
              <NoResults
                results={shown}
                fallback={index.fallback}
                onSearch={runQuery}
                className={cn("px-2", search.loading && "opacity-60")}
              />
            ) : (
              <div
                aria-busy={search.loading || undefined}
                className={cn(
                  "flex flex-col gap-5 transition-opacity duration-150",
                  search.loading && "opacity-60"
                )}
              >
                {shown.suggestions.length > 0 ? (
                  <div role="group" aria-labelledby={`${baseId}-suggestions`}>
                    <div
                      id={`${baseId}-suggestions`}
                      role="presentation"
                      className={cn(groupLabelClassName, "px-2 pb-1.5")}
                    >
                      Suggestions
                    </div>
                    {shown.suggestions.map((text) => (
                      <div
                        key={text}
                        {...listbox.optionProps(optionId(`s-${text}`))}
                        onClick={() => openEntry(optionId(`s-${text}`))}
                        className={cn(optionClassName, "min-h-10 text-sm")}
                      >
                        <SearchIcon
                          aria-hidden
                          className="size-4 shrink-0 text-muted-foreground"
                        />
                        <span className="flex-1 truncate">
                          <Completion text={text} term={shown.term} />
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}

                {shown.products.length > 0 ? (
                  <div role="group" aria-labelledby={`${baseId}-products`}>
                    <div
                      id={`${baseId}-products`}
                      role="presentation"
                      className={cn(groupLabelClassName, "px-2 pb-1.5")}
                    >
                      Products
                    </div>
                    {shown.products.map((product) => (
                      <div
                        key={product.id}
                        {...listbox.optionProps(optionId(`p-${product.id}`))}
                        onClick={() => openEntry(optionId(`p-${product.id}`))}
                        className={cn(optionClassName, "py-1.5")}
                      >
                        <ProductRowContent
                          product={product}
                          term={shown.term}
                        />
                      </div>
                    ))}
                  </div>
                ) : null}

                {shown.content.length > 0 ? (
                  <div role="group" aria-labelledby={`${baseId}-pages`}>
                    <div
                      id={`${baseId}-pages`}
                      role="presentation"
                      className={cn(groupLabelClassName, "px-2 pb-1.5")}
                    >
                      Pages
                    </div>
                    {shown.content.map((page) => (
                      <div
                        key={page.id}
                        {...listbox.optionProps(optionId(`g-${page.id}`))}
                        onClick={() => openEntry(optionId(`g-${page.id}`))}
                        className={cn(optionClassName, "min-h-12 text-sm")}
                      >
                        <FileTextIcon
                          aria-hidden
                          className="size-4 shrink-0 text-muted-foreground"
                        />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate">
                            <Highlight text={page.title} term={shown.term} />
                          </span>
                          <span className="truncate text-xs text-muted-foreground">
                            {page.excerpt}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div
                  {...listbox.optionProps(optionId("all"))}
                  onClick={() => openEntry(optionId("all"))}
                  className={cn(
                    optionClassName,
                    "min-h-11 justify-between rounded-t-none border-t pt-1 text-sm font-medium"
                  )}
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
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-4 md:px-8">
          <nav
            aria-hidden
            className="hidden gap-6 text-sm text-muted-foreground md:flex"
          >
            <span>Women</span>
            <span>Men</span>
            <span>Journal</span>
          </nav>
          <span className="col-start-2 font-serif text-2xl tracking-tight">
            {store.name}
          </span>
          <div className="col-start-3 -mr-2 flex items-center justify-end gap-1">
            <DrawerSearch onOpened={setNotice} />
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
        Open Search: recent searches and recently viewed pieces wait in the
        empty state. Remove one, then search for “coat”.
      </PreviewHint>
      <PageFiller rows={2} />
      <OpenedNotice message={notice} />
    </div>
  )
}
