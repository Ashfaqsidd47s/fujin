"use client"

import * as React from "react"

/*
 * Behaviour only, no markup: the zoom and pan state for one photo inside a
 * stage, plus the gesture handlers that drive it. Modelled on Horizon's
 * `drag-zoom-wrapper`: pinch, drag and double-tap, with buttons and keys as
 * the non-gesture route to the same result (WCAG 2.5.7).
 *
 * Coordinates are in CSS pixels relative to the stage centre. The photo is
 * laid out with `object-fit: contain`, then transformed with
 * `translate(x, y) scale(scale)` around its centre.
 */

export const MIN_SCALE = 1
export const MAX_SCALE = 4
/** Where a double-tap or the first press of "zoom in" lands. */
export const TAP_SCALE = 2.5
const DOUBLE_TAP_MS = 300
const TAP_SLOP = 8
const SWIPE_DISTANCE = 64

export type ZoomState = {
  scale: number
  x: number
  y: number
  /** Ease into this state (buttons, double-tap) or follow it exactly (gestures). */
  animate: boolean
}

const identity: ZoomState = { scale: 1, x: 0, y: 0, animate: true }

type Point = { x: number; y: number }

function clampValue(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function useZoomPan({
  ratio,
  onSwipe,
}: {
  /** The photo's width / height. */
  ratio: number
  /** A horizontal swipe while not zoomed: 1 = next, -1 = previous. */
  onSwipe: (direction: 1 | -1) => void
}) {
  const [zoom, setZoom] = React.useState<ZoomState>(identity)
  /** Horizontal drag offset while swiping between photos at 1×. */
  const [swipeX, setSwipeX] = React.useState(0)
  const stage = React.useRef<HTMLElement | null>(null)
  const pointers = React.useRef(new Map<number, Point>())
  const gesture = React.useRef<
    | { kind: "pan"; start: Point; from: ZoomState }
    | { kind: "swipe"; start: Point }
    | { kind: "pinch"; distance: number; mid: Point; from: ZoomState }
    | null
  >(null)
  const press = React.useRef<{ at: number; point: Point; moved: boolean }>(null)
  const lastTap = React.useRef<{ at: number; point: Point } | null>(null)

  /** The photo's laid-out size at 1× inside the current stage. */
  const fit = React.useCallback(() => {
    const node = stage.current
    if (!node) return null
    const width = node.clientWidth
    const height = node.clientHeight
    const photoWidth = Math.min(width, height * ratio)
    return { width, height, photoWidth, photoHeight: photoWidth / ratio }
  }, [ratio])

  /** Keeps the photo's edges from pulling away from the stage's edges. */
  const clamp = React.useCallback(
    (next: ZoomState): ZoomState => {
      const box = fit()
      const scale = clampValue(next.scale, MIN_SCALE, MAX_SCALE)
      if (!box || scale <= MIN_SCALE)
        return { ...identity, animate: next.animate }
      const maxX = Math.max(0, (box.photoWidth * scale - box.width) / 2)
      const maxY = Math.max(0, (box.photoHeight * scale - box.height) / 2)
      return {
        scale,
        x: clampValue(next.x, -maxX, maxX),
        y: clampValue(next.y, -maxY, maxY),
        animate: next.animate,
      }
    },
    [fit]
  )

  /** Scales around `point`, so whatever is under it stays under it. */
  const zoomAround = React.useCallback(
    (from: ZoomState, scale: number, point: Point, animate: boolean) => {
      const next = clampValue(scale, MIN_SCALE, MAX_SCALE)
      const factor = next / from.scale
      return clamp({
        scale: next,
        x: point.x - (point.x - from.x) * factor,
        y: point.y - (point.y - from.y) * factor,
        animate,
      })
    },
    [clamp]
  )

  const toStage = (clientX: number, clientY: number): Point => {
    const box = stage.current?.getBoundingClientRect()
    if (!box) return { x: 0, y: 0 }
    return {
      x: clientX - box.left - box.width / 2,
      y: clientY - box.top - box.height / 2,
    }
  }

  const reset = React.useCallback(() => {
    setZoom(identity)
    setSwipeX(0)
  }, [])

  const zoomBy = React.useCallback(
    (factor: number) =>
      setZoom((current) =>
        zoomAround(current, current.scale * factor, { x: 0, y: 0 }, true)
      ),
    [zoomAround]
  )

  const zoomIn = React.useCallback(
    () =>
      setZoom((current) =>
        zoomAround(
          current,
          current.scale < TAP_SCALE ? TAP_SCALE : current.scale * 1.5,
          { x: 0, y: 0 },
          true
        )
      ),
    [zoomAround]
  )

  const panBy = React.useCallback(
    (dx: number, dy: number) =>
      setZoom((current) =>
        clamp({
          ...current,
          x: current.x + dx,
          y: current.y + dy,
          animate: true,
        })
      ),
    [clamp]
  )

  const handlers = {
    onPointerDown(event: React.PointerEvent<HTMLElement>) {
      if (event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      const point = toStage(event.clientX, event.clientY)
      pointers.current.set(event.pointerId, point)

      if (pointers.current.size === 2) {
        const [a, b] = [...pointers.current.values()] as [Point, Point]
        gesture.current = {
          kind: "pinch",
          distance: Math.hypot(a.x - b.x, a.y - b.y),
          mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
          from: zoom,
        }
        press.current = null
        setSwipeX(0)
        return
      }

      press.current = { at: event.timeStamp, point, moved: false }
      gesture.current =
        zoom.scale > MIN_SCALE
          ? { kind: "pan", start: point, from: zoom }
          : { kind: "swipe", start: point }
    },

    onPointerMove(event: React.PointerEvent<HTMLElement>) {
      if (!pointers.current.has(event.pointerId)) return
      const point = toStage(event.clientX, event.clientY)
      pointers.current.set(event.pointerId, point)
      const current = gesture.current
      if (!current) return

      if (
        press.current &&
        Math.hypot(
          point.x - press.current.point.x,
          point.y - press.current.point.y
        ) > TAP_SLOP
      ) {
        press.current.moved = true
      }

      if (current.kind === "pinch" && pointers.current.size >= 2) {
        const [a, b] = [...pointers.current.values()] as [Point, Point]
        const distance = Math.hypot(a.x - b.x, a.y - b.y)
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
        const scale = current.from.scale * (distance / current.distance)
        const factor =
          clampValue(scale, MIN_SCALE, MAX_SCALE) / current.from.scale
        // Scale around where the fingers started, then follow the midpoint
        // as it travels, so a pinch can pan at the same time.
        setZoom(
          clamp({
            scale,
            x: mid.x - (current.mid.x - current.from.x) * factor,
            y: mid.y - (current.mid.y - current.from.y) * factor,
            animate: false,
          })
        )
      } else if (current.kind === "pan") {
        setZoom(
          clamp({
            ...current.from,
            x: current.from.x + point.x - current.start.x,
            y: current.from.y + point.y - current.start.y,
            animate: false,
          })
        )
      } else if (current.kind === "swipe" && press.current?.moved) {
        setSwipeX(point.x - current.start.x)
      }
    },

    onPointerUp(event: React.PointerEvent<HTMLElement>) {
      const point =
        pointers.current.get(event.pointerId) ??
        toStage(event.clientX, event.clientY)
      pointers.current.delete(event.pointerId)
      const current = gesture.current

      if (current?.kind === "pinch") {
        // One finger lifted: carry on as a pan with the other.
        const remaining = [...pointers.current.values()][0]
        gesture.current = remaining
          ? { kind: "pan", start: remaining, from: zoom }
          : null
        if (zoom.scale < 1.05) setZoom(identity)
        return
      }
      gesture.current = null

      if (current?.kind === "swipe" && press.current?.moved) {
        const distance = point.x - current.start.x
        setSwipeX(0)
        if (Math.abs(distance) > SWIPE_DISTANCE) onSwipe(distance < 0 ? 1 : -1)
        press.current = null
        return
      }

      // A tap: two in quick succession toggle zoom at the tapped point.
      const tap = press.current
      press.current = null
      if (!tap || tap.moved) return
      const previous = lastTap.current
      if (
        previous &&
        event.timeStamp - previous.at < DOUBLE_TAP_MS &&
        Math.hypot(point.x - previous.point.x, point.y - previous.point.y) < 32
      ) {
        lastTap.current = null
        setZoom((state) =>
          state.scale > MIN_SCALE
            ? identity
            : zoomAround(state, TAP_SCALE, point, true)
        )
      } else {
        lastTap.current = { at: event.timeStamp, point }
      }
    },

    onPointerCancel(event: React.PointerEvent<HTMLElement>) {
      pointers.current.delete(event.pointerId)
      gesture.current = null
      press.current = null
      setSwipeX(0)
    },
  }

  /** Wheel and trackpad-pinch zoom around the cursor. */
  const onWheel = React.useCallback(
    (event: WheelEvent) => {
      event.preventDefault()
      const box = stage.current?.getBoundingClientRect()
      if (!box) return
      const point = {
        x: event.clientX - box.left - box.width / 2,
        y: event.clientY - box.top - box.height / 2,
      }
      // Trackpad pinches arrive as ctrl+wheel with small deltas.
      const speed = event.ctrlKey ? 0.01 : 0.0015
      setZoom((current) =>
        zoomAround(
          current,
          current.scale * Math.exp(-event.deltaY * speed),
          point,
          false
        )
      )
    },
    [zoomAround]
  )

  /** Attach to the active stage. Returns a cleanup for the wheel listener. */
  const attach = React.useCallback(
    (node: HTMLElement) => {
      stage.current = node
      node.addEventListener("wheel", onWheel, { passive: false })
      return () => {
        node.removeEventListener("wheel", onWheel)
        if (stage.current === node) stage.current = null
      }
    },
    [onWheel]
  )

  return {
    zoom,
    swipeX,
    zoomed: zoom.scale > MIN_SCALE,
    reset,
    zoomIn,
    zoomOut: () => zoomBy(1 / 1.5),
    panBy,
    attach,
    handlers,
  }
}

export type ZoomPan = ReturnType<typeof useZoomPan>
