"use client"

import { rgba } from "@/registry/fujin/lib/cursor-kit/canvas"
import { damp } from "@/registry/fujin/lib/cursor-kit/motion"
import {
  useCursorCanvas,
  type CanvasEffect,
  type CanvasEffectContext,
  type CursorEffectOptions,
  type UseCursorCanvasOptions,
} from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * An even dot grid, centred in its box. Around the cursor each dot leans
 * toward it (or away, with `mode="repel"`) and swells, by a smooth falloff;
 * every dot rides its own spring, so the grid ripples a little as the cursor
 * passes and settles without a jolt. Dots are drawn in a few size/brightness
 * steps, one fill each.
 */

export type MagneticDotGridOptions = CursorEffectOptions & {
  /** Distance between dots, CSS px. */
  spacing: number
  /** Reach of the cursor, CSS px. */
  radius: number
  /** Lean toward the cursor or away from it. */
  mode: "attract" | "repel"
  /** Dot radius at rest, CSS px. */
  size: number
  /** How much dots grow under the cursor (1 = not at all). */
  scale: number
}

const STEPS = 6

export function createMagneticDotGrid({
  canvas,
  options,
  color,
  quality,
}: CanvasEffectContext<MagneticDotGridOptions>): CanvasEffect | null {
  const ctx = canvas.getContext("2d")
  if (!ctx) return null

  let count = 0
  let hx = new Float32Array(0)
  let hy = new Float32Array(0)
  let ox = new Float32Array(0)
  let oy = new Float32Array(0)
  let vx = new Float32Array(0)
  let vy = new Float32Array(0)
  let grow = new Float32Array(0)
  let dpr = 1
  let px = 0
  let py = 0
  let presence = 0

  const layout = (width: number, height: number) => {
    // Fewer dots on slow devices: widen the spacing, never thin the pattern.
    const spacing = Math.max(8, options().spacing / Math.sqrt(Math.max(0.5, quality())))
    const cols = Math.floor(width / spacing) + 1
    const rows = Math.floor(height / spacing) + 1
    const offsetX = (width - (cols - 1) * spacing) / 2
    const offsetY = (height - (rows - 1) * spacing) / 2
    count = cols * rows
    hx = new Float32Array(count)
    hy = new Float32Array(count)
    for (let r = 0, i = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, i++) {
        hx[i] = offsetX + c * spacing
        hy[i] = offsetY + r * spacing
      }
    }
    ox = new Float32Array(count)
    oy = new Float32Array(count)
    vx = new Float32Array(count)
    vy = new Float32Array(count)
    grow = new Float32Array(count)
  }

  const draw = () => {
    const { size, scale } = options()
    const rgb = color()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (let s = 0; s < STEPS; s++) {
      const k = s / (STEPS - 1)
      const r = size * (1 + (scale - 1) * k)
      ctx.beginPath()
      for (let i = 0; i < count; i++) {
        if (Math.min(STEPS - 1, Math.round(grow[i]! * (STEPS - 1))) !== s) continue
        const x = hx[i]! + ox[i]!
        const y = hy[i]! + oy[i]!
        ctx.moveTo(x + r, y)
        ctx.arc(x, y, r, 0, Math.PI * 2)
      }
      ctx.fillStyle = rgba(rgb, 0.22 + k * 0.7)
      ctx.fill()
    }
  }

  return {
    resize(width, height, ratio) {
      dpr = ratio
      layout(width, height)
      draw()
    },
    still: draw,
    frame({ dt, pointer }) {
      const { intensity, speed, radius, mode } = options()
      presence = damp(presence, pointer.inside ? 1 : 0, 6, dt)
      px = presence < 0.01 ? pointer.x : damp(px, pointer.x, 20, dt)
      py = presence < 0.01 ? pointer.y : damp(py, pointer.y, 20, dt)
      const reach = radius * (0.7 + 0.3 * intensity)
      const lean = (mode === "repel" ? -0.32 : 0.26) * intensity * presence
      const stiffness = 140 * Math.max(0.2, speed)
      const damping = 2 * Math.sqrt(stiffness) * 0.6
      const growRate = 9 * Math.max(0.2, speed)
      let energy = presence > 0.01 ? 1 : 0

      for (let i = 0; i < count; i++) {
        let tx = 0
        let ty = 0
        let tg = 0
        if (presence > 0.01) {
          const dx = px - hx[i]!
          const dy = py - hy[i]!
          const d2 = dx * dx + dy * dy
          if (d2 < reach * reach) {
            const f = 1 - Math.sqrt(d2) / reach
            const smooth = f * f * (3 - 2 * f)
            tx = dx * smooth * lean
            ty = dy * smooth * lean
            tg = smooth * presence
          }
        }
        vx[i] = vx[i]! + ((tx - ox[i]!) * stiffness - vx[i]! * damping) * dt
        vy[i] = vy[i]! + ((ty - oy[i]!) * stiffness - vy[i]! * damping) * dt
        ox[i] = ox[i]! + vx[i]! * dt
        oy[i] = oy[i]! + vy[i]! * dt
        grow[i] = damp(grow[i]!, tg, growRate, dt)
        energy += Math.abs(vx[i]!) + Math.abs(vy[i]!) + grow[i]! * 10
      }
      draw()
      return energy > 0.3
    },
  }
}

export function useMagneticDotGrid(
  options: MagneticDotGridOptions,
  config?: UseCursorCanvasOptions
) {
  return useCursorCanvas(createMagneticDotGrid, options, config)
}
