"use client"

import * as React from "react"

/**
 * Whether a media query matches, kept in sync as the window changes. `false`
 * on the server and during hydration, so markup never mismatches; only use
 * it for things that are not visible on first paint, such as which edge a
 * closed drawer will open from.
 */
export function useMediaQuery(query: string) {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    [query]
  )
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}
