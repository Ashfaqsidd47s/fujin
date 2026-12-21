"use client"

import * as React from "react"

type Source = {
  trigger: (node: HTMLElement | null) => void
  /** The glass the menu grows out of: the trigger's group, or the trigger. */
  find: () => HTMLElement | null
}

export const SourceContext = React.createContext<Source | null>(null)

export function useSource(): Source {
  const trigger = React.useRef<HTMLElement | null>(null)
  return React.useMemo(
    () => ({
      trigger: (node) => {
        trigger.current = node
      },
      find: () =>
        trigger.current?.closest<HTMLElement>("[data-liquid-source]") ?? trigger.current,
    }),
    []
  )
}

export function useMenuSource() {
  const source = React.useContext(SourceContext)
  if (!source) throw new Error("Use this inside <LiquidMenu>.")
  return source
}
