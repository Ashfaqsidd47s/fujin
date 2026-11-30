"use client"

import * as React from "react"
import { TruckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { useNowInSeconds } from "@/ecommerce/lib/use-countdown"
import { cn } from "@/lib/utils"

import {
  AddButton,
  defaultSelection,
  findProduct,
  OptionPicker,
  ProductShell,
  useDemoBag,
} from "./parts"

const store = stores.food
const product = findProduct(store, "hearth-espresso-blend")
const sizeOption = product.options.find((option) => option.name === "Size") ?? {
  name: "Size",
  values: [],
}

/** The roastery's clock. Every cut-off and date is worked out in this zone. */
const STORE_TIME_ZONE = "America/Los_Angeles"
const STORE_ZONE_NAME = "Pacific time"
/** Orders placed before this time on a working day leave the same day. */
const CUTOFF = { hour: 13, minute: 0 }
const FREE_OVER = 40

type MethodId = "standard" | "express"
const methods: {
  id: MethodId
  label: string
  /** Working days in transit after dispatch. */
  days: number
  price: (subtotal: number) => number
}[] = [
  {
    id: "standard",
    label: "Tracked",
    days: 2,
    price: (subtotal) => (subtotal >= FREE_OVER ? 0 : 5),
  },
  { id: "express", label: "Next day", days: 1, price: () => 12 },
]

type CalendarDay = { year: number; month: number; day: number }

const storeParts = new Intl.DateTimeFormat("en-US", {
  timeZone: STORE_TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  hourCycle: "h23",
})

/* Calendar days are handled as UTC midnights so arithmetic ignores DST. */
const asUtc = ({ year, month, day }: CalendarDay) =>
  new Date(Date.UTC(year, month - 1, day))
const weekday = (date: CalendarDay) => asUtc(date).getUTCDay()
const isWorkingDay = (date: CalendarDay) =>
  weekday(date) !== 0 && weekday(date) !== 6

function addDays(date: CalendarDay, days: number): CalendarDay {
  const next = asUtc(date)
  next.setUTCDate(next.getUTCDate() + days)
  return {
    year: next.getUTCFullYear(),
    month: next.getUTCMonth() + 1,
    day: next.getUTCDate(),
  }
}

function addWorkingDays(date: CalendarDay, days: number) {
  let current = date
  let left = days
  while (left > 0) {
    current = addDays(current, 1)
    if (isWorkingDay(current)) left -= 1
  }
  return current
}

const longDay = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "long",
  month: "long",
  day: "numeric",
})
const shortDay = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "short",
  month: "short",
  day: "numeric",
})
const weekdayName = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "long",
})
const localTime = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
})

/*
 * Everything the delivery line needs, from one reading of the clock. The
 * cut-off is the roastery's, every day, for everyone: it never restarts for
 * a new visitor. A real store would also skip its carrier's holidays.
 */
function delivery(nowInSeconds: number) {
  const now = new Date(nowInSeconds * 1000)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(storeParts.formatToParts(now).find((p) => p.type === type)?.value)
  const today = { year: part("year"), month: part("month"), day: part("day") }
  const minutesNow = part("hour") * 60 + part("minute")
  const cutoffMinutes = CUTOFF.hour * 60 + CUTOFF.minute
  const beforeCutoff = isWorkingDay(today) && minutesNow < cutoffMinutes
  const dispatch = beforeCutoff ? today : addWorkingDays(today, 1)

  // The store's offset from UTC right now, to show the cut-off in the
  // shopper's own time as well.
  const storeWallClock = Date.UTC(
    today.year,
    today.month - 1,
    today.day,
    part("hour"),
    part("minute")
  )
  const offset = storeWallClock - Math.floor(nowInSeconds / 60) * 60000
  const cutoffInstant = new Date(
    Date.UTC(
      today.year,
      today.month - 1,
      today.day,
      CUTOFF.hour,
      CUTOFF.minute
    ) - offset
  )

  return {
    minutesLeft: beforeCutoff ? cutoffMinutes - minutesNow : null,
    dispatch,
    dispatchIsToday: beforeCutoff,
    arrives: (days: number) => addWorkingDays(dispatch, days),
    // "2:30 pm", matching the store's own "1 pm" style.
    cutoffLocal: localTime
      .format(cutoffInstant)
      .replace(":00", "")
      .replace(/\s?([AP])M$/, (_, half: string) => ` ${half.toLowerCase()}m`),
  }
}

function formatLeft(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${Math.max(rest, 1)} min`
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}

function useShopperIsElsewhere() {
  return React.useSyncExternalStore(
    () => () => undefined,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone !== STORE_TIME_ZONE,
    () => false
  )
}

function DeliveryCountdown({ subtotal }: { subtotal: number }) {
  const now = useNowInSeconds()
  const elsewhere = useShopperIsElsewhere()
  const [methodId, setMethodId] = React.useState<MethodId>("standard")
  const name = React.useId()
  const info = now === null ? null : delivery(now)
  const method = methods.find((item) => item.id === methodId) ?? methods[0]

  const arrives =
    info && method ? longDay.format(asUtc(info.arrives(method.days))) : null

  return (
    <section
      data-slot="delivery-countdown"
      aria-label="Delivery"
      className="flex flex-col gap-4 rounded-xl border p-4"
    >
      <div className="flex gap-3">
        <TruckIcon aria-hidden className="mt-0.5 size-5 shrink-0" />
        {/* Reserved height: the line appears once the clock is known. */}
        <div
          data-slot="delivery-countdown-line"
          className="min-h-12 min-w-0 flex-1 text-sm"
        >
          {info && arrives ? (
            <AnimatePresence initial={false} mode="popLayout">
              <motion.p
                key={`${arrives}-${info.dispatchIsToday}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.fast, ease: ease.out }}
                className="leading-6"
              >
                {info.minutesLeft !== null ? (
                  <>
                    Order within{" "}
                    <span className="font-semibold tabular-nums">
                      {formatLeft(info.minutesLeft)}
                    </span>{" "}
                    for delivery by{" "}
                    <span className="font-semibold">{arrives}</span>
                  </>
                ) : (
                  <>
                    Order now for delivery by{" "}
                    <span className="font-semibold">{arrives}</span>. It leaves
                    the roastery on {weekdayName.format(asUtc(info.dispatch))}{" "}
                    morning.
                  </>
                )}
              </motion.p>
            </AnimatePresence>
          ) : (
            <span className="sr-only">Working out delivery dates</span>
          )}
        </div>
      </div>

      <div
        role="radiogroup"
        aria-label="Delivery speed"
        className="grid grid-cols-2 gap-2"
      >
        {methods.map((item) => {
          const checked = item.id === methodId
          const price = item.price(subtotal)
          return (
            <label key={item.id} className="relative cursor-pointer">
              <input
                type="radio"
                name={name}
                value={item.id}
                checked={checked}
                onChange={() => setMethodId(item.id)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex h-full flex-col gap-0.5 rounded-lg border px-3 py-2.5 text-sm transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                  checked
                    ? "border-foreground bg-muted/60"
                    : "border-input hover:border-foreground"
                )}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-medium">{item.label}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {price === 0 ? "Free" : formatMoney(price)}
                  </span>
                </span>
                <span className="min-h-5 text-muted-foreground">
                  {info
                    ? shortDay.format(asUtc(info.arrives(item.days)))
                    : null}
                </span>
              </span>
            </label>
          )
        })}
      </div>

      <p className="text-xs leading-5 text-muted-foreground">
        Packed in Portland on weekdays. Orders by 1 pm {STORE_ZONE_NAME}
        {info && elsewhere ? ` (${info.cutoffLocal} yours)` : null} leave the
        same day; tracked delivery is free over {formatMoney(FREE_OVER)}.
      </p>
    </section>
  )
}

export default function Preview() {
  const { cart, add } = useDemoBag()
  const [selection, setSelection] = React.useState(() =>
    defaultSelection(product)
  )

  return (
    <ProductShell
      store={store}
      product={product}
      links={["Coffee", "Tea & matcha", "Brew gear", "Pantry", "Subscriptions"]}
      cart={cart}
    >
      {/* Grind changes nothing here, so only the size is offered. */}
      <OptionPicker
        name="delivery-size"
        option={sizeOption}
        value={selection.Size ?? ""}
        onValueChange={(value) =>
          setSelection((current) => ({ ...current, Size: value }))
        }
      />
      <DeliveryCountdown subtotal={product.price} />
      <AddButton
        label="Add to bag"
        onAdd={() =>
          add(`${product.title}, ${Object.values(selection).join(", ")}`)
        }
      />
    </ProductShell>
  )
}
