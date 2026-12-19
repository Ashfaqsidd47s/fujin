"use client"

import { glowSprite, rgba, type RGB } from "@/registry/fujin/lib/cursor-kit/canvas"
import { damp } from "@/registry/fujin/lib/cursor-kit/motion"
import {
  useCursorCanvas,
  type CanvasEffect,
  type CanvasEffectContext,
  type CursorEffectOptions,
  type UseCursorCanvasOptions,
} from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * A ribbon behind the cursor. The head eases after the cursor and every
 * point after the one before it, so the tail lags more the further back it
 * is and gathers itself up when the cursor stops. It tapers and fades to
 * its tip, drawn through curve midpoints so it never kinks. A soft glow sits
 * on the head, and fast movement sheds sparks that drift, shrink and fade.
 */

export type CursorTrailOptions = CursorEffectOptions & {
  /** Points in the ribbon: longer trails lag further. */
  length: number
  /** Width at the head, CSS px. */
  size: number
  /** Soft light on the head. */
  glow: boolean
  /** Shed sparks when moving fast. */
  sparks: boolean
}

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number }

const MAX_POINTS = 64

export function createCursorTrail({
  canvas,
  options,
  color,
  quality,
}: CanvasEffectContext<CursorTrailOptions>): CanvasEffect | null {
  const ctx = canvas.getContext("2d")
  if (!ctx) return null

  const xs = new Float32Array(MAX_POINTS)
  const ys = new Float32Array(MAX_POINTS)
  const sparks: Spark[] = []
  let dpr = 1
  let presence = 0
  let placed = false
  let sprite: HTMLCanvasElement | null = null
  let spriteColor: RGB | null = null
  let emit = 0
  let seed = 9
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

  const glow = () => {
    const rgb = color()
    if (!sprite || spriteColor !== rgb) {
      sprite = glowSprite(rgb, 96)
      spriteColor = rgb
    }
    return sprite
  }

  return {
    resize(_w, _h, ratio) {
      dpr = ratio
    },
    frame({ dt, pointer, width, height }) {
      const { intensity, speed, length, size, sparks: wantSparks, glow: wantGlow } = options()
      const n = Math.max(4, Math.min(MAX_POINTS, Math.round(length)))
      const rgb = color()
      presence = damp(presence, pointer.inside ? 1 : 0, pointer.inside ? 10 : 3, dt)
      if (!placed || presence < 0.005) {
        // Start the whole ribbon on the cursor: no streak from the corner.
        xs.fill(pointer.x)
        ys.fill(pointer.y)
        placed = pointer.inside
      }

      const follow = 34 * Math.max(0.25, speed)
      xs[0] = damp(xs[0]!, pointer.x, follow * 1.6, dt)
      ys[0] = damp(ys[0]!, pointer.y, follow * 1.6, dt)
      for (let i = 1; i < n; i++) {
        xs[i] = damp(xs[i]!, xs[i - 1]!, follow, dt)
        ys[i] = damp(ys[i]!, ys[i - 1]!, follow, dt)
      }

      // Sparks, by distance travelled so the rate is fair at any frame rate.
      const velocity = Math.hypot(pointer.vx, pointer.vy)
      if (wantSparks && pointer.inside && velocity > 260) {
        emit += velocity * dt * 0.05 * intensity * quality()
        const cap = Math.round(140 * quality())
        while (emit >= 1 && sparks.length < cap) {
          emit -= 1
          const angle = random() * Math.PI * 2
          const kick = 20 + random() * 50
          const max = 0.5 + random() * 0.7
          sparks.push({
            x: xs[0]! + (random() - 0.5) * size,
            y: ys[0]! + (random() - 0.5) * size,
            vx: -pointer.vx * 0.06 + Math.cos(angle) * kick,
            vy: -pointer.vy * 0.06 + Math.sin(angle) * kick,
            life: max,
            max,
            r: size * (0.35 + random() * 0.5),
          })
        }
        emit = Math.min(emit, 4)
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // The ribbon: one segment per point, thinner and fainter toward the tip.
      const span = Math.hypot(xs[0]! - xs[n - 1]!, ys[0]! - ys[n - 1]!)
      const visible = presence * Math.min(1, span / 6 + 0.25)
      if (visible > 0.01) {
        ctx.lineCap = "round"
        ctx.lineJoin = "round"
        for (let i = 0; i < n - 2; i++) {
          const t = i / (n - 1)
          const ax = (xs[i]! + xs[i + 1]!) / 2
          const ay = (ys[i]! + ys[i + 1]!) / 2
          const bx = (xs[i + 1]! + xs[i + 2]!) / 2
          const by = (ys[i + 1]! + ys[i + 2]!) / 2
          ctx.beginPath()
          ctx.moveTo(i === 0 ? xs[0]! : ax, i === 0 ? ys[0]! : ay)
          ctx.quadraticCurveTo(xs[i + 1]!, ys[i + 1]!, bx, by)
          ctx.lineWidth = size * (1 - t) ** 1.3 + 0.4
          ctx.strokeStyle = rgba(rgb, visible * (1 - t) ** 1.6 * (0.55 + 0.25 * intensity))
          ctx.stroke()
        }
      }

      ctx.globalCompositeOperation = "lighter"
      if (wantGlow && presence > 0.01) {
        const g = size * 9 * (0.75 + 0.25 * intensity)
        ctx.globalAlpha = 0.32 * presence
        ctx.drawImage(glow(), xs[0]! - g / 2, ys[0]! - g / 2, g, g)
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]!
        s.life -= dt
        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        s.vx = damp(s.vx, 0, 2.2, dt)
        s.vy = damp(s.vy, 0, 2.2, dt) + 14 * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        const k = s.life / s.max
        const r = s.r * (0.4 + k) * 3
        ctx.globalAlpha = k * k * 0.9
        ctx.drawImage(glow(), s.x - r, s.y - r, r * 2, r * 2)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = "source-over"

      return presence > 0.005 || sparks.length > 0 || span > 0.5
    },
  }
}

export function useCursorTrail(
  options: CursorTrailOptions,
  config?: UseCursorCanvasOptions
) {
  return useCursorCanvas(createCursorTrail, options, { touch: "follow", ...config })
}
