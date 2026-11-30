"use client"

import * as React from "react"

/**
 * Whether a media query matches. `false` on the server and during hydration,
 * so only use it for things not painted on load, such as which edge a closed
 * drawer will open from.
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
