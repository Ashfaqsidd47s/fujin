"use client"

import * as React from "react"

export type ConfirmState = "idle" | "pending" | "done" | "error"

/** A new object for every change, so failing twice in a row counts as two. */
export type Confirmation = { state: ConfirmState }

type ConfirmOptions = {
  onConfirm: () => unknown
  onConfirmError?: (error: unknown) => void
  resetAfter: number
}

/** Runs one action at a time and says how it went. */
export function useConfirm({ onConfirm, onConfirmError, resetAfter }: ConfirmOptions) {
  const [confirmation, setConfirmation] = React.useState<Confirmation>({ state: "idle" })
  const alive = React.useRef(true)
  const { state } = confirmation

  React.useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  React.useEffect(() => {
    if (state !== "done" || resetAfter <= 0) return
    const timer = setTimeout(() => setConfirmation({ state: "idle" }), resetAfter)
    return () => clearTimeout(timer)
  }, [state, resetAfter])

  const run = async () => {
    setConfirmation({ state: "pending" })
    try {
      await onConfirm()
      if (alive.current) setConfirmation({ state: "done" })
    } catch (error) {
      if (alive.current) setConfirmation({ state: "error" })
      onConfirmError?.(error)
    }
  }

  return { confirmation, run }
}
