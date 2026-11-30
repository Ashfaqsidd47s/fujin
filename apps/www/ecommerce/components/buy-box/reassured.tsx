"use client"

import * as React from "react"
import {
  RotateCcwIcon,
  ShieldCheckIcon,
  TruckIcon,
  type LucideIcon,
} from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { useNowInSeconds } from "@/ecommerce/lib/use-countdown"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"

import { AddButton } from "./add-button"
import { findProduct, itemCount } from "./find-product"
import { Gallery } from "./gallery"
import { OptionGroup } from "./option-group"
import { StoreHeader } from "./store-header"
import { useAddStatus } from "./use-add-status"

const store = stores.home
const product = findProduct(store, "haven-sofa")

const INSTALMENTS = 4
// Orders placed before this hour (shopper's local time) are booked in today.
const CUTOFF_HOUR = 14
// Delivery window in working days after booking.
const WINDOW = [5, 8] as const

const dayFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
})

function addWorkingDays(from: Date, days: number) {
  const date = new Date(from)
  let left = days
  while (left > 0) {
    date.setDate(date.getDate() + 1)
    const day = date.getDay()
    if (day !== 0 && day !== 6) left -= 1
  }
  return date
}

/*
 * The estimate is computed from the shopper's clock after hydration, so the
 * server never renders a date that is wrong by the time it arrives. The cut-
 * off is a real, daily one: it never restarts for a new visitor.
 */
function useDeliveryEstimate() {
  const now = useNowInSeconds()
  if (now === null) return null
  const date = new Date(now * 1000)
  const cutoff = new Date(date)
  cutoff.setHours(CUTOFF_HOUR, 0, 0, 0)
  const weekday = date.getDay() !== 0 && date.getDay() !== 6
  const beforeCutoff = weekday && date < cutoff
  // After the cut-off (or at the weekend) the order is booked next working day.
  const booked = beforeCutoff ? date : addWorkingDays(date, 1)
  const minutesLeft = beforeCutoff
    ? Math.ceil((cutoff.getTime() - date.getTime()) / 60000)
    : null
  return {
    from: dayFormat.format(addWorkingDays(booked, WINDOW[0])),
    to: dayFormat.format(addWorkingDays(booked, WINDOW[1])),
    minutesLeft,
  }
}

function formatMinutes(total: number) {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return hours > 0 ? `${hours} h ${minutes} min` : `${minutes} min`
}

function InstalmentLine({ price }: { price: number }) {
  const part = price / INSTALMENTS
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
      or {INSTALMENTS} interest-free payments of{" "}
      <span className="font-medium text-foreground tabular-nums">
        {formatMoney(part)}
      </span>
      <Popover>
        <PopoverTrigger className="inline-flex min-h-6 cursor-pointer items-center rounded-sm text-foreground underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring">
          How it works
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80">
          <PopoverTitle>Pay in {INSTALMENTS}, interest-free</PopoverTitle>
          <PopoverDescription className="mt-1 text-sm text-muted-foreground">
            The first payment is taken at checkout and the rest every two weeks.
            No fees when you pay on time, and no credit check.
          </PopoverDescription>
          <ol className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
            {Array.from({ length: INSTALMENTS }, (_, index) => (
              <li key={index} className="flex flex-col items-center gap-1.5">
                <span
                  aria-hidden
                  className="relative size-8 rounded-full border-2"
                  style={{
                    // A pie that fills a quarter more at each step.
                    background: `conic-gradient(var(--foreground) ${((index + 1) / INSTALMENTS) * 360}deg, transparent 0)`,
                  }}
                />
                <span className="font-medium tabular-nums">
                  {formatMoney(part)}
                </span>
                <span className="text-muted-foreground">
                  {index === 0 ? "Today" : `Week ${index * 2}`}
                </span>
              </li>
            ))}
          </ol>
        </PopoverContent>
      </Popover>
    </p>
  )
}

function DeliveryEstimate() {
  const estimate = useDeliveryEstimate()

  return (
    <div
      data-slot="buy-box-delivery"
      className="flex min-h-[4.75rem] gap-3 rounded-lg border p-4 text-sm"
    >
      <TruckIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
      {estimate ? (
        <p>
          <span className="font-medium">
            Delivered {estimate.from} – {estimate.to}
          </span>
          <span className="block text-muted-foreground">
            {estimate.minutesLeft !== null
              ? `Order within ${formatMinutes(estimate.minutesLeft)} to be booked in today. Two people bring it to the room you choose.`
              : "Booked in on the next working day. Two people bring it to the room you choose."}
          </span>
        </p>
      ) : (
        // Holds the space until the shopper's clock is known.
        <span className="sr-only">Calculating delivery dates</span>
      )}
    </div>
  )
}

const assurances: { icon: LucideIcon; title: string; detail: string }[] = [
  {
    icon: TruckIcon,
    title: "Free delivery",
    detail: "To the room of your choice",
  },
  {
    icon: RotateCcwIcon,
    title: "30-day returns",
    detail: "Collected free, refunded in full",
  },
  {
    icon: ShieldCheckIcon,
    title: "10-year guarantee",
    detail: "On the hardwood frame",
  },
]

function ReassuredBuyBox({
  product,
  onAdd,
  onImageChange,
}: {
  product: Product
  onAdd: (options: Record<string, string>) => void
  onImageChange: (index: number) => void
}) {
  const [options, setOptions] = React.useState(() => defaultOptions(product))
  const { status, run } = useAddStatus()
  const soldOut = product.options.some((option) =>
    option.values.some(
      (value) =>
        value.label === options[option.name] && value.available === false
    )
  )

  return (
    <div data-slot="buy-box" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight md:text-4xl">
          {product.title}
        </h1>
        <Rating value={product.rating.average} count={product.rating.count} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Price price={product.price} className="text-xl" />
        <InstalmentLine price={product.price} />
      </div>

      {product.options.map((option) => (
        <OptionGroup
          key={option.name}
          name={`reassured-${option.name}`}
          option={option}
          value={options[option.name] ?? ""}
          unavailableLabel="out of stock"
          onValueChange={(label) => {
            setOptions((current) => ({ ...current, [option.name]: label }))
            const value = option.values.find(
              (candidate) => candidate.label === label
            )
            if (value?.imageIndex !== undefined) onImageChange(value.imageIndex)
          }}
        />
      ))}

      <DeliveryEstimate />

      <div className="flex flex-col gap-4">
        <AddButton
          status={status}
          label={soldOut ? "Out of stock" : "Add to cart"}
          addedLabel="Added to cart"
          disabled={soldOut}
          onClick={() => {
            const chosen = { ...options }
            run(() => onAdd(chosen))
          }}
        />
        <ul
          data-slot="buy-box-assurances"
          aria-label="Our promises"
          className="grid grid-cols-3 gap-3 border-t pt-4"
        >
          {assurances.map(({ icon: Icon, title, detail }) => (
            <li key={title} className="flex flex-col gap-1.5 text-xs">
              <Icon aria-hidden className="size-5 text-muted-foreground" />
              <span className="font-medium">{title}</span>
              <span className="text-muted-foreground">{detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [image, setImage] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")

  return (
    <>
      <StoreHeader
        storeName={store.name}
        links={["Living", "Dining", "Bedroom", "Objects", "Stories"]}
        cart={cart}
        announcement={announcement}
      />
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-6 md:grid-cols-[1.25fr_1fr] md:gap-10 md:px-8 md:py-10 lg:gap-14">
        <Gallery
          images={product.images}
          index={image}
          onIndexChange={setImage}
          ratio={4 / 3}
          frameClassName="aspect-[4/3]"
          sizes="(min-width: 1152px) 600px, (min-width: 768px) 55vw, 100vw"
          className="md:sticky md:top-6 md:self-start"
        />
        <ReassuredBuyBox
          product={product}
          onImageChange={setImage}
          onAdd={(options) => {
            cart.add(product, 1, options)
            setAnnouncement(
              `Added ${product.title} in ${options.Fabric}. Your cart has ${itemCount(cart.count + 1)}.`
            )
          }}
        />
      </div>
    </>
  )
}
