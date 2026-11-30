"use client"

import * as React from "react"
import { CheckIcon, GlobeIcon, SearchIcon, XIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Button } from "@/registry/fujin/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/fujin/ui/dialog"

import {
  currencyLabel,
  defaultMarket,
  keepLanguage,
  languages,
  markets,
  regions,
  type Market,
} from "./markets"
import { marketSentence, PriceShelf, StoreHeader } from "./parts"

const store = stores.home

/* Matches the country name or the currency code, so "eur" lists the euro area. */
function matches(market: Market, query: string) {
  const term = query.trim().toLowerCase()
  if (!term) return true
  return (
    market.country.toLowerCase().includes(term) ||
    market.currency.toLowerCase().startsWith(term)
  )
}

/* Marks the typed part of the name, so the eye finds why a row matched. */
function Highlight({ text, query }: { text: string; query: string }) {
  const term = query.trim().toLowerCase()
  const start = term ? text.toLowerCase().indexOf(term) : -1
  if (start < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded-[2px] bg-transparent font-semibold text-foreground underline decoration-foreground/40 underline-offset-2">
        {text.slice(start, start + term.length)}
      </mark>
      {text.slice(start + term.length)}
    </>
  )
}

function RegionDialog({
  market,
  language,
  onConfirm,
}: {
  market: Market
  language: string
  onConfirm: (market: Market, language: string) => void
}) {
  const [open, setOpen] = React.useState(false)
  // The dialog edits a draft; nothing changes until the shopper confirms.
  const [draft, setDraft] = React.useState(market)
  const [draftLanguage, setDraftLanguage] = React.useState(language)
  const [query, setQuery] = React.useState("")
  const listRef = React.useRef<HTMLDivElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)
  const searchId = React.useId()

  const visible = markets.filter((item) => matches(item, query))

  // Open on the current choice: a shopper in Japan should not have to
  // scroll past Europe to see that Japan is already selected.
  React.useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => {
      const list = listRef.current
      const row = list?.querySelector<HTMLElement>("label:has(input:checked)")
      if (!list || !row) return
      // Scroll the list only: `scrollIntoView` would also scroll the dialog,
      // which clips its overflow, and push the title out of place.
      list.scrollTop =
        row.offsetTop - list.clientHeight / 2 + row.offsetHeight / 2
    })
    return () => cancelAnimationFrame(frame)
  }, [open])

  const openChange = (next: boolean) => {
    if (next) {
      setDraft(market)
      setDraftLanguage(language)
      setQuery("")
    }
    setOpen(next)
  }

  const choose = (next: Market) => {
    setDraft(next)
    setDraftLanguage((current) => keepLanguage(next, current))
  }

  const focusRadio = (code?: string) => {
    const list = listRef.current
    if (!list) return
    const radio =
      (code &&
        list.querySelector<HTMLInputElement>(`input[value="${code}"]`)) ||
      list.querySelector<HTMLInputElement>("input:checked") ||
      list.querySelector<HTMLInputElement>("input")
    radio?.focus()
  }

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogTrigger
        data-slot="market-selector-trigger"
        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-3 text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        <GlobeIcon aria-hidden className="size-4" />
        <span className="sr-only">Region: </span>
        <span className="hidden sm:inline">{market.country}</span>
        <span
          aria-hidden
          className="-mx-0.5 hidden text-muted-foreground sm:inline"
        >
          ·
        </span>
        <span>{currencyLabel(market)}</span>
      </DialogTrigger>

      <DialogContent
        data-slot="market-selector-dialog"
        showCloseButton={false}
        className="flex h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:h-[min(40rem,calc(100dvh-4rem))] sm:max-w-xl"
      >
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault()
            onConfirm(draft, draftLanguage)
            setOpen(false)
          }}
        >
          <DialogHeader className="px-6 pt-6">
            <DialogTitle className="font-serif text-3xl font-normal">
              Choose your region
            </DialogTitle>
            <DialogDescription>
              Prices, delivery times and duties follow the country you ship to.
            </DialogDescription>
          </DialogHeader>

          <div className="relative mx-6 mt-5">
            <label htmlFor={searchId} className="sr-only">
              Search countries or currencies
            </label>
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              ref={searchRef}
              id={searchId}
              type="search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Search countries or currencies"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault()
                  focusRadio()
                }
                // Enter picks the first match instead of submitting the form.
                if (event.key === "Enter") {
                  event.preventDefault()
                  const first = visible[0]
                  if (first) {
                    choose(first)
                    focusRadio(first.code)
                  }
                }
              }}
              className="h-11 w-full rounded-md border border-input bg-transparent pr-10 pl-9 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring md:text-sm [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => {
                  setQuery("")
                  searchRef.current?.focus()
                }}
              >
                <XIcon aria-hidden className="size-4" />
              </button>
            ) : null}
            <p role="status" className="sr-only">
              {query
                ? `${visible.length} ${visible.length === 1 ? "country" : "countries"}`
                : ""}
            </p>
          </div>

          {/*
           * Native radios sharing one name: Tab enters the list at the
           * chosen country, arrow keys move through every visible row across
           * the region groups, and filtered rows drop out of the order.
           */}
          <div
            ref={listRef}
            data-slot="market-selector-list"
            className="relative mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-4"
          >
            {visible.length === 0 ? (
              <div className="flex flex-col items-start gap-3 py-8 text-sm">
                <p>
                  No country matches “{query.trim()}”. We deliver to{" "}
                  {markets.length} countries; for anywhere else, our team can
                  quote by email.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuery("")}
                >
                  Show all countries
                </Button>
              </div>
            ) : (
              regions.map((region) => {
                const rows = visible.filter((item) => item.region === region)
                if (rows.length === 0) return null
                return (
                  <fieldset key={region} className="min-w-0">
                    <legend className="sticky top-0 z-10 w-full bg-background pt-3 pb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      {region}
                    </legend>
                    <div className="flex flex-col">
                      {rows.map((item) => (
                        <label
                          key={item.code}
                          data-slot="market-selector-option"
                          className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 text-sm transition-colors duration-150 hover:bg-accent/60 has-checked:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none"
                        >
                          <input
                            type="radio"
                            name="country"
                            value={item.code}
                            checked={draft.code === item.code}
                            onChange={() => choose(item)}
                            className="peer sr-only"
                          />
                          <span className="flex-1">
                            <Highlight text={item.country} query={query} />
                          </span>
                          <span className="text-muted-foreground tabular-nums">
                            {currencyLabel(item)}
                          </span>
                          <CheckIcon
                            aria-hidden
                            className="size-4 opacity-0 peer-checked:opacity-100"
                          />
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )
              })
            )}
          </div>

          <div className="flex flex-col gap-4 border-t px-6 pt-4 pb-6">
            <fieldset className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <legend className="float-left mr-1 text-sm font-medium">
                Language
              </legend>
              {draft.languages.map((code) => (
                <label
                  key={code}
                  className="inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-sm transition-colors duration-150 has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 motion-reduce:transition-none"
                >
                  <input
                    type="radio"
                    name="language"
                    value={code}
                    checked={draftLanguage === code}
                    onChange={() => setDraftLanguage(code)}
                    className="sr-only"
                  />
                  <span lang={code}>{languages[code]?.native ?? code}</span>
                </label>
              ))}
            </fieldset>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <DialogClose render={<Button variant="ghost" size="lg" />}>
                Cancel
              </DialogClose>
              <Button type="submit" size="lg">
                Shop in {draft.country} · {currencyLabel(draft)}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function Preview() {
  const [market, setMarket] = React.useState(defaultMarket)
  const [language, setLanguage] = React.useState("en")
  const [announcement, setAnnouncement] = React.useState("")

  return (
    <>
      <StoreHeader
        store={store}
        links={store.collections.map((item) => item.title)}
      >
        <RegionDialog
          market={market}
          language={language}
          onConfirm={(nextMarket, nextLanguage) => {
            setMarket(nextMarket)
            setLanguage(nextLanguage)
            setAnnouncement(marketSentence(nextMarket, nextLanguage))
          }}
        />
      </StoreHeader>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <PreviewHint className="mt-6">
        Open the region menu in the header. Try searching “eur” or “swi”.
      </PreviewHint>
      <PriceShelf
        store={store}
        market={market}
        language={language}
        title="For quiet rooms"
        className="mt-6 pb-12"
      />
    </>
  )
}
