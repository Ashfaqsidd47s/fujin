"use client"

import * as React from "react"

/*
 * The combobox pattern behind every variant: focus stays in the field while
 * ArrowUp and ArrowDown move a highlighted option, announced through
 * `aria-activedescendant`. Enter opens the highlighted option, or submits the
 * query when nothing is highlighted. Escape is left to the variant, because
 * what it closes differs (a dropdown, a sheet, a dialog).
 */
export function useListbox({
  ids,
  onOpen,
  onSubmit,
}: {
  /** Option ids in reading order. */
  ids: string[]
  onOpen: (id: string) => void
  onSubmit?: () => void
}) {
  const [highlighted, setHighlighted] = React.useState<string | null>(null)
  // When the results change and the highlighted option is gone, nothing is
  // highlighted: derived here rather than reset in an effect.
  const activeId = highlighted && ids.includes(highlighted) ? highlighted : null

  React.useEffect(() => {
    if (!activeId) return
    document.getElementById(activeId)?.scrollIntoView({ block: "nearest" })
  }, [activeId])

  const move = (step: 1 | -1) => {
    if (ids.length === 0) return
    const current = activeId ? ids.indexOf(activeId) : -1
    // Wraps at both ends, as Dawn's predictive search does.
    const next =
      current === -1
        ? step === 1
          ? 0
          : ids.length - 1
        : (current + step + ids.length) % ids.length
    setHighlighted(ids[next] ?? null)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === "ArrowDown") {
      event.preventDefault()
      move(1)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      move(-1)
    } else if (event.key === "Enter") {
      event.preventDefault()
      if (activeId) onOpen(activeId)
      else onSubmit?.()
    }
  }

  /** Spread on each option element. */
  const optionProps = (id: string) => ({
    id,
    role: "option" as const,
    "aria-selected": activeId === id,
    "data-highlighted": activeId === id || undefined,
    // Pointer and keyboard share one highlight, so they never disagree.
    onPointerMove: () => {
      if (activeId !== id) setHighlighted(id)
    },
    // Keep focus in the field when an option is pressed.
    onMouseDown: (event: React.MouseEvent) => event.preventDefault(),
  })

  return {
    activeId,
    clear: () => setHighlighted(null),
    onKeyDown,
    optionProps,
  }
}
