"use client"

import * as React from "react"
import { flushSync } from "react-dom"

/*
 * Behaviour for a row of mega-menu triggers and their panels, shared by
 * every variant. No markup or class names here: the variants own the look.
 *
 * - Hover opens after a 150ms intent delay (Horizon's HOVER_COMMIT_DELAY_MS),
 *   so a pointer sweeping across the bar does not flash panels open.
 * - Keyboard focus opens at once; so do click, Enter, Space and ArrowDown.
 * - Leaving trigger and panel closes after a 300ms grace period, and only if
 *   hover opened it: a menu the shopper clicked open stays until dismissed.
 * - While a panel is open, crossing another trigger on the way down into the
 *   panel does not switch to it: if the pointer is inside the triangle from
 *   its last position to the panel's top corners, it is aiming at the panel,
 *   and the switch waits until the pointer rests (the "diagonal problem").
 * - Escape closes and returns focus to the trigger. Pressing outside, or
 *   tabbing out, closes.
 */

export type Point = { x: number; y: number }

function side(p: Point, a: Point, b: Point) {
  return (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y)
}

export function inTriangle(p: Point, a: Point, b: Point, c: Point) {
  const d1 = side(p, a, b)
  const d2 = side(p, b, c)
  const d3 = side(p, c, a)
  const negative = d1 < 0 || d2 < 0 || d3 < 0
  const positive = d1 > 0 || d2 > 0 || d3 > 0
  return !(negative && positive)
}

/**
 * Is a pointer that moved from `from` to `to` heading for the near edge of
 * `rect`? `edge` is the edge it would enter by.
 */
export function isAimingAt(
  from: Point | null,
  to: Point,
  rect: DOMRect,
  edge: "top" | "left"
) {
  if (!from || (from.x === to.x && from.y === to.y)) return false
  const corners: [Point, Point] =
    edge === "top"
      ? [
          { x: rect.left, y: rect.top },
          { x: rect.right, y: rect.top },
        ]
      : [
          { x: rect.left, y: rect.top },
          { x: rect.left, y: rect.bottom },
        ]
  return inTriangle(to, from, corners[0], corners[1])
}

type OpenedBy = "hover" | "focus" | "click"

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useMegaMenu({
  hoverDelay = 150,
  closeDelay = 300,
}: { hoverDelay?: number; closeDelay?: number } = {}) {
  const baseId = React.useId()
  const [openId, setOpenId] = React.useState<string | null>(null)
  // True when one panel replaced another: the swap is instant, only the new
  // content fades. Revealing from closed is the full clip animation.
  const [switching, setSwitching] = React.useState(false)

  const rootRef = React.useRef<HTMLElement>(null)
  const current = React.useRef<string | null>(null)
  const openedBy = React.useRef<OpenedBy>("click")
  const openTimer = React.useRef(0)
  const closeTimer = React.useRef(0)
  const lastPoint = React.useRef<Point | null>(null)
  const suppressFocusOpen = React.useRef(false)

  const triggerId = React.useCallback(
    (id: string) => `${baseId}-trigger-${id}`,
    [baseId]
  )
  const panelId = React.useCallback(
    (id: string) => `${baseId}-panel-${id}`,
    [baseId]
  )

  const clearTimers = () => {
    window.clearTimeout(openTimer.current)
    window.clearTimeout(closeTimer.current)
  }

  const show = (id: string, by: OpenedBy) => {
    clearTimers()
    if (current.current === id) {
      // An explicit click or key press upgrades a hover-opened menu so it no
      // longer closes when the pointer wanders off.
      if (by !== "hover") openedBy.current = by
      return
    }
    setSwitching(current.current !== null)
    openedBy.current = by
    current.current = id
    setOpenId(id)
  }

  const hide = React.useCallback(() => {
    window.clearTimeout(openTimer.current)
    window.clearTimeout(closeTimer.current)
    current.current = null
    setSwitching(false)
    setOpenId(null)
  }, [])

  const focusTrigger = (id: string) => {
    suppressFocusOpen.current = true
    document.getElementById(triggerId(id))?.focus()
    suppressFocusOpen.current = false
  }

  const scheduleOpen = (id: string) => {
    window.clearTimeout(openTimer.current)
    openTimer.current = window.setTimeout(() => show(id, "hover"), hoverDelay)
  }

  const scheduleClose = () => {
    if (openedBy.current !== "hover") return
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(hide, closeDelay)
  }

  /* Pointer aiming at the open panel? Then hovering this trigger can wait. */
  const aimingAtOpenPanel = (to: Point) => {
    const open = current.current
    if (!open) return false
    const panel = document.getElementById(panelId(open))
    if (!panel) return false
    return isAimingAt(
      lastPoint.current,
      to,
      panel.getBoundingClientRect(),
      "top"
    )
  }

  React.useEffect(() => {
    if (!openId) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) hide()
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [openId, hide])

  React.useEffect(() => {
    const timers = { open: openTimer, close: closeTimer }
    return () => {
      window.clearTimeout(timers.open.current)
      window.clearTimeout(timers.close.current)
    }
  }, [])

  const getRootProps = () => ({
    ref: rootRef,
    onPointerMove: (event: React.PointerEvent) => {
      lastPoint.current = { x: event.clientX, y: event.clientY }
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key !== "Escape" || !current.current) return
      event.preventDefault()
      const id = current.current
      hide()
      focusTrigger(id)
    },
    onBlur: (event: React.FocusEvent) => {
      const next = event.relatedTarget as Node | null
      // Only a move to somewhere else on the page closes. Focus falling to
      // the body (a press on empty panel space) does not.
      if (next && !event.currentTarget.contains(next)) hide()
    },
  })

  const getTriggerProps = (id: string) => {
    const open = openId === id
    return {
      id: triggerId(id),
      type: "button" as const,
      "aria-expanded": open,
      "aria-controls": panelId(id),
      "data-open": open || undefined,
      onPointerEnter: (event: React.PointerEvent) => {
        if (event.pointerType !== "mouse") return
        window.clearTimeout(closeTimer.current)
        if (current.current !== id) scheduleOpen(id)
      },
      onPointerMove: (event: React.PointerEvent) => {
        if (event.pointerType !== "mouse" || current.current === id) return
        // Still travelling towards the open panel: restart the wait.
        if (aimingAtOpenPanel({ x: event.clientX, y: event.clientY })) {
          scheduleOpen(id)
        }
      },
      onPointerLeave: (event: React.PointerEvent) => {
        if (event.pointerType !== "mouse") return
        window.clearTimeout(openTimer.current)
        scheduleClose()
      },
      onFocus: (event: React.FocusEvent<HTMLElement>) => {
        if (suppressFocusOpen.current) return
        if (event.currentTarget.matches(":focus-visible")) show(id, "focus")
      },
      onClick: () => {
        if (current.current === id && openedBy.current === "click") hide()
        else show(id, "click")
      },
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key !== "ArrowDown") return
        event.preventDefault()
        // The panel is inert until it renders open, so render it now.
        flushSync(() => show(id, "click"))
        document
          .getElementById(panelId(id))
          ?.querySelector<HTMLElement>(FOCUSABLE)
          ?.focus()
      },
    }
  }

  const getPanelProps = (id: string) => {
    const open = openId === id
    return {
      id: panelId(id),
      "data-open": open || undefined,
      "data-switching": switching || undefined,
      inert: !open,
      onPointerEnter: (event: React.PointerEvent) => {
        if (event.pointerType !== "mouse") return
        // Arrived: cancel any pending close, and any switch that the trip
        // across another trigger may have queued.
        clearTimers()
      },
      onPointerLeave: (event: React.PointerEvent) => {
        if (event.pointerType !== "mouse") return
        scheduleClose()
      },
    }
  }

  return {
    openId,
    close: hide,
    getRootProps,
    getTriggerProps,
    getPanelProps,
  }
}

export type MegaMenu = ReturnType<typeof useMegaMenu>
