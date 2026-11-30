"use client"

import * as React from "react"

function subscribeToSeconds(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000)
  return () => window.clearInterval(timer)
}

const currentSecond = () => Math.floor(Date.now() / 1000)
const noSecondOnServer = () => null

/**
 * The current Unix time in whole seconds, ticking once a second. `null`
 * during server rendering and hydration, so markup never mismatches.
 */
export function useNowInSeconds() {
  return React.useSyncExternalStore(
    subscribeToSeconds,
    currentSecond,
    noSecondOnServer
  )
}

/**
 * A deadline that is always in the future: the end of the current
 * `periodHours` window. Previews use it so a countdown never reads zero.
 * A real store passes its campaign's end date instead.
 */
export function rollingDeadline(nowInSeconds: number, periodHours: number) {
  const period = periodHours * 3600
  return Math.ceil((nowInSeconds + 1) / period) * period
}

export type Countdown = {
  days: number
  hours: number
  minutes: number
  seconds: number
  /** Whole seconds left. 0 once the deadline has passed. */
  total: number
}

export function getCountdown(
  deadlineInSeconds: number,
  nowInSeconds: number
): Countdown {
  const total = Math.max(0, deadlineInSeconds - nowInSeconds)
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    total,
  }
}

/**
 * Counts down to `getDeadline(now)`. Returns `null` until the component has
 * hydrated; render a fixed-width placeholder for that case.
 */
export function useCountdown(
  getDeadline: (nowInSeconds: number) => number
): Countdown | null {
  const now = useNowInSeconds()
  if (now === null) return null
  return getCountdown(getDeadline(now), now)
}
