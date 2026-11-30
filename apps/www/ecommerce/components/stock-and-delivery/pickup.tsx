"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  MapPinIcon,
  XIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { useNowInSeconds } from "@/ecommerce/lib/use-countdown"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/registry/fujin/ui/sheet"

import {
  AddButton,
  defaultSelection,
  findProduct,
  OptionPicker,
  ProductShell,
  useDemoBag,
} from "./parts"
import { useMediaQuery } from "./use-media-query"

const store = stores.home
const product = findProduct(store, "column-table-lamp")
const shadeOption = product.options.find((option) => option.name === "Shade")

/** Every shop keeps New York time; opening hours are read on that clock. */
const SHOP_TIME_ZONE = "America/New_York"

type Hours = [open: number, close: number] | null
/** Sunday first, matching `Date.getDay()`. Hours are whole, 24-hour. */
type Week = [Hours, Hours, Hours, Hours, Hours, Hours, Hours]

type Shop = {
  id: string
  name: string
  address: string
  phone: string
  week: Week
  /** Units on the shop floor per shade. */
  stock: Record<string, number>
}

const shops: Shop[] = [
  {
    id: "brooklyn",
    name: "Brooklyn",
    address: "88 Wythe Avenue, Brooklyn, NY 11249",
    phone: "(718) 555-0148",
    week: [
      [11, 18],
      [10, 19],
      [10, 19],
      [10, 19],
      [10, 19],
      [10, 19],
      [10, 19],
    ],
    stock: { "Natural Linen": 6, "Charcoal Linen": 0 },
  },
  {
    id: "hudson",
    name: "Hudson",
    address: "512 Warren Street, Hudson, NY 12534",
    phone: "(518) 555-0193",
    week: [[11, 17], [11, 18], null, null, [11, 18], [11, 18], [10, 18]],
    stock: { "Natural Linen": 2, "Charcoal Linen": 3 },
  },
  {
    id: "boston",
    name: "Boston, South End",
    address: "460 Harrison Avenue, Boston, MA 02118",
    phone: "(617) 555-0112",
    week: [
      [12, 17],
      [10, 18],
      [10, 18],
      [10, 18],
      [10, 18],
      [10, 19],
      [10, 19],
    ],
    stock: { "Natural Linen": 0, "Charcoal Linen": 0 },
  },
]

const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

const shopClock = new Intl.DateTimeFormat("en-US", {
  timeZone: SHOP_TIME_ZONE,
  weekday: "short",
  hour: "numeric",
  minute: "numeric",
  hourCycle: "h23",
})
const shortDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function hour12(hour: number) {
  const suffix = hour >= 12 ? "pm" : "am"
  return `${hour % 12 === 0 ? 12 : hour % 12} ${suffix}`
}

/* "Open now, closes 7 pm" or "Closed, opens 11 am Thursday", on shop time. */
function openingLine(week: Week, nowInSeconds: number) {
  const parts = shopClock.formatToParts(new Date(nowInSeconds * 1000))
  const day = shortDays.indexOf(
    parts.find((p) => p.type === "weekday")?.value ?? ""
  )
  const hour =
    Number(parts.find((p) => p.type === "hour")?.value) +
    Number(parts.find((p) => p.type === "minute")?.value) / 60
  const today = week[day]
  if (today && hour >= today[0] && hour < today[1]) {
    return { open: true, text: `Open now, closes ${hour12(today[1])}` }
  }
  for (let ahead = 0; ahead < 7; ahead++) {
    const index = (day + ahead) % 7
    const hours = week[index]
    if (!hours) continue
    if (ahead === 0 && hour >= hours[0]) continue
    const when =
      ahead === 0 ? "today" : ahead === 1 ? "tomorrow" : dayNames[index]
    return { open: false, text: `Closed, opens ${hour12(hours[0])} ${when}` }
  }
  return { open: false, text: "Closed" }
}

function availability(shop: Shop, shade: string) {
  const count = shop.stock[shade] ?? 0
  if (count === 0)
    return {
      ready: false,
      title: "Not in stock here",
      detail: "We can send one for pickup in 3 to 5 days.",
    }
  return {
    ready: true,
    title: count <= 2 ? `Pickup available, ${count} left` : "Pickup available",
    detail: "Usually ready in 2 hours.",
  }
}

function ShopHours({ week }: { week: Week }) {
  return (
    <details className="group text-sm">
      <summary className="inline-flex min-h-6 cursor-pointer list-none items-center gap-1 rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        Opening hours
        <ChevronDownIcon
          aria-hidden
          className="size-3.5 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 tabular-nums">
        {/* Monday first: how people read a week of opening hours. */}
        {[1, 2, 3, 4, 5, 6, 0].map((index) => {
          const hours = week[index]
          return (
            <React.Fragment key={index}>
              <dt className="text-muted-foreground">{dayNames[index]}</dt>
              <dd>
                {hours
                  ? `${hour12(hours[0])} to ${hour12(hours[1])}`
                  : "Closed"}
              </dd>
            </React.Fragment>
          )
        })}
      </dl>
    </details>
  )
}

function StatusIcon({ ready }: { ready: boolean }) {
  return ready ? (
    <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
  ) : (
    <XIcon
      aria-hidden
      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
    />
  )
}

function PickupAvailability({
  shade,
  shopId,
  onShopChange,
}: {
  shade: string
  shopId: string
  onShopChange: (id: string) => void
}) {
  const desktop = useMediaQuery("(min-width: 768px)")
  const now = useNowInSeconds()
  const [open, setOpen] = React.useState(false)
  const shop = shops.find((item) => item.id === shopId) ?? shops[0]
  if (!shop) return null
  const status = availability(shop, shade)
  // Shops with this shade on the floor come first; the order is otherwise kept.
  const sorted = [...shops].sort(
    (a, b) =>
      Number((b.stock[shade] ?? 0) > 0) - Number((a.stock[shade] ?? 0) > 0)
  )

  return (
    <section
      data-slot="pickup"
      aria-label="Pickup in store"
      className="flex gap-3 rounded-xl border p-4"
    >
      <StatusIcon ready={status.ready} />
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
        {/* The line changes with the shade, so it is read out when it does. */}
        <div aria-live="polite" aria-atomic className="min-h-10">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={`${shop.id}-${shade}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: duration.fast, ease: ease.out }}
            >
              <p>
                <span className="font-medium">
                  {status.ready ? "Pickup available at " : "Not in stock at "}
                  {shop.name}
                </span>
              </p>
              <p className="text-muted-foreground">
                {status.ready
                  ? status.detail
                  : "Another shop may have it, or we can send one there in 3 to 5 days."}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
        <button
          type="button"
          aria-haspopup="dialog"
          className="inline-flex min-h-6 w-fit cursor-pointer items-center rounded-sm underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => setOpen(true)}
        >
          Check stock in other shops
        </button>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          data-slot="pickup-drawer"
          side={desktop ? "right" : "bottom"}
          className={
            desktop
              ? "w-full gap-0 sm:max-w-md"
              : "max-h-[85dvh] gap-0 rounded-t-2xl"
          }
        >
          <SheetHeader className="border-b px-6 pt-6 pb-4">
            <SheetTitle className="font-serif text-2xl font-normal">
              Pick up in a shop
            </SheetTitle>
            <SheetDescription>
              {product.title}, {shade}. Free, and we keep it for seven days.
            </SheetDescription>
          </SheetHeader>
          <ul className="flex flex-col">
            {sorted.map((item) => {
              const itemStatus = availability(item, shade)
              const hours = now === null ? null : openingLine(item.week, now)
              const current = item.id === shop.id
              return (
                <li
                  key={item.id}
                  data-slot="pickup-shop"
                  className="flex flex-col gap-3 border-b px-6 py-5 last:border-b-0"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-base font-medium">{item.name}</h3>
                    {current ? (
                      <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                        Your shop
                      </span>
                    ) : null}
                  </div>
                  <p className="flex gap-2 text-sm">
                    <StatusIcon ready={itemStatus.ready} />
                    <span>
                      <span className="font-medium">{itemStatus.title}.</span>{" "}
                      <span className="text-muted-foreground">
                        {itemStatus.detail}
                      </span>
                    </span>
                  </p>
                  <div className="flex flex-col gap-1.5 text-sm">
                    <p className="flex gap-2 text-muted-foreground">
                      <MapPinIcon
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0"
                      />
                      <span>
                        {item.address}
                        <br />
                        {item.phone}
                      </span>
                    </p>
                    <p className="flex min-h-5 gap-2">
                      <ClockIcon
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      />
                      {hours ? (
                        <span
                          className={cn(
                            hours.open
                              ? "text-foreground"
                              : "text-muted-foreground"
                          )}
                        >
                          {hours.text}
                        </span>
                      ) : null}
                    </p>
                    <div className="pl-6">
                      <ShopHours week={item.week} />
                    </div>
                  </div>
                  {current ? null : (
                    <Button
                      variant="outline"
                      className="h-10 w-full sm:w-fit"
                      onClick={() => {
                        onShopChange(item.id)
                        setOpen(false)
                      }}
                    >
                      Make this my shop
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </SheetContent>
      </Sheet>
    </section>
  )
}

export default function Preview() {
  const { cart, add } = useDemoBag()
  const [selection, setSelection] = React.useState(() =>
    defaultSelection(product)
  )
  const [shopId, setShopId] = React.useState("brooklyn")
  const shade = selection.Shade ?? ""

  return (
    <ProductShell
      store={store}
      product={product}
      links={["Living", "Dining", "Bedroom", "Lighting", "Journal"]}
      cart={cart}
      imageFocus="object-left"
    >
      {shadeOption ? (
        <OptionPicker
          name="pickup-shade"
          option={shadeOption}
          value={shade}
          onValueChange={(value) =>
            setSelection((current) => ({ ...current, Shade: value }))
          }
        />
      ) : null}
      <AddButton
        label="Add to bag"
        onAdd={() => add(`${product.title}, ${shade}`)}
      />
      <PickupAvailability
        shade={shade}
        shopId={shopId}
        onShopChange={setShopId}
      />
    </ProductShell>
  )
}
