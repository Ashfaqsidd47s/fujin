"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/registry/fujin/ui/select"

import {
  currencyLabel,
  defaultMarket,
  getMarket,
  keepLanguage,
  languages,
  markets,
  regions,
  type Market,
} from "./markets"
import {
  linkClassName,
  marketSentence,
  PriceShelf,
  stay,
  StoreHeader,
} from "./parts"

const store = stores.fashion

const countryItems = Object.fromEntries(
  markets.map((market) => [
    market.code,
    `${market.country} (${currencyLabel(market)})`,
  ])
)

/* Native names carry their own `lang`, so a screen reader pronounces them. */
function LanguageName({ code }: { code: string }) {
  const language = languages[code]
  return <span lang={code}>{language?.native ?? code}</span>
}

function MarketDropdowns({
  market,
  language,
  onChange,
}: {
  market: Market
  language: string
  onChange: (market: Market, language: string) => void
}) {
  const languageItems = Object.fromEntries(
    market.languages.map((code) => [
      code,
      <LanguageName key={code} code={code} />,
    ])
  )
  const singleLanguage = market.languages.length < 2

  return (
    <div
      data-slot="market-selector"
      role="group"
      aria-label="Country and language"
      className="grid w-full gap-4 sm:grid-cols-[minmax(0,16rem)_minmax(0,11rem)] sm:justify-end md:w-auto"
    >
      <Field data-slot="market-selector-country">
        <FieldLabel className="text-xs font-normal text-muted-foreground">
          Country/region
        </FieldLabel>
        <Select
          items={countryItems}
          value={market.code}
          onValueChange={(code) => {
            if (!code) return
            const next = getMarket(code)
            onChange(next, keepLanguage(next, language))
          }}
        >
          <SelectTrigger className="h-10 w-full bg-background">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {regions.map((region) => (
              <SelectGroup key={region}>
                <SelectLabel>{region}</SelectLabel>
                {markets
                  .filter((item) => item.region === region)
                  .map((item) => (
                    <SelectItem
                      key={item.code}
                      value={item.code}
                      className="min-h-9"
                    >
                      <span className="flex-1">{item.country}</span>
                      <span className="text-muted-foreground">
                        {currencyLabel(item)}
                      </span>
                    </SelectItem>
                  ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </Field>

      {singleLanguage ? (
        // A menu with one choice is a dead end; say so in plain text, and
        // keep the box the menu occupied so nothing shifts.
        <div
          data-slot="market-selector-language"
          className="flex flex-col gap-2"
        >
          <span className="text-xs leading-none text-muted-foreground">
            Language
          </span>
          <p className="flex h-10 items-center gap-1 rounded-md border border-dashed px-3 text-sm text-muted-foreground">
            <LanguageName code={language} /> only
          </p>
        </div>
      ) : (
        <Field data-slot="market-selector-language">
          <FieldLabel className="text-xs font-normal text-muted-foreground">
            Language
          </FieldLabel>
          {/*
           * Remounted per market: the list of languages is a different
           * list, and a fresh Select never reconciles the old one's stale
           * value (it would otherwise fall back to the first item).
           */}
          <Select
            key={market.code}
            items={languageItems}
            value={language}
            onValueChange={(code) => {
              if (code) onChange(market, code)
            }}
          >
            <SelectTrigger className="h-10 w-full bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {market.languages.map((code) => (
                <SelectItem key={code} value={code} className="min-h-9">
                  <LanguageName code={code} />
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      )}
    </div>
  )
}

const policies = ["Shipping", "Returns", "Privacy", "Terms"]

const footerColumns = [
  {
    title: "Shop",
    links: store.collections.slice(0, 4).map((item) => item.title),
  },
  { title: "Help", links: ["Delivery", "Exchanges", "Sizing", "Contact"] },
  { title: "Studio", links: ["Our mill", "Repairs", "Journal"] },
]

export default function Preview() {
  const [market, setMarket] = React.useState(defaultMarket)
  const [language, setLanguage] = React.useState("en")
  // Only a change the shopper made is confirmed; the first paint says nothing.
  const [changed, setChanged] = React.useState(false)

  return (
    <>
      <StoreHeader
        store={store}
        links={store.collections.slice(0, 5).map((item) => item.title)}
      />
      <PreviewHint className="mt-6">
        Change the country at the foot of the page: every price follows it.
      </PreviewHint>
      <PriceShelf
        store={store}
        market={market}
        language={language}
        title="Recently viewed"
        compact
        className="mt-4 mb-10"
      />

      <footer
        data-slot="market-selector-footer"
        className="mt-auto border-t bg-muted/50"
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-4 pt-10 pb-8 md:grid-cols-[1fr_auto] md:px-8">
          <div className="flex max-w-xs flex-col gap-2">
            <p className="font-serif text-2xl leading-none">{store.name}</p>
            <p className="text-sm text-muted-foreground">{store.tagline}</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-3 gap-4 sm:gap-10">
            {footerColumns.map((column) => (
              <div key={column.title} className="flex flex-col gap-2">
                <h2 className="text-sm font-medium">{column.title}</h2>
                <ul className="flex flex-col text-sm text-muted-foreground">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        onClick={stay}
                        className={`${linkClassName} inline-flex min-h-7 items-center hover:text-foreground`}
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <div className="flex flex-col-reverse gap-6 border-t py-6 md:flex-row md:items-start md:justify-between">
            <div className="flex flex-col gap-2 text-xs text-muted-foreground md:pt-7">
              <ul className="flex flex-wrap gap-x-5 gap-y-1">
                {policies.map((policy) => (
                  <li key={policy}>
                    <a
                      href="#"
                      onClick={stay}
                      className={`${linkClassName} inline-flex min-h-6 items-center hover:text-foreground`}
                    >
                      {policy}
                    </a>
                  </li>
                ))}
              </ul>
              <p>© 2026 {store.name}</p>
            </div>

            <div className="flex flex-col gap-2 md:items-end">
              <MarketDropdowns
                market={market}
                language={language}
                onChange={(nextMarket, nextLanguage) => {
                  setMarket(nextMarket)
                  setLanguage(nextLanguage)
                  setChanged(true)
                }}
              />
              {/* Space is reserved, so the confirmation never nudges the page. */}
              <p
                role="status"
                className="flex min-h-8 items-start gap-1.5 text-xs text-muted-foreground md:min-h-4"
              >
                <AnimatePresence initial={false} mode="wait">
                  {changed ? (
                    <motion.span
                      key={`${market.code}-${language}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: duration.base, ease: ease.out }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <CheckIcon aria-hidden className="size-3.5" />
                      {marketSentence(market, language)}
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}
