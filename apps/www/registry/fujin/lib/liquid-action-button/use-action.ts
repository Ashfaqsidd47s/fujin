"use client"

import * as React from "react"
import { flushSync } from "react-dom"

import { sweepFrom, type SweepOptions } from "@/registry/fujin/lib/liquid-sweep/sweep"

export type ActionState = "idle" | "pending" | "done" | "error"

export type ActionSweep = Pick<SweepOptions, "colors"> & {
  /** Changes the page behind the wave: a state update or a navigation. */
  change?: () => void
}

type ActionOptions = {
  onAction: () => unknown
  onActionError?: (error: unknown) => void
  resetAfter: number
  resetKey: unknown
  sweep: boolean | ActionSweep
}

/**
 * One async action at a time: idle, pending, then done or error. Presses
 * while it is pending or done do nothing. A new `resetKey` goes back to idle
 * from any state, and the result of an action still running is dropped.
 */
export function useAction({
  onAction,
  onActionError,
  resetAfter,
  resetKey,
  sweep,
}: ActionOptions) {
  const [state, setState] = React.useState<ActionState>("idle")
  /* Labels change with motion only after a first press, not on page load. */
  const [touched, setTouched] = React.useState(false)
  const [key, setKey] = React.useState(resetKey)
  const latest = React.useRef(0)

  if (!Object.is(key, resetKey)) {
    setKey(resetKey)
    setState("idle")
  }
  React.useEffect(
    () => () => {
      latest.current += 1
    },
    [resetKey]
  )

  React.useEffect(() => {
    if (state !== "done" || resetAfter <= 0) return
    const timer = setTimeout(() => setState("idle"), resetAfter)
    return () => clearTimeout(timer)
  }, [state, resetAfter])

  const run = async (button: HTMLElement) => {
    if (state === "pending" || state === "done") return
    const id = ++latest.current
    const current = () => id === latest.current
    setTouched(true)
    setState("pending")
    try {
      await onAction()
    } catch (error) {
      if (current()) setState("error")
      onActionError?.(error)
      return
    }
    if (!current()) return
    if (!sweep) {
      setState("done")
      return
    }
    const { colors, change } = sweep === true ? {} : sweep
    sweepFrom(button, {
      colors,
      // The new page has to be there when this returns.
      change: () => {
        if (!current()) return
        flushSync(() => {
          setState("done")
          change?.()
        })
      },
    })
  }

  return { state, touched, run }
}
