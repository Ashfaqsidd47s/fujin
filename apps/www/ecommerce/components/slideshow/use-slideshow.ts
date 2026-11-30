"use client"

import * as React from "react"

/*
 * Behaviour shared by the slideshow variants that change one slide at a
 * time: the current index, the direction of travel (so a variant can move
 * forwards and backwards correctly), arrow keys and swipe.
 *
 * Every change made through `go`, `next`, `prev`, the keys or a swipe is a
 * shopper's action and is reported through `onUserNavigate`, so a variant
 * with autoplay can stop it for good.
 */
export function useSlideshow({
  count,
  onUserNavigate,
}: {
  count: number
  onUserNavigate?: () => void
}) {
  const [state, setState] = React.useState({ index: 0, direction: 1 as 1 | -1 })

  const go = React.useCallback(
    (target: number, direction?: 1 | -1) => {
      setState((current) => {
        const index = ((target % count) + count) % count
        if (index === current.index) return current
        return {
          index,
          direction: direction ?? (index > current.index ? 1 : -1),
        }
      })
    },
    [count]
  )

  const step = React.useCallback(
    (delta: 1 | -1) => {
      setState((current) => ({
        index: (current.index + delta + count) % count,
        direction: delta,
      }))
    },
    [count]
  )

  const advance = React.useCallback(() => step(1), [step])

  const user = {
    go: (target: number) => {
      onUserNavigate?.()
      go(target)
    },
    next: () => {
      onUserNavigate?.()
      step(1)
    },
    prev: () => {
      onUserNavigate?.()
      step(-1)
    },
  }

  /* Left and right arrows anywhere in the carousel, except inside fields. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement
    if (target.closest("input, textarea, select, [role='radiogroup']")) return
    if (event.key === "ArrowRight") {
      event.preventDefault()
      user.next()
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      user.prev()
    }
  }

  /*
   * A horizontal swipe of 48px or more changes slide. Vertical movement is
   * left to the page (`touch-action: pan-y`), and a click that ends a swipe
   * is swallowed so it does not follow a link by accident.
   */
  const pointer = React.useRef<{ x: number; y: number } | null>(null)
  const swiped = React.useRef(false)
  const swipeProps = {
    style: { touchAction: "pan-y" } as React.CSSProperties,
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button !== 0) return
      pointer.current = { x: event.clientX, y: event.clientY }
      swiped.current = false
    },
    onPointerUp: (event: React.PointerEvent) => {
      const start = pointer.current
      pointer.current = null
      if (!start) return
      const dx = event.clientX - start.x
      const dy = event.clientY - start.y
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return
      swiped.current = true
      if (dx < 0) user.next()
      else user.prev()
    },
    onPointerCancel: () => {
      pointer.current = null
    },
    onClickCapture: (event: React.MouseEvent) => {
      if (!swiped.current) return
      swiped.current = false
      event.preventDefault()
      event.stopPropagation()
    },
  }

  return {
    index: state.index,
    direction: state.direction,
    count,
    /** Programmatic change (autoplay): not a shopper's action. Stable. */
    advance,
    ...user,
    onKeyDown,
    swipeProps,
  }
}

/** Whether the document is visible; autoplay holds in background tabs. */
export function usePageVisible() {
  return React.useSyncExternalStore(
    (notify) => {
      document.addEventListener("visibilitychange", notify)
      return () => document.removeEventListener("visibilitychange", notify)
    },
    () => document.visibilityState === "visible",
    () => true
  )
}
