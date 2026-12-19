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
 * A field of dots on springs. Each dot has a home on a jittered grid; the
 * cursor pushes dots out of a circle around it (falling off with the square
 * of distance, so the edge is soft), its speed adds a wake, and each dot
 * springs home with a little overshoot. Displaced dots grow and brighten.
 * Sleeps once every dot is home.
 */

export type ParticleRepulsionOptions = CursorEffectOptions & {
  /** Radius of the push, CSS px (scaled by intensity). */
  radius: number
  /** Dot spacing multiplier: 2 is twice as many dots. */
  density: number
  /** Dot radius, CSS px. */
  size: number
}

const ALPHA_STEPS = 6

export function createParticleRepulsion({
  canvas,
  options,
  color,
  quality,
}: CanvasEffectContext<ParticleRepulsionOptions>): CanvasEffect | null {
  const ctx = canvas.getContext("2d")
  if (!ctx) return null

  let count = 0
  let hx = new Float32Array(0)
  let hy = new Float32Array(0)
  let x = new Float32Array(0)
  let y = new Float32Array(0)
  let vx = new Float32Array(0)
  let vy = new Float32Array(0)
  let level = new Uint8Array(0)
  let dpr = 1
  let px = 0
  let py = 0
  let presence = 0

  const layout = (width: number, height: number) => {
    const { density } = options()
    const target = particleBudget(width, height, 2400, {
      density,
      quality: quality(),
      max: 5000,
    })
    const spacing = Math.sqrt((width * height) / target)
    const cols = Math.ceil(width / spacing) + 1
    const rows = Math.ceil(height / spacing) + 1
    count = cols * rows
    hx = new Float32Array(count)
    hy = new Float32Array(count)
    let seed = 7
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let r = 0, i = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, i++) {
        hx[i] = (c + (random() - 0.5) * 0.7) * spacing
        hy[i] = (r + (random() - 0.5) * 0.7) * spacing
      }
    }
    x = hx.slice()
    y = hy.slice()
    vx = new Float32Array(count)
    vy = new Float32Array(count)
    level = new Uint8Array(count)
  }

  const draw = () => {
    const { size } = options()
    const rgb = color()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (let i = 0; i < count; i++) {
      const d = Math.hypot(x[i]! - hx[i]!, y[i]! - hy[i]!)
      level[i] = Math.min(ALPHA_STEPS - 1, Math.floor(d / 6))
    }
    // Batch dots into a few brightness steps: one fill per step.
    for (let step = 0; step < ALPHA_STEPS; step++) {
      ctx.beginPath()
      const r = size * (1 + (step / (ALPHA_STEPS - 1)) * 0.9)
      for (let i = 0; i < count; i++) {
        if (level[i] !== step) continue
        ctx.moveTo(x[i]! + r, y[i]!)
        ctx.arc(x[i]!, y[i]!, r, 0, Math.PI * 2)
      }
      ctx.fillStyle = rgba(rgb, 0.22 + (step / (ALPHA_STEPS - 1)) * 0.6)
      ctx.fill()
    }
  }

  return {
    resize(width: number, height: number, ratio: number) {
      dpr = ratio
      layout(width, height)
      draw()
    },
    still() {
      draw()
    },
    frame({ dt, pointer }) {
      const { intensity, speed, radius } = options()
      presence = damp(presence, pointer.inside ? 1 : 0, 6, dt)
      // Follow the cursor a touch behind: no jitter from raw mouse steps.
      px = presence < 0.01 ? pointer.x : damp(px, pointer.x, 22, dt)
      py = presence < 0.01 ? pointer.y : damp(py, pointer.y, 22, dt)
      const reach = radius * (0.7 + 0.3 * intensity)
      const push = 3200 * intensity * presence
      const wake = 0.9 * intensity * presence
      const stiffness = 38 * Math.max(0.2, speed)
      const damping = 2 * Math.sqrt(stiffness) * 0.62
      const pvx = pointer.vx
      const pvy = pointer.vy
      let energy = presence > 0.01 ? 1 : 0

      for (let i = 0; i < count; i++) {
        let ax = (hx[i]! - x[i]!) * stiffness - vx[i]! * damping
        let ay = (hy[i]! - y[i]!) * stiffness - vy[i]! * damping
        if (presence > 0.01) {
          const dx = x[i]! - px
          const dy = y[i]! - py
          const d2 = dx * dx + dy * dy
          if (d2 < reach * reach) {
            const d = Math.sqrt(d2) || 1
            const falloff = (1 - d / reach) ** 2
            ax += (dx / d) * push * falloff + pvx * wake * falloff
            ay += (dy / d) * push * falloff + pvy * wake * falloff
          }
        }
        vx[i] = vx[i]! + ax * dt
        vy[i] = vy[i]! + ay * dt
        x[i] = x[i]! + vx[i]! * dt
        y[i] = y[i]! + vy[i]! * dt
        energy += Math.abs(vx[i]!) + Math.abs(vy[i]!)
      }
      draw()
      return energy > 0.5
    },
  }
}

export function useParticleRepulsion(
  options: ParticleRepulsionOptions,
  config?: UseCursorCanvasOptions
) {
  return useCursorCanvas(createParticleRepulsion, options, config)
}
