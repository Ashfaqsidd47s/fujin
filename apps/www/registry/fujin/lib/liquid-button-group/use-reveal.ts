"use client"

import * as React from "react"

/* How long a word stays after the finger that brought it has lifted, ms. */
const STAY = 900

/**
 * The word beside an icon. `word` goes on the word itself and gives its box
 * `--word`, the width to open to. `touch` goes on the button: a finger has no
 * hover, so it sets `data-touched` while it is down and for a moment after.
 */
export function useReveal() {
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const word = React.useCallback((node: HTMLElement | null) => {
    const box = node?.parentElement
    if (!node || !box) return
    const observer = new ResizeObserver(() => {
      box.style.setProperty("--word", getComputedStyle(node).width)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const lift = (event: React.PointerEvent<HTMLElement>) => {
    const button = event.currentTarget
    clearTimeout(timer.current)
    timer.current = setTimeout(() => delete button.dataset.touched, STAY)
  }
  const touch = {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") return
      clearTimeout(timer.current)
      event.currentTarget.dataset.touched = ""
    },
    onPointerUp: lift,
    onPointerCancel: lift,
  }

  return { word, touch }
}
