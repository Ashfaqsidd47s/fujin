"use client"

import * as React from "react"

import {
  createGovernor,
  deviceQuality,
  resolveColor,
  watchTheme,
  type RGB,
} from "@/registry/fujin/lib/cursor-kit/canvas"
import { createLoop, type Frame } from "@/registry/fujin/lib/cursor-kit/loop"
import {
  localPointer,
  trackPointer,
  type LocalPointer,
} from "@/registry/fujin/lib/cursor-kit/pointer"

/*
 * Runs a canvas effect: sizes the canvas to its box at the right pixel
 * ratio, drives it from one rAF loop that sleeps off screen, in hidden tabs
 * and while nothing moves, hands it the cursor in its own coordinates, keeps
 * its colour in step with the theme, and lowers its quality when frames run
 * slow. Props reach the effect through `options()` every frame, so changing
 * them never rebuilds it and moving the mouse never re-renders React.
 */

export type CursorEffectOptions = {
  /** Any CSS colour; theme tokens like `var(--foreground)` follow the theme. */
  color: string
  /** 0-2. How strongly it reacts to the cursor. */
  intensity: number
  /** 0-3. How fast it moves on its own. */
  speed: number
}

export type EffectFrame = Frame & {
  pointer: LocalPointer
  /** CSS px of the canvas. */
  width: number
  height: number
}

export type CanvasEffect = {
  /** The canvas was resized (CSS px; the canvas itself is already sized) or quality changed. */
  resize: (width: number, height: number, dpr: number) => void
  /** Draw one frame. Return `false` when at rest, so the loop can sleep until the cursor moves. */
  frame: (frame: EffectFrame) => boolean | void
  /** With reduced motion: draw one calm, still picture. */
  still?: (width: number, height: number) => void
  destroy?: () => void
}

export type CanvasEffectContext<O> = {
  canvas: HTMLCanvasElement
  /** The latest props. */
  options: () => O
  /** `options().color` resolved to RGB, kept current with the theme. */
  color: () => RGB
  /** 0.35-1: device quality, lowered when frames run slow. Use it to size particle counts. */
  quality: () => number
}

export type UseCursorCanvasOptions = {
  /** Off: nothing is drawn and no loop runs. */
  enabled?: boolean
  /** React to a finger dragging or tapping (default: only taps). */
  touch?: "follow" | "tap" | "off"
  /** CSS px around the canvas that still counts as over it. */
  margin?: number
  /** Most pixels per CSS px. */
  maxDpr?: number
}

const REDUCE = "(prefers-reduced-motion: reduce)"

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

export function useCursorCanvas<O extends CursorEffectOptions>(
  create: (context: CanvasEffectContext<O>) => CanvasEffect | null,
  options: O,
  {
    enabled = true,
    touch = "tap",
    margin = 0,
    maxDpr = 2,
  }: UseCursorCanvasOptions = {}
) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const optionsRef = React.useRef(options)
  const createRef = React.useRef(create)
  const reducedMotion = useReducedMotion()
  const [supported, setSupported] = React.useState(true)

  React.useEffect(() => {
    optionsRef.current = options
    createRef.current = create
  })

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !enabled) return

    let rgb: RGB = [128, 128, 128]
    let colorSource = ""
    const refreshColor = () => {
      colorSource = optionsRef.current.color
      rgb = resolveColor(canvas, colorSource)
    }
    refreshColor()

    const governor = createGovernor(() => sizeUp(), deviceQuality())
    const effect = createRef.current({
      canvas,
      options: () => optionsRef.current,
      color: () => rgb,
      quality: () => governor.quality,
    })
    if (!effect) {
      setSupported(false)
      return
    }
    setSupported(true)

    let width = 0
    let height = 0

    function sizeUp() {
      const box = canvas!.getBoundingClientRect()
      width = Math.max(1, Math.round(box.width))
      height = Math.max(1, Math.round(box.height))
      const dpr = Math.min(maxDpr, window.devicePixelRatio || 1)
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      effect!.resize(width, height, dpr)
      if (reducedMotion) effect!.still?.(width, height)
    }

    const [pointer, release] = trackPointer(() => {
      if (!reducedMotion && !loop.running) loop.start()
    })

    const loop = createLoop(canvas, (frame) => {
      governor.sample(frame.dt)
      if (optionsRef.current.color !== colorSource) refreshColor()
      const local = localPointer(pointer, canvas.getBoundingClientRect(), margin)
      if (local.kind === "touch" && touch !== "follow") {
        // A tap is a brief nudge; a finger that scrolls the page is not aiming.
        const tap = pointer.lastTap
        const sinceTap = tap ? (performance.now() - tap.time) / 1000 : Infinity
        local.inside = touch === "tap" && local.inside && sinceTap < 0.35
      }
      const busy = effect.frame({ ...frame, pointer: local, width, height })
      // At rest: sleep until the pointer moves or presses again.
      if (busy === false) loop.stop()
    })

    const resizeObserver = new ResizeObserver(() => {
      sizeUp()
      if (!reducedMotion) loop.start()
    })
    resizeObserver.observe(canvas)
    const unwatch = watchTheme(() => {
      refreshColor()
      if (reducedMotion) effect.still?.(width, height)
      else loop.start()
    })

    sizeUp()
    if (!reducedMotion) loop.start()

    return () => {
      loop.destroy()
      release()
      resizeObserver.disconnect()
      unwatch()
      effect.destroy?.()
    }
  }, [enabled, reducedMotion, touch, margin, maxDpr])

  return { canvasRef, supported, reducedMotion }
}
