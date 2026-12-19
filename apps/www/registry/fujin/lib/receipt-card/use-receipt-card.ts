"use client"

import * as React from "react"

import {
  hangBeadChain,
  type BeadChain,
} from "@/registry/fujin/lib/receipt-card/bead-chain"

/**
 * Behaviour for `receipt-card`, with no markup:
 *
 * - `seen`: the receipt prints once it scrolls into view (or on mount).
 * - `open`: rolled up (true) or down; controlled or uncontrolled.
 * - The bead chain: drag the pull past the line and let go, or tap it, or
 *   press Enter/Space on it. With reduced motion there is no simulation and
 *   the pull is a plain toggle button.
 * - Tilt: `--tx`/`--ty` (-1 to 1) on the root follow a hovering pointer.
 */

export type UseReceiptCardOptions = {
  /** Controlled: rolled up. */
  open?: boolean
  /** Uncontrolled initial state. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * When the receipt prints: as it scrolls into view, on mount, or never
   * (`false` shows it already printed).
   */
  print?: "view" | "mount" | false
  /** Tilt toward a hovering mouse or pen. */
  tilt?: boolean
  /** Ms after printing before the chain sways once to be noticed. `false` never sways. */
  notice?: number | false
}

const REDUCE = "(prefers-reduced-motion: reduce)"

/** The motion setting, kept in step if it changes while the page is open. */
export function useReducedMotion() {
  return React.useSyncExternalStore(
    (changed) => {
      const query = window.matchMedia(REDUCE)
      query.addEventListener("change", changed)
      return () => query.removeEventListener("change", changed)
    },
    () => window.matchMedia(REDUCE).matches,
    () => false
  )
}

/** True once `print` says the receipt should be out, and stays true. */
function usePrinted(
  ref: React.RefObject<HTMLElement | null>,
  print: UseReceiptCardOptions["print"]
) {
  const [printed, setPrinted] = React.useState(print === false)

  React.useEffect(() => {
    const el = ref.current
    if (!el || printed) return
    if (print === "mount") {
      // One frame in the start position first, so the transition plays.
      const frame = requestAnimationFrame(() => setPrinted(true))
      return () => cancelAnimationFrame(frame)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setPrinted(true)
          observer.disconnect()
        }
      },
      { threshold: 0.3 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, print, printed])

  return printed
}

/** Eases `--tx`/`--ty` on the element toward the pointer, back to 0 when it leaves. */
function useTilt(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  React.useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia(REDUCE).matches
    ) {
      return
    }
    let frame = 0
    let x = 0
    let y = 0
    let tx = 0
    let ty = 0
    const loop = () => {
      x += (tx - x) * 0.12
      y += (ty - y) * 0.12
      el.style.setProperty("--tx", x.toFixed(4))
      el.style.setProperty("--ty", y.toFixed(4))
      frame =
        Math.abs(tx - x) + Math.abs(ty - y) > 0.001
          ? requestAnimationFrame(loop)
          : 0
    }
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(loop)
    }
    const clamp = (v: number) => Math.min(1, Math.max(-1, v))
    const move = (event: PointerEvent) => {
      const r = el.getBoundingClientRect()
      tx = clamp(((event.clientX - r.left) / r.width) * 2 - 1)
      ty = clamp(((event.clientY - r.top) / r.height) * 2 - 1)
      kick()
    }
    const leave = () => {
      tx = 0
      ty = 0
      kick()
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerleave", leave)
      cancelAnimationFrame(frame)
      el.style.removeProperty("--tx")
      el.style.removeProperty("--ty")
    }
  }, [ref, enabled])
}

export function useReceiptCard({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  print = "view",
  tilt = true,
  notice = 3200,
}: UseReceiptCardOptions = {}) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const beadsRef = React.useRef<SVGGElement>(null)
  const wheelRef = React.useRef<SVGGElement>(null)
  const pullRef = React.useRef<HTMLButtonElement>(null)

  const chain = React.useRef<BeadChain | null>(null)
  /** The hand on the pull: where it took hold, and whether it has moved since. */
  const hand = React.useRef<{
    dx: number
    dy: number
    x: number
    y: number
    moved: boolean
  } | null>(null)
  const dragged = React.useRef(false)

  const reducedMotion = useReducedMotion()
  const printed = usePrinted(rootRef, print)
  useTilt(rootRef, tilt)

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolledOpen
  const isControlled = openProp !== undefined

  const setOpen = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next)
    onOpenChange?.(next)
  }
  const toggle = () => setOpen(!open)

  /** Ready: dragged far enough that letting go rolls the receipt. */
  const [ready, setReady] = React.useState(false)

  React.useEffect(() => {
    const parts = {
      box: rootRef.current,
      beads: beadsRef.current,
      wheel: wheelRef.current,
      pull: pullRef.current,
    }
    if (reducedMotion || !parts.box || !parts.beads || !parts.wheel || !parts.pull) {
      return
    }
    const c = hangBeadChain({
      box: parts.box,
      beads: parts.beads,
      wheel: parts.wheel,
      pull: parts.pull,
    })
    chain.current = c
    return () => {
      c.stop()
      chain.current = null
    }
  }, [reducedMotion])

  React.useEffect(() => {
    chain.current?.setOpen(open)
  }, [open])

  React.useEffect(() => {
    if (!printed || notice === false) return
    const timer = setTimeout(() => chain.current?.sway(260), notice)
    return () => clearTimeout(timer)
  }, [printed, notice])

  const drop = (roll: boolean) => {
    const h = hand.current
    hand.current = null
    setReady(false)
    if (!h?.moved) return
    dragged.current = true
    chain.current?.letGo()
    if (roll) toggle()
  }

  const pullHandlers = {
    onPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
      dragged.current = false
      const c = chain.current
      if (event.button !== 0 || !c) return
      const end = c.end()
      event.currentTarget.setPointerCapture(event.pointerId)
      hand.current = {
        dx: event.clientX - end.x,
        dy: event.clientY - end.y,
        x: event.clientX,
        y: event.clientY,
        moved: false,
      }
    },
    onPointerMove(event: React.PointerEvent<HTMLButtonElement>) {
      const h = hand.current
      const c = chain.current
      if (!h || !c) return
      if (!h.moved && Math.hypot(event.clientX - h.x, event.clientY - h.y) < 5) {
        return
      }
      h.moved = true
      setReady(c.hold(event.clientX - h.dx, event.clientY - h.dy))
    },
    onPointerUp() {
      drop(ready)
    },
    onPointerCancel() {
      drop(false)
    },
    onClick(event: React.MouseEvent<HTMLButtonElement>) {
      // The click that ends a drag is not another pull; one from the keyboard (detail 0) always is.
      if (dragged.current && event.detail > 0) return
      const c = chain.current
      if (c) c.tug(toggle)
      else toggle()
    },
  }

  return {
    rootRef,
    beadsRef,
    wheelRef,
    pullRef,
    open,
    setOpen,
    toggle,
    printed,
    ready,
    reducedMotion,
    pullHandlers,
  }
}
