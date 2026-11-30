"use client"

import * as React from "react"
import { ChevronDownIcon, MapPinIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/registry/fujin/ui/native-select"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"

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
import { marketSentence, PriceShelf, StoreHeader } from "./parts"

const store = stores.beauty

/* Stand-ins for the visitor's location, which a store reads from the request. */
const simulated = ["DE", "JP", "CA"]

/*
 * A small form for picking any market: a native select, so phones get their
 * own picker and typing a letter jumps through the list.
 */
function MarketChooser({
  initial,
  language,
  onSubmit,
}: {
  initial: Market
  language: string
  onSubmit: (market: Market, language: string) => void
}) {
  const [code, setCode] = React.useState(initial.code)
  const market = getMarket(code)
  const [chosenLanguage, setChosenLanguage] = React.useState(() =>
    keepLanguage(initial, language)
  )

  return (
    <form
      data-slot="market-selector-chooser"
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(market, chosenLanguage)
      }}
    >
      <PopoverTitle className="font-serif text-xl font-normal">
        Shop in another country
      </PopoverTitle>
      <Field>
        <FieldLabel>Country/region</FieldLabel>
        <NativeSelect
          value={code}
          onChange={(event) => {
            const next = getMarket(event.target.value)
            setCode(next.code)
            setChosenLanguage((current) => keepLanguage(next, current))
          }}
          className="[&_select]:h-10"
        >
          {regions.map((region) => (
            <NativeSelectOptGroup key={region} label={region}>
              {markets
                .filter((item) => item.region === region)
                .map((item) => (
                  <NativeSelectOption key={item.code} value={item.code}>
                    {item.country} ({currencyLabel(item)})
                  </NativeSelectOption>
                ))}
            </NativeSelectOptGroup>
          ))}
        </NativeSelect>
      </Field>
      <Field>
        <FieldLabel>Language</FieldLabel>
        <NativeSelect
          value={chosenLanguage}
          onChange={(event) => setChosenLanguage(event.target.value)}
          className="[&_select]:h-10"
        >
          {market.languages.map((item) => (
            <NativeSelectOption key={item} value={item} lang={item}>
              {languages[item]?.native ?? item}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>
      <Button type="submit" size="lg">
        Shop in {market.country}
      </Button>
    </form>
  )
}

/* The persistent home of the setting, once the banner has gone. */
function HeaderMarket({
  market,
  language,
  onChange,
  triggerRef,
}: {
  market: Market
  language: string
  onChange: (market: Market, language: string) => void
  triggerRef: React.RefObject<HTMLButtonElement | null>
}) {
  const [open, setOpen] = React.useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        ref={triggerRef}
        data-slot="market-selector-trigger"
        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="sr-only">Region: </span>
        <span className="max-sm:sr-only">{market.country},</span>
        {currencyLabel(market)}
        <ChevronDownIcon
          aria-hidden
          className="ease-out-quint size-3.5 transition-transform duration-200 in-data-[popup-open]:rotate-180 motion-reduce:transition-none"
        />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <MarketChooser
          // A fresh form each time it opens, starting from the current market.
          key={`${market.code}-${language}`}
          initial={market}
          language={language}
          onSubmit={(next, nextLanguage) => {
            onChange(next, nextLanguage)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

function SuggestionBanner({
  suggested,
  current,
  language,
  onAccept,
  onChoose,
  onDismiss,
  focusAfterChoice,
}: {
  suggested: Market
  current: Market
  language: string
  onAccept: () => void
  onChoose: (market: Market, language: string) => void
  onDismiss: () => void
  focusAfterChoice: React.RefObject<HTMLButtonElement | null>
}) {
  const [chooserOpen, setChooserOpen] = React.useState(false)
  const chose = React.useRef(false)

  return (
    <section
      data-slot="market-selector-banner"
      aria-label="Region suggestion"
      className="border-b bg-muted"
    >
      <div className="relative mx-auto flex max-w-6xl flex-col gap-3 py-3 pr-14 pl-4 md:flex-row md:items-center md:gap-6 md:pl-8">
        <p className="flex items-start gap-2.5 text-sm md:items-center">
          <MapPinIcon
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-muted-foreground md:mt-0"
          />
          <span>
            You are browsing from {suggested.country}.{" "}
            <span className="font-medium">
              Switch to {suggested.country} ({currencyLabel(suggested)})?
            </span>{" "}
            <span className="text-muted-foreground">
              Local prices, duties included.
            </span>
          </span>
        </p>
        <div className="flex items-center gap-4 pl-6.5 md:ml-auto md:shrink-0 md:pl-0">
          <Button size="sm" className="h-9 px-4" onClick={onAccept}>
            Switch to {suggested.country}
          </Button>
          <Popover open={chooserOpen} onOpenChange={setChooserOpen}>
            <PopoverTrigger className="inline-flex h-9 cursor-pointer items-center rounded-sm text-sm underline underline-offset-4 outline-none hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring">
              Choose another
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className="w-80"
              // After a choice the banner (and this trigger) is gone, so focus
              // goes where the setting now lives. Escape returns it here.
              finalFocus={() =>
                chose.current ? (focusAfterChoice.current ?? true) : true
              }
            >
              <MarketChooser
                initial={current}
                language={language}
                onSubmit={(market, nextLanguage) => {
                  chose.current = true
                  setChooserOpen(false)
                  onChoose(market, nextLanguage)
                }}
              />
            </PopoverContent>
          </Popover>
        </div>
        <button
          type="button"
          aria-label="Dismiss region suggestion"
          className="absolute top-2 right-2 inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring md:top-1/2 md:right-4 md:-translate-y-1/2"
          onClick={onDismiss}
        >
          <XIcon aria-hidden className="size-4" />
        </button>
      </div>
    </section>
  )
}

export default function Preview() {
  const reducedMotion = useReducedMotion()
  const [visitorFrom, setVisitorFrom] = React.useState("DE")
  const [market, setMarket] = React.useState(defaultMarket)
  const [language, setLanguage] = React.useState("en")
  const [bannerOpen, setBannerOpen] = React.useState(true)
  const [announcement, setAnnouncement] = React.useState("")
  const headerTriggerRef = React.useRef<HTMLButtonElement>(null)

  const suggested = getMarket(visitorFrom)

  /*
   * Every way out of the banner lands focus on the header's region button:
   * the banner's own buttons are about to disappear, and that button is
   * where the choice can be changed later.
   */
  const closeBanner = () => {
    setBannerOpen(false)
    headerTriggerRef.current?.focus({ preventScroll: true })
  }

  const apply = (next: Market, nextLanguage: string) => {
    setMarket(next)
    setLanguage(nextLanguage)
    setAnnouncement(`Now ${marketSentence(next, nextLanguage).toLowerCase()}`)
  }

  return (
    <>
      <AnimatePresence initial={false}>
        {bannerOpen && suggested.code !== market.code ? (
          <motion.div
            key={visitorFrom}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{
              height: 0,
              opacity: 0,
              transition: {
                height: {
                  duration: reducedMotion ? 0 : duration.slow,
                  ease: ease.inOut,
                },
                opacity: { duration: reducedMotion ? 0 : duration.fast },
              },
            }}
            transition={{
              duration: reducedMotion ? 0 : duration.slow,
              ease: ease.inOut,
            }}
            className="overflow-hidden"
          >
            <SuggestionBanner
              suggested={suggested}
              current={market}
              language={language}
              onAccept={() => {
                apply(suggested, keepLanguage(suggested, language))
                closeBanner()
              }}
              onChoose={(next, nextLanguage) => {
                apply(next, nextLanguage)
                closeBanner()
              }}
              onDismiss={closeBanner}
              focusAfterChoice={headerTriggerRef}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <StoreHeader
        store={store}
        links={store.collections.map((item) => item.title)}
      >
        <HeaderMarket
          market={market}
          language={language}
          onChange={apply}
          triggerRef={headerTriggerRef}
        />
      </StoreHeader>
      <p role="status" className="sr-only">
        {announcement}
      </p>

      <div
        data-slot="preview-controls"
        className="mx-auto mt-6 flex flex-wrap items-center justify-center gap-2 px-4"
      >
        <PreviewHint>Preview: simulate a visitor from</PreviewHint>
        {simulated.map((code) => (
          <button
            key={code}
            type="button"
            aria-pressed={visitorFrom === code && bannerOpen}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-full border border-dashed px-3 text-xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
              visitorFrom === code &&
                bannerOpen &&
                "border-solid border-foreground"
            )}
            onClick={() => {
              setVisitorFrom(code)
              setMarket(defaultMarket)
              setLanguage("en")
              setAnnouncement("")
              setBannerOpen(true)
            }}
          >
            {getMarket(code).country}
          </button>
        ))}
      </div>

      <PriceShelf
        store={store}
        market={market}
        language={language}
        title="The evening shelf"
        className="mt-6 pb-12"
      />
    </>
  )
}
