"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  CheckIcon,
  NavigationIcon,
  PhoneIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/registry/fujin/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import {
  dayNames,
  localTime,
  openState,
  rangeLabel,
  timeLabel,
  useNowByMinute,
  weekOrder,
  type Week,
} from "./hours"
import { StylisedMap, type MapGeometry } from "./stylised-map"
import { useMediaQuery } from "./use-media-query"

const store = stores.fashion

type Shop = {
  id: string
  name: string
  kind: string
  city: string
  address: string[]
  phone: string
  timeZone: string
  /** What the time zone is called in copy: "New York time". */
  zoneName: string
  week: Week
  services: string[]
  map: MapGeometry
  /** The shop's door on the sketch. */
  pin: readonly [x: number, y: number]
}

/*
 * A few blocks around each shop, drawn on one template: two avenues, three
 * streets, the shop on the corner in the middle. It is a sketch for
 * orientation, not a map to navigate by.
 */
function blocks({
  avenues,
  streets,
  park,
  water,
}: {
  avenues: [string, string]
  streets: [string, string, string]
  park?: string
  water?: string
}): MapGeometry {
  const minor = [
    ...Array.from({ length: 11 }, (_, i) => `M0 ${30 + i * 56} H1000`),
    ...Array.from({ length: 20 }, (_, i) => `M${20 + i * 52} 0 V600`),
  ]
  return {
    width: 1000,
    height: 600,
    minor,
    water: water
      ? ["M0 520 C 200 500, 420 560, 640 530 S 900 500, 1000 520 V600 H0 Z"]
      : [],
    areas: water ? [{ label: water, at: [500, 570] }] : [],
    parks: park
      ? [
          {
            d: "M720 90 h200 v130 h-200 Z",
            label: park,
            labelAt: [820, 160],
          },
        ]
      : [],
    major: [
      { d: "M330 0 V600", label: avenues[0], labelAt: [318, 470, -90] },
      { d: "M640 0 V600", label: avenues[1], labelAt: [628, 140, -90] },
      { d: "M0 150 H1000", label: streets[0], labelAt: [140, 141] },
      { d: "M0 300 H1000", label: streets[1], labelAt: [140, 291] },
      { d: "M0 450 H1000", label: streets[2], labelAt: [140, 441] },
    ],
  }
}

const NEW_YORK = "America/New_York"

const shops: Shop[] = [
  {
    id: "mercer",
    name: "Mercer Street",
    kind: "Flagship",
    city: "SoHo, New York",
    address: ["112 Mercer Street", "New York, NY 10012"],
    phone: "(212) 555-0186",
    timeZone: NEW_YORK,
    zoneName: "New York time",
    week: [
      [12, 18],
      [11, 19],
      [11, 19],
      [11, 19],
      [11, 20],
      [11, 20],
      [11, 19],
    ],
    services: [
      "Fittings with a tailor, by appointment",
      "Hemming and sleeve alterations while you wait",
      "Online orders ready to collect in two hours",
    ],
    map: blocks({
      avenues: ["Mercer St", "Broadway"],
      streets: ["W Houston St", "Prince St", "Spring St"],
    }),
    pin: [330, 230],
  },
  {
    id: "atlantic",
    name: "Atlantic Avenue",
    kind: "Shop",
    city: "Boerum Hill, Brooklyn",
    address: ["351 Atlantic Avenue", "Brooklyn, NY 11217"],
    phone: "(718) 555-0127",
    timeZone: NEW_YORK,
    zoneName: "New York time",
    week: [[12, 18], null, [11, 19], [11, 19], [11, 19], [11, 19], [11, 19]],
    services: [
      "Knitwear repairs, returned within a week",
      "Online orders ready to collect next day",
    ],
    map: blocks({
      avenues: ["Hoyt St", "Bond St"],
      streets: ["State St", "Atlantic Ave", "Pacific St"],
    }),
    pin: [485, 300],
  },
  {
    id: "newbury",
    name: "Newbury Street",
    kind: "Shop",
    city: "Back Bay, Boston",
    address: ["87 Newbury Street", "Boston, MA 02116"],
    phone: "(617) 555-0164",
    timeZone: NEW_YORK,
    zoneName: "Boston time",
    week: [
      [12, 17],
      [10, 18],
      [10, 18],
      [10, 18],
      [10, 18],
      [10, 19],
      [10, 19],
    ],
    services: [
      "Fittings with a tailor, by appointment",
      "Online orders ready to collect next day",
    ],
    map: blocks({
      avenues: ["Clarendon St", "Berkeley St"],
      streets: ["Commonwealth Ave", "Newbury St", "Boylston St"],
      park: "Public Garden",
    }),
    pin: [485, 300],
  },
  {
    id: "fulton",
    name: "Fulton Market",
    kind: "Shop",
    city: "West Loop, Chicago",
    address: ["940 W Fulton Market", "Chicago, IL 60607"],
    phone: "(312) 555-0139",
    timeZone: "America/Chicago",
    zoneName: "Chicago time",
    week: [
      [11, 17],
      [11, 19],
      [11, 19],
      [11, 19],
      [11, 19],
      [11, 19],
      [10, 19],
    ],
    services: ["Online orders ready to collect in two hours"],
    map: blocks({
      avenues: ["Morgan St", "Sangamon St"],
      streets: ["W Lake St", "W Fulton Market", "W Randolph St"],
      water: "Chicago River",
    }),
    pin: [485, 300],
  },
]

function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

function OpenLine({ shop, now }: { shop: Shop; now: number | null }) {
  // Reserved before hydration: the clock is unknown on the server.
  if (now === null) {
    return <span className="block h-5 w-48 rounded-sm bg-muted" />
  }
  const state = openState(shop.week, shop.timeZone, now)
  return (
    <span className="flex items-center gap-2">
      <span
        aria-hidden
        className={cn(
          "size-2 shrink-0 rounded-full",
          state.open
            ? state.closingSoon
              ? "bg-warning"
              : "bg-success"
            : "bg-muted-foreground/50"
        )}
      />
      <span className={cn(!state.open && "text-muted-foreground")}>
        {state.label}
      </span>
    </span>
  )
}

function FeaturedDetails({ shop, now }: { shop: Shop; now: number | null }) {
  const state = now === null ? null : openState(shop.week, shop.timeZone, now)
  const local = now === null ? null : localTime(shop.timeZone, now)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
          {shop.kind} · {shop.city}
        </p>
        <h2 className="font-serif text-4xl leading-none md:text-5xl">
          {shop.name}
        </h2>
        <div className="min-h-5 text-sm">
          <OpenLine shop={shop} now={now} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-1 text-sm">
          <h3 className="font-medium">Address</h3>
          <address className="text-muted-foreground not-italic">
            {shop.address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <a
            href="#"
            onClick={stayOnPage}
            className="mt-1 inline-flex min-h-6 w-fit items-center gap-1.5 rounded-sm outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <PhoneIcon aria-hidden className="size-3.5" />
            {shop.phone}
          </a>
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <h3 className="font-medium">Opening hours</h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-0.5 tabular-nums">
            {weekOrder.map((day) => {
              const isToday = state?.today === day
              return (
                <React.Fragment key={day}>
                  <dt
                    className={cn(
                      isToday ? "font-medium" : "text-muted-foreground"
                    )}
                  >
                    {dayNames[day].slice(0, 3)}
                    {isToday ? <span className="sr-only">, today</span> : null}
                  </dt>
                  <dd
                    className={cn(
                      isToday ? "font-medium" : "text-muted-foreground"
                    )}
                  >
                    {rangeLabel(shop.week[day] ?? null)}
                  </dd>
                </React.Fragment>
              )
            })}
          </dl>
          <p className="mt-1 min-h-4 text-xs text-muted-foreground">
            {local
              ? `${shop.zoneName}, now ${timeLabel(Math.floor(local.hour * 60) / 60)}`
              : null}
          </p>
        </div>
      </div>

      <ul className="flex flex-col gap-1.5 border-t pt-5 text-sm">
        {shop.services.map((service) => (
          <li key={service} className="flex gap-2">
            <CheckIcon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            />
            {service}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        <a
          href="#"
          onClick={stayOnPage}
          className={cn(buttonVariants(), "h-11 px-5")}
        >
          <NavigationIcon aria-hidden />
          Get directions
        </a>
        {/* Only shops with a tailor offer fittings, so only they show the link. */}
        {shop.services.some((service) => service.startsWith("Fittings")) ? (
          <a
            href="#"
            onClick={stayOnPage}
            className={cn(buttonVariants({ variant: "outline" }), "h-11 px-5")}
          >
            Book a fitting
          </a>
        ) : null}
      </div>
    </div>
  )
}

function AllStores({
  currentId,
  onChoose,
  now,
}: {
  currentId: string
  onChoose: (id: string) => void
  now: number | null
}) {
  const desktop = useMediaQuery("(min-width: 768px)")
  const [open, setOpen] = React.useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
        All stores ({shops.length})
        <ArrowRightIcon aria-hidden className="size-4" />
      </SheetTrigger>
      <SheetContent
        data-slot="store-locator-drawer"
        side={desktop ? "right" : "bottom"}
        className={
          desktop
            ? "w-full gap-0 sm:max-w-md"
            : "max-h-[85dvh] gap-0 rounded-t-2xl"
        }
      >
        <SheetHeader className="border-b px-6 pt-6 pr-14 pb-4">
          <SheetTitle className="font-serif text-2xl font-normal">
            All stores
          </SheetTitle>
          <SheetDescription>
            Hours are shown in each shop&rsquo;s own time.
          </SheetDescription>
        </SheetHeader>
        <ul className="flex flex-col">
          {shops.map((shop) => {
            const current = shop.id === currentId
            return (
              <li
                key={shop.id}
                data-slot="store-locator-drawer-shop"
                className="flex flex-col gap-2 border-b px-6 py-5 last:border-b-0"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col">
                    <h3 className="font-medium">{shop.name}</h3>
                    <p className="text-sm text-muted-foreground">{shop.city}</p>
                  </div>
                  {current ? (
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                      Showing
                    </span>
                  ) : null}
                </div>
                <p className="text-sm text-muted-foreground">
                  {shop.address.join(", ")}
                </p>
                <div className="min-h-5 text-sm">
                  <OpenLine shop={shop} now={now} />
                </div>
                {current ? null : (
                  <Button
                    variant="outline"
                    className="mt-1 h-10 w-full sm:w-fit"
                    aria-label={`View this store: ${shop.name}`}
                    onClick={() => {
                      onChoose(shop.id)
                      setOpen(false)
                    }}
                  >
                    View this store
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </SheetContent>
    </Sheet>
  )
}

function FeaturedStore() {
  const now = useNowByMinute()
  const [currentId, setCurrentId] = React.useState("mercer")
  const [message, setMessage] = React.useState("")
  const shop = shops.find((item) => item.id === currentId) ?? shops[0]
  if (!shop) return null

  return (
    <section
      data-slot="store-locator"
      aria-labelledby="featured-store-title"
      className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h1 id="featured-store-title" className="text-sm font-medium">
          Visit us
        </h1>
        <AllStores
          currentId={shop.id}
          now={now}
          onChoose={(id) => {
            setCurrentId(id)
            const next = shops.find((item) => item.id === id)
            if (next) setMessage(`Showing ${next.name}, ${next.city}.`)
          }}
        />
      </div>

      {/*
       * Changing the featured shop crossfades the whole block, map and all,
       * so it reads as a different place rather than a few edited lines.
       */}
      <AnimatePresence initial={false} mode="wait">
        <motion.div
          key={shop.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: duration.fast, ease: ease.in },
          }}
          transition={{ duration: duration.base, ease: ease.out }}
          className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12"
        >
          <div className="flex flex-col gap-3">
            <StylisedMap
              geometry={shop.map}
              selectedId={shop.id}
              pins={[
                {
                  id: shop.id,
                  x: shop.pin[0],
                  y: shop.pin[1],
                  mark: "L",
                  title: `Linnet & Oake, ${shop.name}`,
                  label: `Linnet & Oake ${shop.name}`,
                },
              ]}
              label={`Sketch map of the streets around ${shop.name}`}
            />
            <PreviewHint className="mx-0 text-left">
              Open All stores and view another shop; Chicago keeps its own
              clock.
            </PreviewHint>
          </div>
          <FeaturedDetails shop={shop} now={now} />
        </motion.div>
      </AnimatePresence>
      <p role="status" className="sr-only">
        {message}
      </p>
    </section>
  )
}

export default function Preview() {
  return (
    <div className="min-h-svh bg-background">
      <header className="flex h-14 items-center justify-between border-b px-4 md:h-16 md:px-8">
        <span className="font-serif text-2xl">{store.name}</span>
        <span aria-hidden className="hidden gap-7 text-sm lg:flex">
          {["New in", "Outerwear", "Knitwear", "Footwear", "Stores"].map(
            (link) => (
              <span key={link}>{link}</span>
            )
          )}
        </span>
        <span aria-hidden className="size-5" />
      </header>
      <FeaturedStore />
    </div>
  )
}
