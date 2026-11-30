"use client"

import * as React from "react"
import {
  ArrowUpRightIcon,
  CornerDownLeftIcon,
  FileTextIcon,
  LayersIcon,
  SearchIcon,
  ShoppingBagIcon,
  UserIcon,
  XIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/fujin/ui/select"

import { productsByIds, techIndex, techScopes } from "./content"
import { resultCount } from "./search-index"
import {
  Completion,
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

const index = techIndex
const store = index.store
const popular = ["wireless headphones", "mechanical keyboard", "desk lamp"]
const bestsellers = productsByIds(store.products, [
  "tech-h1-headphones",
  "tech-k65-keyboard",
  "tech-e1-earbuds",
])

const scopeItems = [
  { value: "all", label: "All" },
  ...techScopes.map((scope) => ({ value: scope.id, label: scope.label })),
]

type Entry =
  | { id: string; kind: "suggestion"; text: string }
  | { id: string; kind: "product"; title: string }
  | { id: string; kind: "collection"; title: string }
  | { id: string; kind: "page"; title: string }
  | { id: string; kind: "all" }

const optionClassName =
  "flex cursor-pointer items-center gap-3 rounded-md px-2 outline-none data-highlighted:bg-accent"

const groupLabelClassName =
  "px-2 pb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase"

function DropdownSearch({ onOpened }: { onOpened: (message: string) => void }) {
  const baseId = React.useId()
  const optionId = (key: string) => `${baseId}-${key}`
  const listboxId = `${baseId}-listbox`
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [query, setQuery] = React.useState("")
  const [scope, setScope] = React.useState("all")
  const [open, setOpen] = React.useState(false)

  const scopeIds = techScopes.find((item) => item.id === scope)?.ids
  const scopeLabel = scopeItems.find((item) => item.value === scope)?.label
  const search = usePredictiveSearch(index, query, {
    scope: scopeIds ? (product) => scopeIds.includes(product.id) : undefined,
    scopeKey: scope,
    limits: { products: 5, suggestions: 4, collections: 3, content: 2 },
  })
  // While the next answer is on its way, keep the last one on screen
  // (dimmed) rather than flashing a skeleton on every keystroke.
  const shown = search.results ?? (search.loading ? search.previous : null)
  const empty = search.term === ""

  const entries: Entry[] = []
  if (empty) {
    for (const text of popular)
      entries.push({ id: optionId(`s-${text}`), kind: "suggestion", text })
    for (const product of bestsellers)
      entries.push({
        id: optionId(`p-${product.id}`),
        kind: "product",
        title: product.title,
      })
  } else if (shown && resultCount(shown) > 0) {
    for (const text of shown.suggestions)
      entries.push({ id: optionId(`s-${text}`), kind: "suggestion", text })
    for (const product of shown.products)
      entries.push({
        id: optionId(`p-${product.id}`),
        kind: "product",
        title: product.title,
      })
    for (const collection of shown.collections)
      entries.push({
        id: optionId(`c-${collection.handle}`),
        kind: "collection",
        title: collection.title,
      })
    for (const page of shown.content)
      entries.push({
        id: optionId(`g-${page.id}`),
        kind: "page",
        title: page.title,
      })
    entries.push({ id: optionId("all"), kind: "all" })
  }

  const runQuery = (next: string) => {
    setQuery(next)
    setOpen(true)
    inputRef.current?.focus()
  }

  const submit = () => {
    if (!search.term) return
    setOpen(false)
    onOpened(
      `Search results for “${search.term}”${scope === "all" ? "" : ` in ${scopeLabel}`}`
    )
  }

  const openEntry = (id: string) => {
    const entry = entries.find((item) => item.id === id)
    if (!entry) return
    if (entry.kind === "suggestion") return runQuery(entry.text)
    if (entry.kind === "all") return submit()
    setOpen(false)
    onOpened(
      entry.kind === "product"
        ? `Opening ${entry.title}`
        : entry.kind === "collection"
          ? `Opening the ${entry.title} collection`
          : `Opening “${entry.title}”`
    )
  }

  const listbox = useListbox({
    ids: entries.map((entry) => entry.id),
    onOpen: openEntry,
    onSubmit: submit,
  })

  const option = (id: string, className: string, children: React.ReactNode) => (
    <div
      key={id}
      {...listbox.optionProps(id)}
      className={cn(optionClassName, className)}
      onClick={() => openEntry(id)}
    >
      {children}
    </div>
  )

  return (
    <div
      data-slot="predictive-search"
      className="relative w-full"
      onBlur={(event) => {
        const next = event.relatedTarget as Element | null
        // The scope menu renders in a portal; moving into it is not leaving.
        if (next && event.currentTarget.contains(next)) return
        if (next?.closest('[data-slot="select-content"]')) return
        setOpen(false)
      }}
    >
      <form
        role="search"
        className="flex h-11 w-full items-stretch rounded-lg border border-input bg-background shadow-xs transition-[box-shadow,border-color] has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring dark:bg-input/30"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <Select
          items={scopeItems}
          value={scope}
          onValueChange={(value) => {
            if (typeof value === "string") setScope(value)
          }}
        >
          <SelectTrigger
            aria-label="Search in"
            className="h-full max-w-28 min-w-0 shrink-0 rounded-none rounded-l-lg border-0 border-r bg-muted/50 pr-2.5 pl-3 shadow-none sm:max-w-44 dark:bg-muted/50"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className="min-w-48">
            {scopeItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <label htmlFor={`${baseId}-input`} className="sr-only">
          Search {store.name}
        </label>
        <input
          ref={inputRef}
          id={`${baseId}-input`}
          // A text field: a native search field clears itself on Escape,
          // which would fight the panel's own Escape handling.
          type="text"
          inputMode="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            open ? (listbox.activeId ?? undefined) : undefined
          }
          autoComplete="off"
          enterKeyHint="search"
          placeholder={
            scope === "all"
              ? "Search headphones, keyboards, lamps"
              : `Search ${scopeLabel}`
          }
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              // First Escape closes the panel, a second clears the field.
              if (open) setOpen(false)
              else setQuery("")
              return
            }
            if (
              !open &&
              (event.key === "ArrowDown" || event.key === "ArrowUp")
            ) {
              setOpen(true)
            }
            listbox.onKeyDown(event)
          }}
          className="min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground md:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            className="my-auto inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => runQuery("")}
          >
            <XIcon aria-hidden className="size-4" />
          </button>
        ) : null}
        <button
          type="submit"
          aria-label="Search"
          className="inline-flex w-11 shrink-0 cursor-pointer items-center justify-center rounded-r-lg text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          <SearchIcon aria-hidden className="size-4.5" />
        </button>
      </form>

      <SearchStatus results={open ? search.results : null} />

      <AnimatePresence>
        {open ? (
          <motion.div
            key="panel"
            data-slot="predictive-search-panel"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              transition: { duration: duration.fast, ease: ease.in },
            }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="absolute inset-x-0 top-full z-40 mt-2 max-h-[min(36rem,calc(100dvh-9rem))] overflow-y-auto overscroll-contain rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg"
          >
            {/* Pressing anywhere in the panel must not blur the field. */}
            <div
              id={listboxId}
              // Only a listbox while it holds options: the no-results state has
              // real buttons, which a listbox may not contain.
              role={entries.length > 0 ? "listbox" : undefined}
              aria-label={entries.length > 0 ? "Search suggestions" : undefined}
              onMouseDown={(event) => event.preventDefault()}
            >
              {empty ? (
                <div className="flex flex-col gap-4 md:grid md:grid-cols-[13rem_1fr] md:gap-6">
                  <div role="group" aria-labelledby={`${baseId}-popular`}>
                    <div
                      id={`${baseId}-popular`}
                      role="presentation"
                      className={groupLabelClassName}
                    >
                      Popular searches
                    </div>
                    {popular.map((text) =>
                      option(
                        optionId(`s-${text}`),
                        "min-h-10 text-sm",
                        <>
                          <SearchIcon
                            aria-hidden
                            className="size-4 text-muted-foreground"
                          />
                          <span className="flex-1">{text}</span>
                        </>
                      )
                    )}
                  </div>
                  <div role="group" aria-labelledby={`${baseId}-best`}>
                    <div
                      id={`${baseId}-best`}
                      role="presentation"
                      className={groupLabelClassName}
                    >
                      Bestsellers
                    </div>
                    {bestsellers.map((product) =>
                      option(
                        optionId(`p-${product.id}`),
                        "py-1.5",
                        <ProductRowContent product={product} term="" />
                      )
                    )}
                  </div>
                </div>
              ) : !shown ? (
                <div className="p-1">
                  <RowsSkeleton rows={3} />
                </div>
              ) : resultCount(shown) === 0 ? (
                <NoResults
                  results={shown}
                  fallback={index.fallback}
                  onSearch={runQuery}
                  className={cn("p-2", search.loading && "opacity-60")}
                />
              ) : (
                <div
                  aria-busy={search.loading || undefined}
                  className={cn(
                    "flex flex-col gap-4 transition-opacity duration-150 md:grid md:grid-cols-[13rem_1fr] md:grid-rows-[auto_1fr] md:gap-x-6",
                    search.loading && "opacity-60"
                  )}
                >
                  {shown.suggestions.length > 0 ? (
                    <div
                      role="group"
                      aria-labelledby={`${baseId}-suggestions`}
                      className="md:col-start-1 md:row-start-1"
                    >
                      <div
                        id={`${baseId}-suggestions`}
                        role="presentation"
                        className={groupLabelClassName}
                      >
                        Suggestions
                      </div>
                      {shown.suggestions.map((text) =>
                        option(
                          optionId(`s-${text}`),
                          "min-h-10 text-sm",
                          <>
                            <SearchIcon
                              aria-hidden
                              className="size-4 shrink-0 text-muted-foreground"
                            />
                            <span className="flex-1 truncate">
                              <Completion text={text} term={shown.term} />
                            </span>
                          </>
                        )
                      )}
                    </div>
                  ) : null}

                  <div
                    role="group"
                    aria-labelledby={`${baseId}-products`}
                    className="md:col-start-2 md:row-span-2 md:row-start-1"
                  >
                    <div
                      id={`${baseId}-products`}
                      role="presentation"
                      className={groupLabelClassName}
                    >
                      Products
                      {scope === "all" ? null : (
                        <span className="normal-case"> in {scopeLabel}</span>
                      )}
                    </div>
                    {shown.products.length > 0 ? (
                      shown.products.map((product) =>
                        option(
                          optionId(`p-${product.id}`),
                          "py-1.5",
                          <ProductRowContent
                            product={product}
                            term={shown.term}
                          />
                        )
                      )
                    ) : (
                      <p className="px-2 py-2 text-sm text-muted-foreground">
                        No products{scope === "all" ? "" : ` in ${scopeLabel}`}{" "}
                        match.
                      </p>
                    )}
                  </div>

                  {shown.collections.length > 0 || shown.content.length > 0 ? (
                    <div className="flex flex-col gap-4 md:col-start-1 md:row-start-2">
                      {shown.collections.length > 0 ? (
                        <div
                          role="group"
                          aria-labelledby={`${baseId}-collections`}
                        >
                          <div
                            id={`${baseId}-collections`}
                            role="presentation"
                            className={groupLabelClassName}
                          >
                            Collections
                          </div>
                          {shown.collections.map((collection) =>
                            option(
                              optionId(`c-${collection.handle}`),
                              "min-h-10 text-sm",
                              <>
                                <LayersIcon
                                  aria-hidden
                                  className="size-4 shrink-0 text-muted-foreground"
                                />
                                <span className="flex-1 truncate">
                                  <Highlight
                                    text={collection.title}
                                    term={shown.term}
                                  />
                                </span>
                              </>
                            )
                          )}
                        </div>
                      ) : null}
                      {shown.content.length > 0 ? (
                        <div role="group" aria-labelledby={`${baseId}-pages`}>
                          <div
                            id={`${baseId}-pages`}
                            role="presentation"
                            className={groupLabelClassName}
                          >
                            Pages
                          </div>
                          {shown.content.map((page) =>
                            option(
                              optionId(`g-${page.id}`),
                              "min-h-10 text-sm",
                              <>
                                <FileTextIcon
                                  aria-hidden
                                  className="size-4 shrink-0 text-muted-foreground"
                                />
                                <span className="flex-1 truncate">
                                  <Highlight
                                    text={page.title}
                                    term={shown.term}
                                  />
                                </span>
                              </>
                            )
                          )}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="border-t pt-2 md:col-span-2">
                    {option(
                      optionId("all"),
                      "min-h-10 text-sm font-medium",
                      <>
                        <span className="flex-1">
                          View all results for “{shown.term}”
                          {scope === "all" ? null : ` in ${scopeLabel}`}
                        </span>
                        <ArrowUpRightIcon aria-hidden className="size-4" />
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
            <p
              aria-hidden
              className="mt-2 hidden items-center gap-3 border-t px-2 pt-2.5 text-xs text-muted-foreground pointer-fine:flex"
            >
              <span>↑ ↓ to move</span>
              <span className="inline-flex items-center gap-1">
                <CornerDownLeftIcon className="size-3" /> to open
              </span>
              <span>Esc to close</span>
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default function Preview() {
  const [notice, setNotice] = useOpenedNotice()

  return (
    <div className="min-h-svh">
      <header className="border-b bg-background">
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 px-4 py-3 md:grid-cols-[auto_1fr_auto] md:px-8 md:py-4">
          <span className="font-serif text-2xl tracking-tight">
            {store.name}
          </span>
          <div className="col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1 md:mx-auto md:w-full md:max-w-2xl">
            <DropdownSearch onOpened={setNotice} />
          </div>
          <span
            aria-hidden
            className="flex items-center justify-end gap-4 text-muted-foreground"
          >
            <UserIcon className="size-5" />
            <ShoppingBagIcon className="size-5" />
          </span>
        </div>
        <nav
          aria-hidden
          className="mx-auto hidden max-w-6xl gap-7 px-8 pb-3 text-sm text-muted-foreground md:flex"
        >
          {store.collections.map((collection) => (
            <span key={collection.handle}>{collection.title}</span>
          ))}
        </nav>
      </header>
      <PreviewHint className="mt-6 max-w-[calc(100%-2rem)]">
        Type “head”, narrow it with the menu on the left of the field, then use
        the arrow keys and Enter. Try a typo such as “keybord”.
      </PreviewHint>
      <PageFiller rows={2} />
      <OpenedNotice message={notice} />
    </div>
  )
}
