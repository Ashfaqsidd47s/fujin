"use client"

import * as React from "react"

/*
 * Opening hours and "open now", read on each shop's own clock. Nothing here
 * runs on the server: the current time is `null` until the page has
 * hydrated, so server and client markup always match.
 */

/** Opening and closing time as decimal hours: 7.5 is 7:30 am. */
export type Hours = readonly [open: number, close: number] | null
/** Sunday first, matching `Date.getDay()`. */
export type Week = readonly [Hours, Hours, Hours, Hours, Hours, Hours, Hours]

export const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const

/** Monday first: how people read a week of opening hours. */
export const weekOrder = [1, 2, 3, 4, 5, 6, 0] as const

const shortDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

/** "7 am", "7:30 pm", "12 pm". */
export function timeLabel(hours: number) {
  const whole = Math.floor(hours)
  const minutes = Math.round((hours - whole) * 60)
  const suffix = whole >= 12 && whole < 24 ? "pm" : "am"
  const hour12 = whole % 12 === 0 ? 12 : whole % 12
  return minutes === 0
    ? `${hour12} ${suffix}`
    : `${hour12}:${String(minutes).padStart(2, "0")} ${suffix}`
}

/** "7 am – 6 pm" or "Closed". */
export function rangeLabel(hours: Hours) {
  return hours ? `${timeLabel(hours[0])} – ${timeLabel(hours[1])}` : "Closed"
}

const clocks = new Map<string, Intl.DateTimeFormat>()
function clockFor(timeZone: string) {
  let clock = clocks.get(timeZone)
  if (!clock) {
    clock = new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hourCycle: "h23",
    })
    clocks.set(timeZone, clock)
  }
  return clock
}

/** Day of the week (Sunday 0) and decimal hour in a time zone. */
export function localTime(timeZone: string, nowInSeconds: number) {
  const parts = clockFor(timeZone).formatToParts(new Date(nowInSeconds * 1000))
  const day = shortDays.indexOf(
    parts.find((part) => part.type === "weekday")?.value ?? ""
  )
  const hour =
    Number(parts.find((part) => part.type === "hour")?.value) +
    Number(parts.find((part) => part.type === "minute")?.value) / 60
  return { day, hour }
}

export type OpenState = {
  open: boolean
  /** Within the last hour before closing. */
  closingSoon: boolean
  /** "Open · closes 6 pm", "Closes in 40 min", "Closed · opens 8 am tomorrow". */
  label: string
  /** Today's index in `Week`, on the shop's clock. */
  today: number
  /** Closing time when open, as "6 pm". */
  closes: string | null
}

export function openState(
  week: Week,
  timeZone: string,
  nowInSeconds: number
): OpenState {
  const { day, hour } = localTime(timeZone, nowInSeconds)
  const today = week[day] ?? null

  if (today && hour >= today[0] && hour < today[1]) {
    const minutesLeft = Math.ceil((today[1] - hour) * 60)
    const closingSoon = minutesLeft <= 60
    return {
      open: true,
      closingSoon,
      label: closingSoon
        ? `Open · closes in ${minutesLeft} min`
        : `Open · closes ${timeLabel(today[1])}`,
      today: day,
      closes: timeLabel(today[1]),
    }
  }

  for (let ahead = 0; ahead < 7; ahead++) {
    const index = (day + ahead) % 7
    const hours = week[index]
    if (!hours) continue
    if (ahead === 0 && hour >= hours[0]) continue
    const when =
      ahead === 0 ? "" : ahead === 1 ? " tomorrow" : ` ${dayNames[index]}`
    return {
      open: false,
      closingSoon: false,
      label: `Closed · opens ${timeLabel(hours[0])}${when}`,
      today: day,
      closes: null,
    }
  }

  return {
    open: false,
    closingSoon: false,
    label: "Closed",
    today: day,
    closes: null,
  }
}

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000)
  return () => window.clearInterval(timer)
}
/* The snapshot only changes once a minute, so React re-renders once a minute. */
const currentMinute = () => Math.floor(Date.now() / 60000) * 60
const nothingOnServer = () => null

/**
 * The current time in seconds, rounded down to the minute: enough for
 * opening hours. `null` on the server and during hydration.
 */
export function useNowByMinute() {
  return React.useSyncExternalStore(subscribe, currentMinute, nothingOnServer)
}
