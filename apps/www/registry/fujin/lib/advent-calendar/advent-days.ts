import * as React from "react"

/*
 * Date logic for the advent calendar: which doors are open, which one is
 * today, when the next one opens. Pure functions plus a shared clock that
 * only ticks while something on the page listens to it.
 */

export const ADVENT_DAYS = 24

/** What is behind a door: a release, a talk, a live stream… */
export interface AdventEvent {
  day: number
  title: string
  /** Shown as written, e.g. "18:00 CET". */
  time?: string
  description?: string
  /** A short kind, e.g. "Live" or "Release". */
  tag?: string
  tone?: "default" | "info" | "success" | "warning" | "destructive"
  href?: string
}

export type AdventDoorState = "open" | "today" | "locked"

export interface AdventDay {
  day: number
  date: Date
  state: AdventDoorState
  /** Doors away from today; drives the order the labels print in. */
  distance: number
}

export interface AdventCalendarState {
  year: number
  /** 0 before December 1st, 1-24 during advent, 25 once it is over. */
  today: number
  days: AdventDay[]
  /** When the next door opens, or null once every door is open. */
  nextAt: Date | null
}

/** Which advent day `date` falls on for `year`: 0 before, 1-24, 25 after. */
export function resolveAdventDay(date: Date, year: number): number {
  if (date.getFullYear() < year) return 0
  if (date.getFullYear() > year) return ADVENT_DAYS + 1
  if (date.getMonth() < 11) return 0
  return Math.min(date.getDate(), ADVENT_DAYS + 1)
}

export function adventCalendar(
  now: number,
  options: { year?: number; today?: number | Date } = {}
): AdventCalendarState {
  const clock = new Date(now)
  const pinned = options.today
  const year =
    options.year ??
    (pinned instanceof Date ? pinned.getFullYear() : clock.getFullYear())
  const today =
    typeof pinned === "number"
      ? Math.max(0, Math.min(ADVENT_DAYS + 1, Math.round(pinned)))
      : resolveAdventDay(pinned ?? clock, year)

  const anchor = Math.max(1, Math.min(ADVENT_DAYS, today))
  const days: AdventDay[] = []
  for (let day = 1; day <= ADVENT_DAYS; day++) {
    days.push({
      day,
      date: new Date(year, 11, day),
      state: day < today ? "open" : day === today ? "today" : "locked",
      distance: Math.abs(day - anchor),
    })
  }

  let nextAt: Date | null = null
  if (today === 0) nextAt = new Date(year, 11, 1)
  else if (today < ADVENT_DAYS) {
    // The next local midnight, so a pinned `today` still counts down sensibly.
    nextAt = new Date(
      clock.getFullYear(),
      clock.getMonth(),
      clock.getDate() + 1
    )
  }

  return { year, today, days, nextAt }
}

/**
 * Ms after the doors land before a door's label prints. Today goes first and
 * the rest ripple outwards, quick at first and slowing down (measured from the
 * reference: 60, 96, 130, 162 … 460ms).
 */
export function printDelay(distance: number): number {
  const k = Math.min(distance, 22)
  return Math.round(60 + 36 * k - 0.8 * k * (k - 1))
}

export function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

/* ---------------------------------------------------------------- clock -- */

interface Clock {
  value: number
  listeners: Set<() => void>
  timer?: ReturnType<typeof setInterval>
}

const clocks = new Map<number, Clock>()

function clockFor(interval: number): Clock {
  let clock = clocks.get(interval)
  if (!clock) {
    clock = { value: 0, listeners: new Set() }
    clocks.set(interval, clock)
  }
  return clock
}

const serverNow = () => null

/**
 * `Date.now()`, refreshed every `interval` ms while mounted. Null during
 * server rendering and hydration, so dates never cause a mismatch.
 */
export function useNow(interval = 1000): number | null {
  const subscribe = React.useCallback(
    (notify: () => void) => {
      const clock = clockFor(interval)
      clock.listeners.add(notify)
      if (clock.listeners.size === 1) {
        if (!clock.value) clock.value = Date.now()
        clock.timer = setInterval(() => {
          clock.value = Date.now()
          for (const listener of clock.listeners) listener()
        }, interval)
      }
      return () => {
        clock.listeners.delete(notify)
        if (!clock.listeners.size) {
          clearInterval(clock.timer)
          clock.value = 0
        }
      }
    },
    [interval]
  )
  const read = React.useCallback(() => {
    const clock = clockFor(interval)
    if (!clock.value) clock.value = Date.now()
    return clock.value
  }, [interval])
  return React.useSyncExternalStore(subscribe, read, serverNow)
}
