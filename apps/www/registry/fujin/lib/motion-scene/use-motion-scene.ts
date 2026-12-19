"use client"

import * as React from "react"

import {
  atRest,
  clamp,
  spring,
  springs,
  stepSpring,
} from "@/registry/fujin/lib/cursor-kit/motion"
import { useCursorFrame } from "@/registry/fujin/lib/cursor-kit/use-cursor-frame"

/*
 * Motion for illustrated scenes, driven by data attributes on the markup so
 * the components stay plain JSX:
 *
 *   data-depth="0.6"     moves with the cursor (CSS `translate`), more the
 *                        nearer it is; negative depths move against it
 *   data-turn="12"       turns toward the cursor in 3D, up to that many deg
 *                        (CSS `transform`)
 *   data-look="4"        an eye's pupil: slides up to 4px toward the cursor
 *   data-swing="18"      hangs from its top and swings (up to 18deg) when the
 *                        scene moves sideways (CSS `rotate`)
 *   data-float="8"       bobs up and down by 8px, forever (`transform`)
 *   data-drift="40"      drifts sideways across 40% of its width and back
 *   data-blink           closes now and then (`scale`)
 *   data-enter="2"       rises in on mount, in order (`opacity`, `scale`)
 *   data-flow="40"       a dashed stroke that runs along its path, 40 user
 *                        units a second (`stroke-dashoffset`): water, data
 *   data-pulse           a ring that swells and fades, forever (`scale`)
 *   data-squash          squashes and springs back when pressed (`scale`)
 *   data-glow            gets `--glow-x`, `--glow-y` (px, its own box) and
 *                        `--glow` (0 or 1) as the cursor moves over the scene
 *
 * Revealed the first time they scroll into view, after `data-delay` ms:
 *
 *   data-count="1284"    counts up to its value (`data-decimals` for decimals)
 *   data-rise            fades and rises in (`opacity`, `transform`, `filter`)
 *   data-draw="0.72"     a stroke with `pathLength="1"` draws that much of
 *                        itself (`stroke-dasharray`, `stroke-dashoffset`)
 *   data-grow            grows from nothing along y (`scale`); give it a
 *                        transform origin
 *
 * Each one uses its own CSS property, so one element can carry several.
 * Nothing runs with reduced motion: the scene shows its resting state.
 */

const between = (min: number, max: number) => min + Math.random() * (max - min)

const all = (root: HTMLElement, attr: string) =>
  Array.from(root.querySelectorAll<HTMLElement | SVGElement>(`[${attr}]`))

const num = (el: Element, attr: string, fallback = 0) => {
  const value = Number(el.getAttribute(attr))
  return Number.isFinite(value) ? value : fallback
}

export interface UseMotionSceneOptions {
  /** Off: the scene holds still. */
  enabled?: boolean
  /** Px a depth-1 layer moves at the edge of the scene. */
  parallax?: number
}

export function useMotionScene<T extends HTMLElement>({
  enabled = true,
  parallax = 28,
}: UseMotionSceneOptions = {}) {
  // The cursor as -1..1 across the scene, on springs, plus a sideways swing.
  const state = React.useRef({
    x: spring(),
    y: spring(),
    swing: spring(),
    lastX: 0,
  })

  const { ref, reducedMotion } = useCursorFrame<T>(
    ({ pointer, rect, dt }, root) => {
      const s = state.current
      const tx = pointer.inside ? clamp((pointer.x / rect.width) * 2 - 1, -1, 1) : 0
      const ty = pointer.inside ? clamp((pointer.y / rect.height) * 2 - 1, -1, 1) : 0
      stepSpring(s.x, tx, springs.gentle, dt)
      stepSpring(s.y, ty, springs.gentle, dt)
      // Hanging things lag behind sideways motion, then settle.
      const speed = dt > 0 ? (s.x.value - s.lastX) / dt : 0
      s.lastX = s.x.value
      stepSpring(s.swing, clamp(-speed * 0.9, -1, 1), { stiffness: 60, damping: 5 }, dt)

      const x = s.x.value
      const y = s.y.value
      for (const el of all(root, "data-depth")) {
        const depth = num(el, "data-depth")
        el.style.translate = `${(x * depth * parallax).toFixed(2)}px ${(y * depth * parallax * 0.6).toFixed(2)}px`
      }
      for (const el of all(root, "data-turn")) {
        const deg = num(el, "data-turn", 10)
        el.style.transform = `perspective(900px) rotateY(${(x * deg).toFixed(2)}deg) rotateX(${(-y * deg * 0.7).toFixed(2)}deg)`
      }
      for (const el of all(root, "data-swing")) {
        el.style.rotate = `${(s.swing.value * num(el, "data-swing", 15)).toFixed(2)}deg`
      }
      // Pupils look at the cursor itself, not at the scene's middle.
      for (const el of all(root, "data-look")) {
        const reach = num(el, "data-look", 3)
        const eye = el.getBoundingClientRect()
        const dx = pointer.x + rect.left - (eye.left + eye.width / 2)
        const dy = pointer.y + rect.top - (eye.top + eye.height / 2)
        const d = Math.hypot(dx, dy) || 1
        const k = pointer.inside ? Math.min(1, d / 120) * reach : 0
        el.style.translate = `${((dx / d) * k).toFixed(2)}px ${((dy / d) * k).toFixed(2)}px`
      }
      // Glows follow the cursor itself, unsprung.
      for (const el of all(root, "data-glow")) {
        const box = el.getBoundingClientRect()
        el.style.setProperty("--glow-x", `${(pointer.x + rect.left - box.left).toFixed(1)}px`)
        el.style.setProperty("--glow-y", `${(pointer.y + rect.top - box.top).toFixed(1)}px`)
        el.style.setProperty("--glow", pointer.inside ? "1" : "0")
      }
      return !(
        atRest(s.x, tx, 0.001) &&
        atRest(s.y, ty, 0.001) &&
        atRest(s.swing, 0, 0.001)
      )
    },
    {
      enabled,
      margin: 40,
      reset: (root) => {
        for (const el of all(root, "data-depth")) el.style.translate = ""
        for (const el of all(root, "data-turn")) el.style.transform = ""
        for (const el of all(root, "data-swing")) el.style.rotate = ""
        for (const el of all(root, "data-look")) el.style.translate = ""
        for (const el of all(root, "data-glow")) {
          for (const name of ["--glow-x", "--glow-y", "--glow"]) {
            el.style.removeProperty(name)
          }
        }
      },
    }
  )

  // Entrance, ambient loops and reveals.
  React.useEffect(() => {
    const root = ref.current
    if (!root || !enabled) return
    const animations: Animation[] = []
    const timers: number[] = []
    const frames: number[] = []
    const undo: (() => void)[] = []
    const play = (
      el: Element,
      keyframes: Keyframe[],
      options: KeyframeAnimationOptions
    ) => animations.push(el.animate(keyframes, options))

    for (const el of all(root, "data-draw")) {
      el.style.strokeDasharray = `${num(el, "data-draw", 1)} 1`
    }
    // Counters wait at 0 until they are seen (or show their value at once).
    for (const el of all(root, "data-count")) {
      el.textContent = format(el, reducedMotion ? num(el, "data-count") : 0)
    }
    if (reducedMotion) return

    for (const el of all(root, "data-enter")) {
      play(
        el,
        [
          { opacity: 0, scale: "0.92", filter: "blur(6px)" },
          { opacity: 1, scale: "1", filter: "blur(0px)" },
        ],
        {
          duration: 700,
          delay: 120 + num(el, "data-enter") * 110,
          easing: EASE_OUT,
          fill: "backwards",
        }
      )
    }
    for (const el of all(root, "data-float")) {
      const amount = num(el, "data-float", 8)
      play(
        el,
        [
          { transform: "translateY(0px)" },
          { transform: `translateY(${-amount}px)` },
        ],
        {
          duration: between(2600, 4200),
          delay: -between(0, 4000),
          direction: "alternate",
          iterations: Infinity,
          easing: "ease-in-out",
        }
      )
    }
    for (const el of all(root, "data-drift")) {
      const amount = num(el, "data-drift", 30)
      play(
        el,
        [
          { transform: `translateX(${-amount / 2}%)` },
          { transform: `translateX(${amount / 2}%)` },
        ],
        {
          duration: between(16000, 26000),
          delay: -between(0, 20000),
          direction: "alternate",
          iterations: Infinity,
          easing: "ease-in-out",
        }
      )
    }
    for (const el of all(root, "data-flow")) {
      // One dash period a cycle, at the given speed, so the loop is seamless.
      const dashes = (getComputedStyle(el).strokeDasharray || "")
        .split(/[\s,]+/)
        .map(parseFloat)
        .filter(Number.isFinite)
      const period = dashes.reduce((sum, n) => sum + n, 0) * (dashes.length % 2 ? 2 : 1) || 20
      play(
        el,
        [{ strokeDashoffset: period }, { strokeDashoffset: 0 }],
        {
          duration: (period / num(el, "data-flow", 40)) * 1000,
          iterations: Infinity,
          easing: "linear",
        }
      )
    }
    for (const el of all(root, "data-pulse")) {
      play(
        el,
        [
          { opacity: 0.7, scale: "1" },
          { opacity: 0, scale: "2.6" },
        ],
        {
          duration: 1800,
          delay: -between(0, 1800),
          iterations: Infinity,
          easing: "cubic-bezier(0.2, 0.6, 0.3, 1)",
        }
      )
    }
    for (const el of all(root, "data-squash")) {
      const squash = () =>
        el.animate(
          [
            { scale: "1 1" },
            { scale: "1.12 0.86" },
            { scale: "0.94 1.08" },
            { scale: "1.03 0.97" },
            { scale: "1 1" },
          ],
          { duration: 560, easing: "ease-out" }
        )
      el.addEventListener("pointerdown", squash)
      undo.push(() => el.removeEventListener("pointerdown", squash))
    }
    // Blinks: every eye on its own clock, now and then a double.
    for (const el of all(root, "data-blink")) {
      const blink = () => {
        el.animate(
          [{ scale: "1 1" }, { scale: "1 0.1" }, { scale: "1 1" }],
          { duration: 160, easing: "ease-in-out" }
        )
        const again = Math.random() < 0.2 ? 220 : between(2400, 5200)
        timers.push(window.setTimeout(blink, again))
      }
      timers.push(window.setTimeout(blink, between(1200, 3600)))
    }

    // Reveals: hidden now, played the first time they come into view.
    const reveal = (el: HTMLElement | SVGElement) => {
      const delay = num(el, "data-delay")
      if (el.hasAttribute("data-count")) {
        timers.push(window.setTimeout(() => countUp(el, frames), delay))
      }
      if (el.hasAttribute("data-rise")) {
        el.style.opacity = ""
        play(
          el,
          [
            { opacity: 0, transform: "translateY(24px)", filter: "blur(4px)" },
            { opacity: 1, transform: "translateY(0px)", filter: "blur(0px)" },
          ],
          { duration: 800, delay, easing: EASE_OUT, fill: "backwards" }
        )
      }
      if (el.hasAttribute("data-draw")) {
        const to = num(el, "data-draw", 1)
        el.style.strokeDashoffset = ""
        play(el, [{ strokeDashoffset: to }, { strokeDashoffset: 0 }], {
          duration: 1100,
          delay,
          easing: EASE_OUT,
          fill: "backwards",
        })
      }
      if (el.hasAttribute("data-grow")) {
        el.style.scale = ""
        play(el, [{ scale: "1 0" }, { scale: "1 1" }], {
          duration: 900,
          delay,
          easing: "cubic-bezier(0.34, 1.4, 0.64, 1)",
          fill: "backwards",
        })
      }
    }
    const revealed = root.querySelectorAll<HTMLElement | SVGElement>(REVEALS)
    for (const el of revealed) {
      if (el.hasAttribute("data-rise")) el.style.opacity = "0"
      if (el.hasAttribute("data-draw")) {
        el.style.strokeDashoffset = String(num(el, "data-draw", 1))
      }
      if (el.hasAttribute("data-grow")) el.style.scale = "1 0"
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          observer.unobserve(entry.target)
          reveal(entry.target as HTMLElement | SVGElement)
        }
      },
      { threshold: 0.3 }
    )
    for (const el of revealed) observer.observe(el)

    return () => {
      for (const animation of animations) animation.cancel()
      for (const timer of timers) clearTimeout(timer)
      for (const frame of frames) cancelAnimationFrame(frame)
      for (const fn of undo) fn()
      observer.disconnect()
      for (const el of revealed) {
        el.style.opacity = ""
        el.style.strokeDashoffset = ""
        el.style.scale = ""
        if (el.hasAttribute("data-count")) {
          el.textContent = format(el, num(el, "data-count"))
        }
      }
    }
  }, [ref, enabled, reducedMotion])

  return { ref, reducedMotion }
}

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)"
const REVEALS = "[data-count], [data-rise], [data-draw], [data-grow]"

function format(el: Element, value: number) {
  const decimals = num(el, "data-decimals")
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

function countUp(el: Element, frames: number[]) {
  const to = num(el, "data-count")
  const start = performance.now()
  const duration = 1400
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration)
    const eased = 1 - (1 - t) ** 3
    el.textContent = format(el, to * eased)
    if (t < 1) frames.push(requestAnimationFrame(step))
  }
  el.textContent = format(el, 0)
  frames.push(requestAnimationFrame(step))
}

/** Steps through `count` items every `ms`, for rotating copy. */
export function useCycle(count: number, ms = 3200, enabled = true) {
  const [index, setIndex] = React.useState(0)
  React.useEffect(() => {
    if (!enabled || count < 2) return
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % count),
      ms
    )
    return () => clearInterval(timer)
  }, [count, ms, enabled])
  return index
}
