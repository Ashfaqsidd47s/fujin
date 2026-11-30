"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  MapPinIcon,
  ShoppingBagIcon,
  StoreIcon,
  TruckIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"

import { openState, useNowByMinute, type OpenState, type Week } from "./hours"

const store = stores.tech
const TIME_ZONE = "America/Chicago"

type Shop = {
  id: string
  name: string
  address: string
  phone: string
  week: Week
}

const shops: Shop[] = [
  {
    id: "wicker",
    name: "Wicker Park",
    address: "1520 N Milwaukee Ave, Chicago",
    phone: "(773) 555-0112",
    week: [
      [11, 18],
      [10, 20],
      [10, 20],
      [10, 20],
      [10, 20],
      [10, 20],
      [10, 20],
    ],
  },
  {
    id: "loop",
    name: "The Loop",
    address: "32 N State St, Chicago",
    phone: "(312) 555-0175",
    week: [
      [11, 17],
      [9, 19],
      [9, 19],
      [9, 19],
      [9, 19],
      [9, 19],
      [10, 19],
    ],
  },
  {
    id: "lincoln",
    name: "Lincoln Park",
    address: "2214 N Halsted St, Chicago",
    phone: "(773) 555-0146",
    week: [[11, 19], null, [11, 19], [11, 19], [11, 19], [11, 19], [11, 19]],
  },
  {
    id: "evanston",
    name: "Evanston",
    address: "1609 Sherman Ave, Evanston",
    phone: "(847) 555-0193",
    week: [null, [10, 18], [10, 18], [10, 18], [10, 18], [10, 18], [10, 18]],
  },
]

const handles = [
  "h1-wireless-headphones",
  "s2-studio-headphones",
  "e1-wireless-earbuds",
  "orb-speaker",
  "k65-mechanical-keyboard",
  "m1-ergonomic-mouse",
  "w1-field-watch",
  "cell-10k-power-bank",
]

const products = handles.map((handle) => {
  const product = store.products.find((item) => item.handle === handle)
  if (!product) throw new Error(`No product "${handle}"`)
  return product
})

/** Units on each shop floor, by product handle. */
const floorStock: Record<string, Record<string, number>> = {
  wicker: {
    "h1-wireless-headphones": 6,
    "s2-studio-headphones": 2,
    "e1-wireless-earbuds": 12,
    "orb-speaker": 0,
    "k65-mechanical-keyboard": 4,
    "m1-ergonomic-mouse": 0,
    "w1-field-watch": 3,
    "cell-10k-power-bank": 9,
  },
  loop: {
    "h1-wireless-headphones": 9,
    "s2-studio-headphones": 5,
    "e1-wireless-earbuds": 20,
    "orb-speaker": 3,
    "k65-mechanical-keyboard": 0,
    "m1-ergonomic-mouse": 2,
    "w1-field-watch": 1,
    "cell-10k-power-bank": 15,
  },
  lincoln: {
    "h1-wireless-headphones": 0,
    "s2-studio-headphones": 0,
    "e1-wireless-earbuds": 4,
    "orb-speaker": 1,
    "k65-mechanical-keyboard": 2,
    "m1-ergonomic-mouse": 0,
    "w1-field-watch": 0,
    "cell-10k-power-bank": 6,
  },
  evanston: {
    "h1-wireless-headphones": 2,
    "s2-studio-headphones": 1,
    "e1-wireless-earbuds": 0,
    "orb-speaker": 0,
    "k65-mechanical-keyboard": 0,
    "m1-ergonomic-mouse": 0,
    "w1-field-watch": 2,
    "cell-10k-power-bank": 0,
  },
}

function unitsAt(shopId: string, product: Product) {
  return floorStock[shopId]?.[product.handle] ?? 0
}

type Availability = {
  tone: "ready" | "low" | "elsewhere" | "delivery"
  text: string
}

function availability(shop: Shop, product: Product): Availability {
  const units = unitsAt(shop.id, product)
  if (units >= 3) return { tone: "ready", text: `Pickup today at ${shop.name}` }
  if (units > 0)
    return {
      tone: "low",
      text: `Only ${units} left at ${shop.name}, pickup today`,
    }
  const other = shops.find((item) => unitsAt(item.id, product) > 0)
  if (other)
    return {
      tone: "elsewhere",
      text: `Not at ${shop.name}. In stock at ${other.name}`,
    }
  return product.inventory > 0
    ? { tone: "delivery", text: "Not in our shops. Delivery in 2 to 3 days" }
    : { tone: "delivery", text: "Sold out in shops and online" }
}

function shortState(state: OpenState) {
  return state.open
    ? state.closingSoon
      ? state.label.replace("Open · ", "Open, ")
      : `Open until ${state.closes}`
    : state.label.replace("Closed · ", "Closed, ")
}

function ShopChoice({
  shop,
  chosen,
  now,
  onChoose,
}: {
  shop: Shop
  chosen: boolean
  now: number | null
  onChoose: () => void
}) {
  const state = now === null ? null : openState(shop.week, TIME_ZONE, now)
  return (
    <button
      type="button"
      aria-pressed={chosen}
      data-slot="pickup-shop-choice"
      onClick={onChoose}
      className={cn(
        "flex w-full cursor-pointer items-start gap-3 rounded-md border p-3 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        chosen ? "border-foreground" : "border-transparent hover:bg-muted"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
          chosen
            ? "border-foreground bg-foreground text-background"
            : "border-input"
        )}
      >
        {chosen ? <CheckIcon className="size-3" /> : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
        <span className="font-medium">{shop.name}</span>
        <span className="text-muted-foreground">{shop.address}</span>
        <span className="flex min-h-5 items-center gap-2">
          {state ? (
            <>
              <span
                aria-hidden
                className={cn(
                  "size-2 rounded-full",
                  state.open
                    ? state.closingSoon
                      ? "bg-warning"
                      : "bg-success"
                    : "bg-muted-foreground/50"
                )}
              />
              <span className={cn(!state.open && "text-muted-foreground")}>
                {shortState(state)}
              </span>
            </>
          ) : null}
        </span>
      </span>
    </button>
  )
}

function AvailabilityLine({
  shop,
  product,
  onChooseStore,
}: {
  shop: Shop | null
  product: Product
  onChooseStore: () => void
}) {
  if (!shop) {
    return (
      <button
        type="button"
        onClick={onChooseStore}
        className="inline-flex min-h-6 cursor-pointer items-center gap-1.5 rounded-sm text-left text-xs text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <StoreIcon aria-hidden className="size-3.5 shrink-0" />
        Choose a store to see pickup
      </button>
    )
  }
  const result = availability(shop, product)
  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.p
        key={`${shop.id}-${result.text}`}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: duration.fast, ease: ease.out }}
        className={cn(
          "flex items-start gap-1.5 text-xs",
          result.tone === "ready" || result.tone === "low"
            ? "text-foreground"
            : "text-muted-foreground"
        )}
      >
        {result.tone === "ready" || result.tone === "low" ? (
          <CheckIcon
            aria-hidden
            className="mt-px size-3.5 shrink-0 text-success"
          />
        ) : result.tone === "elsewhere" ? (
          <MapPinIcon aria-hidden className="mt-px size-3.5 shrink-0" />
        ) : (
          <TruckIcon aria-hidden className="mt-px size-3.5 shrink-0" />
        )}
        <span>{result.text}</span>
      </motion.p>
    </AnimatePresence>
  )
}

function PickupStorefront() {
  const now = useNowByMinute()
  const [open, setOpen] = React.useState(false)
  const [shopId, setShopId] = React.useState<string | null>(null)
  const [hereOnly, setHereOnly] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const shop = shops.find((item) => item.id === shopId) ?? null
  const shopState =
    shop && now !== null ? openState(shop.week, TIME_ZONE, now) : null

  const shown =
    shop && hereOnly
      ? products.filter((product) => unitsAt(shop.id, product) > 0)
      : products

  const choose = (id: string) => {
    setShopId(id)
    setOpen(false)
    const next = shops.find((item) => item.id === id)
    if (next) {
      const ready = products.filter((product) => unitsAt(id, product) > 0)
      setMessage(
        `Pickup store set to ${next.name}. ${ready.length} of ${products.length} products can be collected there today.`
      )
    }
  }

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 md:h-16 md:px-8">
          <span className="shrink-0 text-lg font-semibold tracking-[0.2em] uppercase md:text-xl">
            {store.name}
          </span>
          <span aria-hidden className="hidden gap-7 text-sm xl:flex">
            {["Listen", "Work", "Wear", "Power", "Support"].map((link) => (
              <span key={link}>{link}</span>
            ))}
          </span>
          <div className="flex min-w-0 items-center gap-2">
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger
                data-slot="pickup-trigger"
                aria-label={
                  shop
                    ? `Pickup at ${shop.name}${shopState ? `, ${shortState(shopState)}` : ""}. Change store`
                    : "Choose a store for pickup"
                }
                className="flex min-h-10 min-w-0 cursor-pointer items-center gap-2 rounded-md px-2 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:bg-muted"
              >
                <MapPinIcon aria-hidden className="size-5 shrink-0" />
                <span
                  aria-hidden
                  className="flex min-w-0 flex-col leading-tight"
                >
                  <span className="hidden text-[11px] text-muted-foreground sm:block">
                    {shop ? "Pickup at" : "Pickup store"}
                  </span>
                  <span className="truncate text-sm font-medium">
                    {shop ? shop.name : "Choose a store"}
                    {shop && shopState ? (
                      <span className="hidden font-normal text-muted-foreground md:inline">
                        {" "}
                        · {shortState(shopState)}
                      </span>
                    ) : null}
                  </span>
                </span>
                <ChevronDownIcon
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 in-data-[popup-open]:rotate-180 motion-reduce:transition-none"
                />
              </PopoverTrigger>
              <PopoverContent
                data-slot="pickup-popover"
                align="end"
                className="flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3 p-4"
              >
                <div className="flex flex-col gap-1 px-1">
                  <PopoverTitle className="text-base font-medium">
                    Pick up in store
                  </PopoverTitle>
                  <PopoverDescription>
                    Free, and usually ready in two hours. Hours are Chicago
                    time.
                  </PopoverDescription>
                </div>
                <ul className="flex flex-col gap-1">
                  {shops.map((item) => (
                    <li key={item.id}>
                      <ShopChoice
                        shop={item}
                        chosen={item.id === shopId}
                        now={now}
                        onChoose={() => choose(item.id)}
                      />
                    </li>
                  ))}
                </ul>
              </PopoverContent>
            </Popover>
            <span className="inline-flex size-10 shrink-0 items-center justify-center">
              <ShoppingBagIcon aria-hidden className="size-5" />
              <span className="sr-only">Bag, 0 items</span>
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Best sellers
            </h1>
            <p className="text-sm text-muted-foreground">
              {shop
                ? `${shown.length} of ${products.length} products${hereOnly ? ` at ${shop.name}` : ""}`
                : `${products.length} products`}
            </p>
          </div>
          {shop ? (
            <button
              type="button"
              aria-pressed={hereOnly}
              onClick={() => setHereOnly((value) => !value)}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                hereOnly
                  ? "border-foreground bg-foreground text-background"
                  : "hover:bg-accent"
              )}
            >
              {hereOnly ? <CheckIcon aria-hidden className="size-4" /> : null}
              In stock at {shop.name}
            </button>
          ) : (
            <PreviewHint className="mx-0">
              Choose a pickup store in the header.
            </PreviewHint>
          )}
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">
          {shown.map((product) => (
            <li key={product.id}>
              <article data-slot="pickup-card" className="flex flex-col gap-2">
                <div className="overflow-hidden rounded-md bg-muted">
                  {product.images[0] ? (
                    <StoreImage
                      image={product.images[0]}
                      ratio={1}
                      sizes="(min-width: 1280px) 290px, (min-width: 768px) 23vw, 46vw"
                    />
                  ) : null}
                </div>
                <h2 className="text-sm font-medium">{product.title}</h2>
                <Price price={product.price} className="text-sm" />
                {/* A fixed line so a card never grows when a store is chosen. */}
                <div className="min-h-8" data-slot="pickup-availability">
                  <AvailabilityLine
                    shop={shop}
                    product={product}
                    onChooseStore={() => setOpen(true)}
                  />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  )
}

export default function Preview() {
  return <PickupStorefront />
}
