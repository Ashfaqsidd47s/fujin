"use client"

import type * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Store } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import type { Countdown } from "@/ecommerce/lib/use-countdown"
import { PageFiller } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

/*
 * Shared by the countdown-banner variants: the deadline helpers, the rolling
 * digits and the page the banner sits on.
 */

/**
 * The next `hourOfDay` (UTC) boundary of a repeating `periodHours` window.
 * Previews use it so a deadline always lands on a sensible clock time, such
 * as 17:00, instead of midnight UTC. A real store passes its fixed date.
 */
export function nextSlot(
  nowInSeconds: number,
  periodHours: number,
  hourOfDay = 0
) {
  const period = periodHours * 3600
  const offset = hourOfDay * 3600
  return Math.ceil((nowInSeconds + 1 - offset) / period) * period + offset
}

const endDateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
})

const shortDateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
})

/** "Thursday 3 December at 17:00 GMT", in the shopper's own time zone. */
export function formatEndDate(seconds: number) {
  const parts = endDateFormat.formatToParts(new Date(seconds * 1000))
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ""
  return `${get("weekday")} ${get("day")} ${get("month")} at ${get("hour")}:${get("minute")} ${get("timeZoneName")}`
}

/** "Thu 3 Dec, 17:00 GMT". */
export function formatShortDate(seconds: number) {
  const parts = shortDateFormat.formatToParts(new Date(seconds * 1000))
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ""
  return `${get("weekday")} ${get("day")} ${get("month")}, ${get("hour")}:${get("minute")} ${get("timeZoneName")}`
}

/**
 * One sentence for assistive tech. It is read when the shopper reaches the
 * timer, never announced on its own: a live region ticking every second
 * would drown out everything else.
 */
export function spokenCountdown(countdown: Countdown | null) {
  if (!countdown) return ""
  const { days, hours, minutes } = countdown
  const plural = (value: number, unit: string) =>
    `${value} ${unit}${value === 1 ? "" : "s"}`
  return [
    days > 0 ? plural(days, "day") : null,
    plural(hours, "hour"),
    plural(minutes, "minute"),
  ]
    .filter(Boolean)
    .join(", ")
    .concat(" left")
}

/*
 * Two digits that roll up as they change; only the digit that changed
 * moves. `MotionConfig` drops the roll under reduced motion, leaving a
 * plain swap. Before hydration the time is unknown, so dashes hold the
 * space instead of a wrong number.
 */
export function RollingDigits({
  value,
  className,
}: {
  value: number | null
  className?: string
}) {
  const digits =
    value === null ? ["–", "–"] : [...String(value).padStart(2, "0")]

  return (
    <span aria-hidden className={cn("flex tabular-nums", className)}>
      {digits.map((digit, position) => (
        <span
          key={position}
          className="relative inline-block h-[1.1em] w-[0.6em] overflow-hidden"
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={digit}
              initial={{ y: "70%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-70%", opacity: 0 }}
              transition={{ duration: duration.base, ease: ease.out }}
              className="absolute inset-0 text-center leading-[1.1]"
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  )
}

/* The bag in the header, with a count that bumps when something is added. */
function BagCount({ count }: { count: number }) {
  return (
    <span
      data-slot="demo-bag"
      role="img"
      aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
      className="relative"
    >
      <ShoppingBagIcon aria-hidden className="size-5" />
      <span
        key={count}
        aria-hidden
        className={cn(
          "absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-primary text-[0.625rem] font-medium text-primary-foreground tabular-nums",
          count === 0 && "invisible",
          "motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-50"
        )}
      >
        {count}
      </span>
    </span>
  )
}

/*
 * Preview scaffolding only: a plain store header above the section and
 * placeholder content below it, so the banner is seen inside a home page.
 */
export function DemoPage({
  store,
  links,
  bagCount,
  below,
  children,
}: {
  store: Store
  links: string[]
  /** Pass a count when the section can add to the bag. */
  bagCount?: number
  /** Preview controls and hints, shown between the section and the page. */
  below?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <header className="flex h-14 items-center justify-between border-b px-4 md:px-8">
        <span aria-hidden className="font-serif text-xl tracking-tight">
          {store.name}
        </span>
        <span aria-hidden className="hidden gap-7 text-sm lg:flex">
          {links.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </span>
        <span className="flex items-center gap-4 text-muted-foreground">
          <SearchIcon aria-hidden className="size-5" />
          <UserIcon aria-hidden className="hidden size-5 sm:block" />
          {bagCount === undefined ? (
            <ShoppingBagIcon aria-hidden className="size-5" />
          ) : (
            <BagCount count={bagCount} />
          )}
        </span>
      </header>
      <main>
        {children}
        {below}
        <PageFiller rows={2} />
      </main>
    </div>
  )
}
