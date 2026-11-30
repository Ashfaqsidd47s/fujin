"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  BookOpenIcon,
  SearchIcon,
  ShoppingBagIcon,
  XIcon,
} from "lucide-react"
import { motion } from "motion/react"

import type { Collection, Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/registry/fujin/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/fujin/ui/tabs"

import { foodIndex, foodPopular } from "./content"
import {
  resultCount,
  type ContentEntry,
  type SearchResults,
} from "./search-index"
import {
  chipClassName,
  Highlight,
  NoResults,
  OpenedNotice,
  ProductRowContent,
  RowsSkeleton,
  SearchStatus,
  useOpenedNotice,
} from "./search-parts"
import { useListbox } from "./use-listbox"
import { usePredictiveSearch } from "./use-predictive-search"

const index = foodIndex
const store = index.store
const guides = index.content
  .filter((entry) => entry.kind === "article")
  .slice(0, 3)

type TabId = "products" | "collections" | "articles"

const tabLabels: Record<TabId, string> = {
  products: "Products",
  collections: "Collections",
  articles: "Articles",
}

type Entry =
  | { id: string; kind: "product"; product: Product }
  | { id: string; kind: "collection"; collection: Collection }
  | { id: string; kind: "article"; article: ContentEntry }
  | { id: string; kind: "all" }

function counts(results: SearchResults | null): Record<TabId, number> {
  return {
    products: results?.products.length ?? 0,
    collections: results?.collections.length ?? 0,
    articles: results?.content.length ?? 0,
  }
}

const optionClassName =
  "flex cursor-pointer items-center gap-3 rounded-md px-2 transition-colors data-highlighted:bg-accent"

function ArticleRow({
  article,
  term,
}: {
  article: ContentEntry
  term: string
}) {
  return (
    <>
      <span className="flex size-14 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <BookOpenIcon aria-hidden className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm">
          <Highlight text={article.title} term={term} />
        </span>
        <span className="line-clamp-1 text-xs text-muted-foreground">
          {article.excerpt}
        </span>
      </span>
      <span className="shrink-0 text-xs text-muted-foreground">
        {article.meta ?? "Page"}
      </span>
    </>
  )
}

function TabbedSearch({ onOpened }: { onOpened: (message: string) => void }) {
  const baseId = React.useId()
  const optionId = (key: string) => `${baseId}-${key}`
  const listboxId = `${baseId}-listbox`
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [tab, setTab] = React.useState<TabId>("products")

  const search = usePredictiveSearch(index, query, {
    limits: { products: 12, suggestions: 5, collections: 5, content: 8 },
  })
  const shown = search.results ?? (search.loading ? search.previous : null)
  const empty = search.term === ""
  const tally = counts(shown)

  const entries: Entry[] = []
  if (empty) {
    for (const article of guides)
      entries.push({
        id: optionId(`a-${article.id}`),
        kind: "article",
        article,
      })
  } else if (shown && resultCount(shown) > 0) {
    if (tab === "products")
      for (const product of shown.products)
        entries.push({
          id: optionId(`p-${product.id}`),
          kind: "product",
          product,
        })
    if (tab === "collections")
      for (const collection of shown.collections)
        entries.push({
          id: optionId(`c-${collection.handle}`),
          kind: "collection",
          collection,
        })
    if (tab === "articles")
      for (const article of shown.content)
        entries.push({
          id: optionId(`a-${article.id}`),
          kind: "article",
          article,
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
    if (entry.kind === "all") return submit()
    setOpen(false)
    onOpened(
      entry.kind === "product"
        ? `Opening ${entry.product.title}`
        : entry.kind === "collection"
          ? `Opening the ${entry.collection.title} collection`
          : `Opening “${entry.article.title}”`
    )
  }

  const listbox = useListbox({
    ids: entries.map((entry) => entry.id),
    onOpen: openEntry,
    onSubmit: submit,
  })

  const chips = empty ? foodPopular : (shown?.suggestions ?? [])
  // A tab with nothing in it points at one that has something.
  const elsewhere = (Object.keys(tabLabels) as TabId[]).find(
    (id) => id !== tab && tally[id] > 0
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="flex h-11 w-full max-w-md cursor-pointer items-center gap-2.5 rounded-full border bg-muted/40 px-4 text-left text-sm text-muted-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
        <SearchIcon aria-hidden className="size-4.5 shrink-0" />
        <span className="truncate">
          {query ? (
            <span className="text-foreground">{query}</span>
          ) : (
            "Search coffee, tea and brew guides"
          )}
        </span>
      </DialogTrigger>

      <DialogContent
        data-slot="predictive-search"
        showCloseButton={false}
        initialFocus={inputRef}
        className={cn(
          "flex flex-col gap-0 overflow-hidden p-0",
          // Phones: the whole screen, with the keyboard below it.
          "max-sm:inset-0 max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-none max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:border-0",
          // Larger screens: a tall card near the top, so results have room.
          "sm:top-[8vh] sm:h-[min(40rem,84dvh)] sm:max-w-2xl sm:translate-y-0"
        )}
      >
        <DialogTitle className="sr-only">Search {store.name}</DialogTitle>
        <DialogDescription className="sr-only">
          Results appear as you type, sorted into products, collections and
          articles.
        </DialogDescription>

        <div className="flex shrink-0 items-center gap-2 border-b px-4">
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
            placeholder="Search coffee, tea and brew guides"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={listbox.onKeyDown}
            className="h-16 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => runQuery("")}
            >
              <XIcon aria-hidden className="size-4" />
            </button>
          ) : null}
          <DialogClose className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-md px-2.5 text-sm transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:border sm:text-xs sm:text-muted-foreground">
            {/* Phones have no Escape key: the iOS-style Cancel instead. */}
            <span className="sm:hidden">Cancel</span>
            <span className="max-sm:hidden">Esc</span>
            <span className="sr-only">, close search</span>
          </DialogClose>
        </div>

        <SearchStatus results={search.results} />

        {chips.length > 0 ? (
          <div
            role="group"
            aria-label={empty ? "Popular searches" : "Suggested searches"}
            className="flex shrink-0 [scrollbar-width:none] items-center gap-2 overflow-x-auto border-b px-4 py-3"
          >
            <span className="shrink-0 text-xs text-muted-foreground">
              {empty ? "Popular" : "Try"}
            </span>
            {chips.map((text) => (
              <button
                key={text}
                type="button"
                className={cn(chipClassName, "shrink-0")}
                onClick={() => runQuery(text)}
              >
                “{text}”
              </button>
            ))}
          </div>
        ) : null}

        <div className="flex min-h-0 flex-1 flex-col">
          {empty ? (
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
              <div
                id={listboxId}
                role="listbox"
                aria-label="Brew guides"
                onMouseDown={(event) => event.preventDefault()}
              >
                <div role="group" aria-labelledby={`${baseId}-guides`}>
                  <div
                    id={`${baseId}-guides`}
                    role="presentation"
                    className="px-2 pb-2 text-xs font-medium tracking-widest text-muted-foreground uppercase"
                  >
                    Start with a guide
                  </div>
                  {guides.map((article) => (
                    <div
                      key={article.id}
                      {...listbox.optionProps(optionId(`a-${article.id}`))}
                      onClick={() => openEntry(optionId(`a-${article.id}`))}
                      className={cn(optionClassName, "py-1.5")}
                    >
                      <ArticleRow article={article} term="" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : !shown ? (
            <div className="p-5">
              <RowsSkeleton rows={4} />
            </div>
          ) : resultCount(shown) === 0 ? (
            <NoResults
              results={shown}
              fallback={index.fallback}
              onSearch={runQuery}
              className={cn("p-5", search.loading && "opacity-60")}
            />
          ) : (
            <Tabs
              value={tab}
              onValueChange={(value) => setTab(value as TabId)}
              className={cn(
                "min-h-0 flex-1 gap-0 transition-opacity duration-150",
                search.loading && "opacity-60"
              )}
            >
              <TabsList
                variant="line"
                indicator
                aria-label="Result types"
                className="w-full shrink-0 justify-start gap-4 px-4"
              >
                {(Object.keys(tabLabels) as TabId[]).map((id) => (
                  <TabsTrigger
                    key={id}
                    value={id}
                    className="h-11 px-1 data-[active]:font-medium"
                  >
                    {tabLabels[id]}
                    <span className="text-muted-foreground tabular-nums">
                      ({tally[id]})
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {(Object.keys(tabLabels) as TabId[]).map((panel) => (
                <TabsContent
                  key={panel}
                  value={panel}
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 focus-visible:ring-inset"
                >
                  {panel !== tab ? null : (
                    <motion.div
                      key={tab}
                      id={listboxId}
                      role="listbox"
                      aria-label={tabLabels[tab]}
                      aria-busy={search.loading || undefined}
                      onMouseDown={(event) => event.preventDefault()}
                      // Switching tabs cross-fades the list (150ms).
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: duration.fast, ease: ease.out }}
                    >
                      {tally[tab] === 0 ? (
                        <div className="flex flex-col items-start gap-3 px-2 py-4 text-sm">
                          <p className="text-muted-foreground">
                            No {tabLabels[tab].toLowerCase()} for “{shown.term}
                            ”.
                          </p>
                          {elsewhere ? (
                            <button
                              type="button"
                              className={chipClassName}
                              onClick={() => setTab(elsewhere)}
                            >
                              See {tally[elsewhere]}{" "}
                              {tabLabels[elsewhere].toLowerCase()}
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                      {tab === "products"
                        ? shown.products.map((product) => (
                            <div
                              key={product.id}
                              {...listbox.optionProps(
                                optionId(`p-${product.id}`)
                              )}
                              onClick={() =>
                                openEntry(optionId(`p-${product.id}`))
                              }
                              className={cn(optionClassName, "py-1.5")}
                            >
                              <ProductRowContent
                                product={product}
                                term={shown.term}
                              />
                            </div>
                          ))
                        : null}
                      {tab === "collections"
                        ? shown.collections.map((collection) => (
                            <div
                              key={collection.handle}
                              {...listbox.optionProps(
                                optionId(`c-${collection.handle}`)
                              )}
                              onClick={() =>
                                openEntry(optionId(`c-${collection.handle}`))
                              }
                              className={cn(optionClassName, "py-1.5")}
                            >
                              <span className="size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                                <StoreImage
                                  image={collection.image}
                                  ratio={1}
                                  sizes="56px"
                                  maxWidth={320}
                                  alt=""
                                />
                              </span>
                              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="truncate text-sm">
                                  <Highlight
                                    text={collection.title}
                                    term={shown.term}
                                  />
                                </span>
                                <span className="truncate text-xs text-muted-foreground">
                                  {collection.blurb}
                                </span>
                              </span>
                              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                                {collection.count} products
                              </span>
                            </div>
                          ))
                        : null}
                      {tab === "articles"
                        ? shown.content.map((article) => (
                            <div
                              key={article.id}
                              {...listbox.optionProps(
                                optionId(`a-${article.id}`)
                              )}
                              onClick={() =>
                                openEntry(optionId(`a-${article.id}`))
                              }
                              className={cn(optionClassName, "py-1.5")}
                            >
                              <ArticleRow article={article} term={shown.term} />
                            </div>
                          ))
                        : null}
                      <div
                        {...listbox.optionProps(optionId("all"))}
                        onClick={() => openEntry(optionId("all"))}
                        className={cn(
                          optionClassName,
                          "mt-2 min-h-11 justify-between rounded-t-none border-t text-sm font-medium"
                        )}
                      >
                        View all results for “{shown.term}”
                        <ArrowRightIcon aria-hidden className="size-4" />
                      </div>
                    </motion.div>
                  )}
                </TabsContent>
              ))}
            </Tabs>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function Preview() {
  const [notice, setNotice] = useOpenedNotice()

  return (
    <div className="min-h-svh">
      <header className="border-b bg-background">
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 px-4 py-3 md:grid-cols-[auto_1fr_auto] md:px-8">
          <span className="font-serif text-2xl tracking-tight">
            {store.name}
          </span>
          <div className="col-span-2 row-start-2 flex justify-center md:col-span-1 md:col-start-2 md:row-start-1">
            <TabbedSearch onOpened={setNotice} />
          </div>
          <span aria-hidden className="flex justify-end text-muted-foreground">
            <ShoppingBagIcon className="size-5" />
          </span>
        </div>
      </header>
      <PreviewHint className="mt-6 max-w-[calc(100%-2rem)]">
        Open search and type “espresso”: results split into Products,
        Collections and Articles, each with its count.
      </PreviewHint>
      <PageFiller rows={2} />
      <OpenedNotice message={notice} />
    </div>
  )
}
