"use client"

import * as React from "react"

import {
  burnDoor,
  mendDoor,
  playClosing,
  playOpening,
  shake,
  type Timeline,
} from "@/registry/fujin/lib/advent-calendar/advent-motion"

const REDUCED = "(prefers-reduced-motion: reduce)"

function subscribeMotion(notify: () => void) {
  const query = window.matchMedia(REDUCED)
  query.addEventListener("change", notify)
  return () => query.removeEventListener("change", notify)
}

export function useReducedMotion() {
  return React.useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(REDUCED).matches,
    () => false
  )
}

export interface UseAdventCalendarOptions {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * How a door opens: its leaf burns away from where it was pressed
   * (default), or swings open on its hinge.
   */
  doors?: "burn" | "swing"
}

/**
 * Open state for the advent calendar dialog, with room for the exit animation.
 *
 * `open` is what was asked for; `present` stays true while the panel shrinks
 * back into its trigger, so pass `present` to the dialog and `setOpen` to its
 * `onOpenChange`. The opening timeline starts when the popup mounts.
 */
export function useAdventCalendar({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  doors = "burn",
}: UseAdventCalendarOptions = {}) {
  const reducedMotion = useReducedMotion()
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolled

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setUncontrolled(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )

  // Closing keeps the dialog mounted until the exit animation is done.
  const [leaving, setLeaving] = React.useState(false)
  const [wasOpen, setWasOpen] = React.useState(open)
  if (wasOpen !== open) {
    setWasOpen(open)
    setLeaving(!open)
  }
  const present = open || leaving

  // Doors opened to show their event. Cleared once the dialog is gone.
  const [openDoors, setOpenDoors] = React.useState<readonly number[]>([])
  const toggleDoor = React.useCallback((day: number) => {
    setOpenDoors((open) =>
      open.includes(day) ? open.filter((d) => d !== day) : [...open, day]
    )
  }, [])

  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const backdropRef = React.useRef<HTMLDivElement | null>(null)
  const popupNode = React.useRef<HTMLDivElement | null>(null)

  // Doors on fire (or mending), so the next press or closing can stop them.
  const fires = React.useRef(new Map<number, Timeline>())
  /**
   * A door was pressed. One door is open at a time: opening one closes the
   * last. With `doors: "burn"` it burns open and closing mends it.
   */
  const pressDoor = React.useCallback(
    (
      day: number,
      leaf: HTMLElement,
      from: { x: number; y: number } | null
    ) => {
      const opening = !openDoors.includes(day)
      const closing = opening ? openDoors : [day]
      setOpenDoors(opening ? [day] : [])
      if (doors !== "burn") return

      const leafOf = (d: number) =>
        d === day
          ? leaf
          : (popupNode.current?.querySelector<HTMLElement>(
              `[data-slot=advent-calendar-door][data-day="${d}"] [data-slot=advent-calendar-door-leaf]`
            ) ?? null)
      const play = (
        d: number,
        run: (door: HTMLElement, el: HTMLElement) => Timeline | null
      ) => {
        fires.current.get(d)?.cancel()
        fires.current.delete(d)
        const el = leafOf(d)
        const door = el?.closest<HTMLElement>("[data-slot=advent-calendar-door]")
        const fire = el && door ? run(door, el) : null
        if (fire) fires.current.set(d, fire)
      }
      for (const d of closing) {
        play(d, (door, el) => mendDoor(door, el, reducedMotion))
      }
      if (opening) {
        play(day, (door, el) => burnDoor(door, el, from, reducedMotion))
      }
    },
    [doors, openDoors, reducedMotion]
  )

  const popupRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      popupNode.current = node
      if (!node) return
      const opening = playOpening(
        node,
        backdropRef.current,
        triggerRef.current,
        reducedMotion
      )
      const burning = fires.current
      return () => {
        opening.cancel()
        for (const fire of burning.values()) fire.cancel()
        burning.clear()
        popupNode.current = null
      }
    },
    [reducedMotion]
  )

  React.useEffect(() => {
    if (!leaving) return
    let done = false
    const popup = popupNode.current
    if (!popup) {
      queueMicrotask(() => {
        if (!done) setLeaving(false)
      })
      return () => {
        done = true
      }
    }
    const closing = playClosing(
      popup,
      backdropRef.current,
      triggerRef.current,
      reducedMotion
    )
    closing.finished.then(() => {
      done = true
      setLeaving(false)
      setOpenDoors([])
    })
    return () => {
      // Reopened mid-exit: snap back. Finished exits stay put until unmount.
      if (!done) closing.cancel()
      done = true
    }
  }, [leaving, reducedMotion])

  const refuse = React.useCallback(
    (el: HTMLElement) => shake(el, reducedMotion),
    [reducedMotion]
  )

  return {
    open,
    present,
    leaving,
    setOpen,
    reducedMotion,
    triggerRef,
    backdropRef,
    popupRef,
    /** Shake a locked door. */
    refuse,
    /** Days whose door is open, and a toggle for one. */
    openDoors,
    toggleDoor,
    /** Open or close a door as the user pressed it: burns it with `doors: "burn"`. */
    pressDoor,
    doors,
  }
}
