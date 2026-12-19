"use client"

import { particleBudget, rgba } from "@/registry/fujin/lib/cursor-kit/canvas"
import { damp } from "@/registry/fujin/lib/cursor-kit/motion"
import {
  useCursorCanvas,
  type CanvasEffect,
  type CanvasEffectContext,
  type CursorEffectOptions,
  type UseCursorCanvasOptions,
} from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * Points drift at their own slow pace and wrap around the edges. Pairs
 * closer than `linkDistance` are joined by a hairline that fades with
 * distance. Around the cursor, links reach further and brighten, points are
 * drawn gently in, and the cursor joins in with links of its own. A spatial
 * hash keeps the pair search near linear; lines are batched by brightness.
 */

export type ConstellationOptions = CursorEffectOptions & {
  /** Reach of the cursor, CSS px. */
  radius: number
  /** Longest link between two points, CSS px. */
  linkDistance: number
  density: number
  /** Point radius, CSS px. */
  size: number
}

const STEPS = 5

export function createConstellation({
  canvas,
  options,
  color,
  quality,
}: CanvasEffectContext<ConstellationOptions>): CanvasEffect | null {
  const ctx = canvas.getContext("2d")
  if (!ctx) return null

  let count = 0
  let x = new Float32Array(0)
  let y = new Float32Array(0)
  let vx = new Float32Array(0)
  let vy = new Float32Array(0)
  let bx = new Float32Array(0)
  let by = new Float32Array(0)
  let cellOf = new Int32Array(0)
  let next = new Int32Array(0)
  let heads = new Int32Array(0)
  let cols = 1
  let rows = 1
  let cell = 100
  let width = 1
  let height = 1
  let dpr = 1
  let px = 0
  let py = 0
  let presence = 0
  // Line batches by brightness.
  const batches: Path2D[] = []

  const layout = (w: number, h: number) => {
    width = w
    height = h
    count = particleBudget(w, h, 140, {
      density: options().density,
      quality: quality(),
      min: 30,
      max: 420,
    })
    x = new Float32Array(count)
    y = new Float32Array(count)
    vx = new Float32Array(count)
    vy = new Float32Array(count)
    bx = new Float32Array(count)
    by = new Float32Array(count)
    cellOf = new Int32Array(count)
    next = new Int32Array(count)
    let seed = 5
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < count; i++) {
      x[i] = random() * w
      y[i] = random() * h
      const angle = random() * Math.PI * 2
      const speed = 6 + random() * 10
      bx[i] = vx[i] = Math.cos(angle) * speed
      by[i] = vy[i] = Math.sin(angle) * speed
    }
  }

  const draw = () => {
    const { linkDistance, size, radius, intensity } = options()
    const rgb = color()
    const reach = radius * (0.7 + 0.3 * intensity)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Bucket points into a grid of cells as wide as the longest link.
    cell = linkDistance * 1.5
    cols = Math.max(1, Math.ceil(width / cell))
    rows = Math.max(1, Math.ceil(height / cell))
    if (heads.length < cols * rows) heads = new Int32Array(cols * rows)
    heads.fill(-1, 0, cols * rows)
    for (let i = 0; i < count; i++) {
      const c =
        Math.min(rows - 1, Math.max(0, Math.floor(y[i]! / cell))) * cols +
        Math.min(cols - 1, Math.max(0, Math.floor(x[i]! / cell)))
      cellOf[i] = c
      next[i] = heads[c]!
      heads[c] = i
    }

    for (let s = 0; s < STEPS; s++) batches[s] = new Path2D()
    const near = (i: number) => {
      if (presence < 0.01) return 0
      const d = Math.hypot(x[i]! - px, y[i]! - py)
      return d < reach ? (1 - d / reach) * presence : 0
    }
    for (let i = 0; i < count; i++) {
      const c = cellOf[i]!
      const cx = c % cols
      const cy = (c - cx) / cols
      const glowI = near(i)
      for (let oy = 0; oy <= 1; oy++) {
        for (let ox = oy === 0 ? 0 : -1; ox <= 1; ox++) {
          const nx = cx + ox
          const ny = cy + oy
          if (nx < 0 || ny >= rows || nx >= cols) continue
          for (let j = heads[ny * cols + nx]!; j !== -1; j = next[j]!) {
            if (oy === 0 && ox === 0 && j <= i) continue
            const dx = x[j]! - x[i]!
            const dy = y[j]! - y[i]!
            const lit = Math.max(glowI, near(j))
            const max = linkDistance * (1 + lit * 0.5)
            const d2 = dx * dx + dy * dy
            if (d2 > max * max) continue
            const strength = (1 - Math.sqrt(d2) / max) * (0.45 + lit * 0.55)
            const step = Math.min(STEPS - 1, Math.floor(strength * STEPS))
            batches[step]!.moveTo(x[i]!, y[i]!)
            batches[step]!.lineTo(x[j]!, y[j]!)
          }
        }
      }
      // The cursor's own links.
      if (glowI > 0.05) {
        const step = Math.min(STEPS - 1, Math.floor(glowI * STEPS))
        batches[step]!.moveTo(px, py)
        batches[step]!.lineTo(x[i]!, y[i]!)
      }
    }
    ctx.lineWidth = 0.75
    for (let s = 0; s < STEPS; s++) {
      ctx.strokeStyle = rgba(rgb, ((s + 1) / STEPS) * 0.55)
      ctx.stroke(batches[s]!)
    }
    ctx.beginPath()
    for (let i = 0; i < count; i++) {
      const r = size * (1 + near(i) * 0.8)
      ctx.moveTo(x[i]! + r, y[i]!)
      ctx.arc(x[i]!, y[i]!, r, 0, Math.PI * 2)
    }
    ctx.fillStyle = rgba(rgb, 0.75)
    ctx.fill()
  }

  return {
    resize(w, h, ratio) {
      dpr = ratio
      layout(w, h)
      draw()
    },
    still: draw,
    frame({ dt, pointer }) {
      const { speed, radius, intensity } = options()
      presence = damp(presence, pointer.inside ? 1 : 0, 5, dt)
      px = presence < 0.01 ? pointer.x : damp(px, pointer.x, 16, dt)
      py = presence < 0.01 ? pointer.y : damp(py, pointer.y, 16, dt)
      const reach = radius * (0.7 + 0.3 * intensity)
      const pull = 60 * intensity * presence
      const margin = 20
      for (let i = 0; i < count; i++) {
        // Ease back to the point's own drift after the cursor lets go.
        vx[i] = damp(vx[i]!, bx[i]! * speed, 1.2, dt)
        vy[i] = damp(vy[i]!, by[i]! * speed, 1.2, dt)
        if (presence > 0.01) {
          const dx = px - x[i]!
          const dy = py - y[i]!
          const d = Math.hypot(dx, dy) || 1
          if (d < reach && d > 30) {
            const f = (1 - d / reach) * pull
            vx[i] = vx[i]! + (dx / d) * f * dt
            vy[i] = vy[i]! + (dy / d) * f * dt
          }
        }
        x[i] = x[i]! + vx[i]! * dt
        y[i] = y[i]! + vy[i]! * dt
        if (x[i]! < -margin) x[i] = width + margin
        else if (x[i]! > width + margin) x[i] = -margin
        if (y[i]! < -margin) y[i] = height + margin
        else if (y[i]! > height + margin) y[i] = -margin
      }
      draw()
      return speed > 0 || presence > 0.01
    },
  }
}

export function useConstellation(
  options: ConstellationOptions,
  config?: UseCursorCanvasOptions
) {
  return useCursorCanvas(createConstellation, options, config)
}
