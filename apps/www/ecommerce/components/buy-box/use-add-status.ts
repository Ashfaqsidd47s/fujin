"use client"

import * as React from "react"

export type AddStatus = "idle" | "adding" | "added"

/*
 * The add-to-cart round trip: "adding" while the request is in flight,
 * "added" for a moment once it lands, then back to idle. The demo waits
 * `latency` ms to stand in for the network; a real store awaits its
 * `/cart/add` call instead. Clicks while a request is in flight are ignored,
 * so a double click never adds twice.
 */
export function useAddStatus({ latency = 550, hold = 1800 } = {}) {
  const [status, setStatus] = React.useState<AddStatus>("idle")
  const busy = React.useRef(false)
  const timers = React.useRef<number[]>([])

  React.useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const run = React.useCallback(
    (commit: () => void) => {
      if (busy.current) return
      busy.current = true
      // Emptied in place: the unmount cleanup holds this same array.
      timers.current.forEach((timer) => window.clearTimeout(timer))
      timers.current.length = 0
      setStatus("adding")
      timers.current.push(
        window.setTimeout(() => {
          commit()
          busy.current = false
          setStatus("added")
          timers.current.push(window.setTimeout(() => setStatus("idle"), hold))
        }, latency)
      )
    },
    [latency, hold]
  )

  return { status, run }
}
