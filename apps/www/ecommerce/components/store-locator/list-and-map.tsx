"use client"

import * as React from "react"
import {
  ChevronDownIcon,
  ClockIcon,
  MapPinIcon,
  NavigationIcon,
  PhoneIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

import {
  dayNames,
  openState,
  rangeLabel,
  useNowByMinute,
  weekOrder,
  type Week,
} from "./hours"
import { StylisedMap, type MapGeometry, type MapPin } from "./stylised-map"

const store = stores.food

/** Every shop keeps Portland time; the list says so once, at the top. */
const TIME_ZONE = "America/Los_Angeles"

type Shop = {
  id: string
  name: string
  area: string
  address: string
  postcode: string
  phone: string
  week: Week
  /** What this shop has that others do not. */
  note: string
  x: number
  y: number
}

const weekdays = (open: number, close: number) => [open, close] as const

const shops: Shop[] = [
  {
    id: "roastery",
    name: "The Roastery",
    area: "Central Eastside",
    address: "1120 SE Water Avenue",
    postcode: "97214",
    phone: "(503) 555-0141",
    week: [
      [8, 16],
      weekdays(7, 17),
      weekdays(7, 17),
      weekdays(7, 17),
      weekdays(7, 17),
      weekdays(7, 17),
      [8, 16],
    ],
    note: "Roasting floor, tasting bar and the full bean range.",
    x: 585,
    y: 293,
  },
  {
    id: "alberta",
    name: "Alberta",
    area: "Alberta Arts",
    address: "2915 NE Alberta Street",
    postcode: "97211",
    phone: "(503) 555-0167",
    week: [
      [7, 18],
      [7, 18],
      [7, 18],
      [7, 18],
      [7, 18],
      [7, 18],
      [7, 18],
    ],
    note: "Bakery counter; granola and honey sold loose.",
    x: 770,
    y: 81,
  },
  {
    id: "division",
    name: "Division",
    area: "Richmond",
    address: "3340 SE Division Street",
    postcode: "97202",
    phone: "(503) 555-0122",
    week: [
      [7, 15],
      [6.5, 17],
      [6.5, 17],
      [6.5, 17],
      [6.5, 17],
      [6.5, 17],
      [6.5, 17],
    ],
    note: "Espresso bar with brew-gear workshop on Saturdays.",
    x: 835,
    y: 446,
  },
  {
    id: "pearl",
    name: "Pearl",
    area: "Pearl District",
    address: "1015 NW Glisan Street",
    postcode: "97209",
    phone: "(503) 555-0190",
    week: [
      null,
      [6.5, 18],
      [6.5, 18],
      [6.5, 18],
      [6.5, 18],
      [6.5, 18],
      [8, 17],
    ],
    note: "Takeaway window and online-order pickup.",
    x: 305,
    y: 196,
  },
  {
    id: "sellwood",
    name: "Sellwood",
    area: "Sellwood",
    address: "7809 SE 13th Avenue",
    postcode: "97202",
    phone: "(503) 555-0158",
    week: [[8, 14], null, null, [8, 14], [8, 14], [8, 14], [8, 14]],
    note: "A small weekend kiosk; tea and matcha by the cup.",
    x: 655,
    y: 587,
  },
]

/*
 * A Portland-like city: a river running north to south, a forested hill in
 * the north-west and a park on the east side. Coordinates are in a
 * 1000 × 640 box; the shops' pins are placed in the same box.
 */
const minorStreets = [
  ...Array.from({ length: 12 }, (_, index) => `M0 ${40 + index * 52} H1000`),
  ...Array.from({ length: 19 }, (_, index) => `M${30 + index * 52} 0 V640`),
]

const portland: MapGeometry = {
  width: 1000,
  height: 640,
  minor: minorStreets,
  parks: [
    {
      d: "M0 0 H240 L200 60 L120 128 L0 170 Z",
      label: "Forest Park",
      labelAt: [92, 58],
    },
    {
      d: "M700 255 h120 a20 20 0 0 1 20 20 v52 a20 20 0 0 1 -20 20 h-120 a20 20 0 0 1 -20 -20 v-52 a20 20 0 0 1 20 -20 Z",
      label: "Laurelhurst Park",
      labelAt: [760, 306],
    },
  ],
  water: [
    "M405 0 C 430 119, 485 213, 470 315 S 500 519, 545 640 L 615 640 C 570 510, 540 408, 530 316 S 505 119, 470 0 Z",
  ],
  major: [
    { d: "M0 255 H1000", label: "Burnside", labelAt: [900, 246] },
    { d: "M520 442 H1000", label: "Division", labelAt: [930, 433] },
    { d: "M560 81 H1000", label: "Alberta", labelAt: [930, 72] },
    { d: "M150 196 H470", label: "Glisan", labelAt: [215, 187] },
    { d: "M640 0 V640", label: "MLK Blvd", labelAt: [628, 170, -90] },
    { d: "M880 0 V640", label: "39th Ave", labelAt: [868, 370, -90] },
    { d: "M210 102 V476", label: "21st Ave", labelAt: [198, 405, -90] },
    { d: "M655 442 V640" },
    { d: "M330 255 L 520 442" },
  ],
  areas: [
    { label: "Northwest", at: [330, 330] },
    { label: "Eastside", at: [760, 187] },
    { label: "Southeast", at: [780, 545] },
  ],
}

const directionsClassName =
  "inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"

function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

function matches(shop: Shop, query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return [shop.name, shop.area, shop.address, shop.postcode]
    .join(" ")
    .toLowerCase()
    .includes(needle)
}

function StatusDot({ open, soon }: { open: boolean; soon: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        open ? (soon ? "bg-warning" : "bg-success") : "bg-muted-foreground/50"
      )}
    />
  )
}

function ShopRow({
  shop,
  number,
  selected,
  now,
  onSelect,
}: {
  shop: Shop
  number: number
  selected: boolean
  now: number | null
  onSelect: () => void
}) {
  const state = now === null ? null : openState(shop.week, TIME_ZONE, now)
  const panelId = `shop-${shop.id}-details`

  return (
    <article
      data-slot="store-locator-shop"
      data-selected={selected ? "" : undefined}
      className={cn(
        "rounded-lg border transition-colors duration-150",
        selected ? "border-foreground" : "hover:border-muted-foreground/60"
      )}
    >
      <h3>
        <button
          type="button"
          aria-expanded={selected}
          aria-controls={panelId}
          onClick={onSelect}
          className="flex w-full cursor-pointer items-start gap-3 rounded-lg p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            aria-hidden
            className={cn(
              "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-150",
              selected
                ? "bg-foreground text-background"
                : "bg-primary text-primary-foreground"
            )}
          >
            {number}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-medium">{shop.name}</span>
              <span className="text-xs text-muted-foreground">{shop.area}</span>
            </span>
            <span className="text-sm text-muted-foreground">
              {shop.address}
            </span>
            {/*
             * Reserved even before the clock is known, so the list does not
             * jump when the status arrives after hydration.
             */}
            <span className="flex min-h-5 items-center gap-2 text-sm">
              {state ? (
                <>
                  <StatusDot open={state.open} soon={state.closingSoon} />
                  <span className={cn(!state.open && "text-muted-foreground")}>
                    {state.label}
                  </span>
                </>
              ) : (
                <span className="h-3 w-40 rounded-sm bg-muted" />
              )}
            </span>
          </span>
          <ChevronDownIcon
            aria-hidden
            className={cn(
              "mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
              selected && "rotate-180"
            )}
          />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {selected ? (
          <motion.div
            key="details"
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-4 px-4 pb-4 pl-13">
              <p className="text-sm">{shop.note}</p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm tabular-nums">
                {weekOrder.map((day) => {
                  const isToday = state?.today === day
                  return (
                    <React.Fragment key={day}>
                      <dt
                        className={cn(
                          isToday ? "font-medium" : "text-muted-foreground"
                        )}
                      >
                        {dayNames[day]}
                        {isToday ? (
                          <span className="sr-only">, today</span>
                        ) : null}
                      </dt>
                      <dd className={cn(isToday && "font-medium")}>
                        {rangeLabel(shop.week[day] ?? null)}
                      </dd>
                    </React.Fragment>
                  )
                })}
              </dl>
              <div className="flex flex-wrap gap-2">
                <a
                  href="#"
                  onClick={stayOnPage}
                  className={directionsClassName}
                >
                  <NavigationIcon aria-hidden className="size-4" />
                  Directions
                  <span className="sr-only">to {shop.name}</span>
                </a>
                <a
                  href="#"
                  onClick={stayOnPage}
                  className={directionsClassName}
                >
                  <PhoneIcon aria-hidden className="size-4" />
                  {shop.phone}
                </a>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </article>
  )
}

function StoreLocator() {
  const reducedMotion = useReducedMotion()
  const now = useNowByMinute()
  const [query, setQuery] = React.useState("")
  const [openOnly, setOpenOnly] = React.useState(false)
  const [selectedId, setSelectedId] = React.useState<string | null>("roastery")
  const listRef = React.useRef<HTMLDivElement>(null)

  const visible = shops.filter(
    (shop) =>
      matches(shop, query) &&
      (!openOnly || (now !== null && openState(shop.week, TIME_ZONE, now).open))
  )
  const numberOf = (shop: Shop) => shops.indexOf(shop) + 1

  const pins: MapPin[] = shops.map((shop) => {
    const state = now === null ? null : openState(shop.week, TIME_ZONE, now)
    const shown = visible.includes(shop)
    return {
      id: shop.id,
      x: shop.x,
      y: shop.y,
      mark: String(numberOf(shop)),
      title: shop.name,
      dimmed: !shown,
      label: `${numberOf(shop)}. ${shop.name}, ${shop.area}${state ? `, ${state.open ? "open now" : "closed"}` : ""}${shown ? "" : ", hidden by your search"}`,
    }
  })

  const selectFromMap = (id: string) => {
    setSelectedId(id)
    // A pin for a shop the search hid clears the search, so its row exists.
    if (!visible.some((shop) => shop.id === id)) {
      setQuery("")
      setOpenOnly(false)
    }
    window.requestAnimationFrame(() => {
      listRef.current?.querySelector(`[data-shop="${id}"]`)?.scrollIntoView({
        block: "nearest",
        behavior: reducedMotion ? "auto" : "smooth",
      })
    })
  }

  return (
    <section
      data-slot="store-locator"
      aria-labelledby="store-locator-title"
      className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="flex flex-col gap-1">
          <h1
            id="store-locator-title"
            className="font-serif text-3xl md:text-4xl"
          >
            Find a café
          </h1>
          <p className="text-sm text-muted-foreground">
            Five cafés across Portland. Hours are Portland time.
          </p>
        </div>
        <PreviewHint className="mx-0">
          Search, or choose a café or a pin: they follow each other.
        </PreviewHint>
      </div>

      <div className="mt-6 grid gap-4 md:gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        {/* On wide screens the list column matches the map's height and scrolls. */}
        <div className="relative order-2 lg:order-1">
          <div className="flex flex-col gap-3 lg:absolute lg:inset-0">
            <div className="flex gap-2">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">
                  Search by area, street or postcode
                </span>
                <SearchIcon
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Area or postcode"
                  className="h-11 w-full rounded-md border border-input bg-transparent pr-10 pl-9 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring md:text-sm dark:bg-input/30 [&::-webkit-search-cancel-button]:hidden"
                />
                {query ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                    className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <XIcon aria-hidden className="size-4" />
                  </button>
                ) : null}
              </label>
              <button
                type="button"
                aria-pressed={openOnly}
                disabled={now === null}
                onClick={() => setOpenOnly((value) => !value)}
                className={cn(
                  "inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-60",
                  openOnly
                    ? "border-foreground bg-foreground text-background"
                    : "hover:bg-accent"
                )}
              >
                <ClockIcon aria-hidden className="size-4" />
                Open now
              </button>
            </div>
            <p
              role="status"
              className="text-xs text-muted-foreground"
              data-slot="store-locator-count"
            >
              {visible.length === shops.length
                ? `${shops.length} cafés`
                : visible.length === 0
                  ? "No cafés match"
                  : `${visible.length} of ${shops.length} cafés`}
            </p>
            <div
              ref={listRef}
              className="relative flex min-h-0 flex-1 flex-col gap-2 lg:overflow-y-auto lg:pr-1"
            >
              {visible.length === 0 ? (
                <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-5 text-sm">
                  <MapPinIcon
                    aria-hidden
                    className="size-5 text-muted-foreground"
                  />
                  <p>
                    {openOnly && !query
                      ? "None of the cafés is open right now."
                      : `No café matches “${query.trim()}”.`}{" "}
                    <span className="text-muted-foreground">
                      We are in Portland only, between Alberta in the north and
                      Sellwood in the south.
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("")
                      setOpenOnly(false)
                    }}
                    className="inline-flex min-h-6 cursor-pointer items-center rounded-sm underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Show all five cafés
                  </button>
                </div>
              ) : (
                <ul className="flex flex-col gap-2">
                  {visible.map((shop) => (
                    <li key={shop.id} data-shop={shop.id}>
                      <ShopRow
                        shop={shop}
                        number={numberOf(shop)}
                        selected={shop.id === selectedId}
                        now={now}
                        onSelect={() =>
                          setSelectedId((current) =>
                            current === shop.id ? null : shop.id
                          )
                        }
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <StylisedMap
          geometry={portland}
          pins={pins}
          selectedId={selectedId}
          onSelect={selectFromMap}
          label="Map of Ochre & Oat cafés"
          className="order-1 lg:order-2"
        />
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <div className="min-h-svh bg-background">
      <header className="flex h-14 items-center justify-between border-b px-4 md:h-16 md:px-8">
        <span className="font-serif text-2xl">{store.name}</span>
        <span aria-hidden className="hidden gap-7 text-sm lg:flex">
          {["Coffee", "Tea & matcha", "Pantry", "Cafés", "Journal"].map(
            (link) => (
              <span key={link}>{link}</span>
            )
          )}
        </span>
        <span aria-hidden className="size-5" />
      </header>
      <StoreLocator />
    </div>
  )
}
