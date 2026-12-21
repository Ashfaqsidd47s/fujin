"use client"

import * as React from "react"

import {
  atRest,
  clamp,
  spring,
  stepSpring,
  type Spring,
  type SpringConfig,
} from "@/registry/fujin/lib/cursor-kit/motion"
import { useReducedMotion } from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"
import { mirrorAround, trackPath } from "@/registry/fujin/lib/liquid-slide/shapes"
import type { Confirmation } from "@/registry/fujin/lib/liquid-slide/use-confirm"

/*
 * The thumb of a slide-to-confirm track. Springs and proportions are those of
 * github.com/bilalgursen/liquid-glass (MIT).
 */

/** A spring from its speed (radians a second) and how fast it calms (1: no bounce). */
const at = (speed: number, calm: number) => ({
  stiffness: speed * speed,
  damping: 2 * calm * speed,
})
const FOLLOW = at(60, 1)
const KEYS = at(20, 0.9)
const LAND = at(22, 1)
/* Back to the start: let go early, and once the track has opened again. */
const BACK = at(14, 0.75)
const HOME = at(22, 0.75)
const SWELL = at(16, 0.6)
const MEMBRANE = at(24, 0.32)
const DRAW = at(13.4, 1)
const CLEAR = at(20, 1)

/* A flick confirms too: this fast (px a second) and past this share of the way. */
const FLICK = { speed: 600, from: 0.5 }
/* Px a finger may tremble before a press becomes a drag. */
const SLOP = 5
/* Press and hold: after this wait the thumb glides to the end by itself, s. */
const HOLD_AFTER = 0.45
const HOLD_TIME = 0.9
/* Between two nudges that show it moves, ms. */
const NUDGE = 4200

const STEPS: Record<string, number> = {
  ArrowRight: 0.1,
  ArrowUp: 0.1,
  ArrowLeft: -0.1,
  ArrowDown: -0.1,
  PageUp: 0.25,
  PageDown: -0.25,
  Home: -1,
  End: 1,
}

type SlideOptions = {
  confirmation: Confirmation
  /** The thumb has been carried to the end. */
  onEnd: () => void
  threshold: number
  hint: boolean
  mirror: boolean
  disabled: boolean
}

/**
 * Put `rootRef` on the control, `bedRef` on the track's background and
 * `thumbRef` on the thumb, which takes the focus. Sets on the root:
 * `--clear` (0 to 1: how clear the thumb's glass is), `--draw` (0 to 1: how
 * far the track has drawn in around the thumb), `--mirror` (a ring of the
 * colours around it) and `data-clear` while the glass is not solid.
 */
export function useSlide(options: SlideOptions) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const bedRef = React.useRef<HTMLSpanElement>(null)
  const thumbRef = React.useRef<HTMLDivElement>(null)
  const latest = React.useRef(options)
  const syncRef = React.useRef<() => void>(() => {})
  const reduced = useReducedMotion()

  React.useLayoutEffect(() => {
    latest.current = options
    syncRef.current()
  })

  React.useEffect(() => {
    const root = rootRef.current
    const bed = bedRef.current
    const thumb = thumbRef.current
    if (!root || !bed || !thumb) return

    const x = spring()
    const swell = spring()
    const membrane = spring()
    const draw = spring()
    const clear = spring()
    let width = 0
    let height = 0
    let size = 0
    let travel = 1

    let input: "none" | "drag" | "hold" | "keys" = "none"
    let known = latest.current.confirmation
    // Sent off: the thumb belongs at the end until the action is over.
    let sent = known.state === "pending" || known.state === "done"
    let popped = sent
    // The track opens first; only then does the thumb fly home.
    let returning = false
    let flight = BACK
    let pointer: number | null = null
    let startX = 0
    let grab = 0
    let goal = 0
    let holdFrom = 0
    let holdFor = 0
    let speed = 0
    let lastMove = { x: 0, time: 0 }
    let mirroredAt = NaN
    let touched = false
    let seen = false
    let frame = 0
    let last = 0

    const measure = () => {
      width = root.offsetWidth
      height = root.offsetHeight
      size = thumb.offsetWidth
      travel = Math.max(1, width - height)
      if (sent) x.value = travel
      mirroredAt = NaN
    }

    const end = () => {
      if (sent) return
      sent = true
      popped = false
      input = "none"
      latest.current.onEnd()
    }

    const write = () => {
      const drawn = clamp(draw.value, 0, 1)
      const glass = clamp(clear.value, 0, 1)
      const stretch = Math.min(0.2, Math.abs(x.velocity) / 14000)
      let scaleX = (1 + 0.12 * swell.value) * (1 + stretch)
      let scaleY = (1 + 0.12 * swell.value) * (1 - stretch * 0.6)
      let left = x.value
      if (left < 0 && input === "none") {
        // It lands against the start and squashes instead of passing it.
        const squash = Math.min(0.2, (-1.15 * left) / size)
        scaleX *= 1 - squash
        scaleY *= 1 + squash * 0.6
        left = (-squash * size) / 2
      }
      const middle = left + height / 2
      thumb.style.translate = `${left.toFixed(2)}px 0`
      thumb.style.scale = `${scaleX.toFixed(4)} ${scaleY.toFixed(4)}`
      const percent = clamp(x.value / travel, 0, 1) * 100
      thumb.setAttribute("aria-valuenow", String(Math.round(percent)))
      bed.style.clipPath = trackPath(
        drawn * travel,
        width + Math.max(0, x.value - travel),
        height,
        middle,
        membrane.value * height * 0.043
      )
      root.style.setProperty("--draw", drawn.toFixed(3))
      root.style.setProperty("--clear", glass.toFixed(3))
      root.toggleAttribute("data-clear", glass > 0.01)

      if (latest.current.mirror && glass > 0.01 && !(Math.abs(left - mirroredAt) < 6)) {
        mirroredAt = left
        const box = root.getBoundingClientRect()
        root.style.setProperty(
          "--mirror",
          mirrorAround(root, box.left + middle, box.top + height / 2, size / 2)
        )
      }
    }

    /** Back at the start: nothing is left on the elements. */
    const rest = () => {
      thumb.style.removeProperty("translate")
      thumb.style.removeProperty("scale")
      bed.style.removeProperty("clip-path")
      for (const name of ["--draw", "--clear", "--mirror"]) root.style.removeProperty(name)
      root.removeAttribute("data-clear")
      mirroredAt = NaN
    }

    /** One step of a spring, or all of it with reduced motion. True once it is there. */
    const move = (s: Spring, to: number, config: SpringConfig, dt: number, near: number) => {
      if (!reduced) {
        stepSpring(s, to, config, dt)
        if (!atRest(s, to, near)) return false
      }
      s.value = to
      s.velocity = 0
      return true
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const { state } = latest.current.confirmation

      // A finger that rests on the thumb sends it off too: no drag needed.
      if (input === "drag" && Math.abs(goal) <= SLOP) {
        holdFor += dt
        if (holdFor > HOLD_AFTER) {
          input = "hold"
          holdFrom = x.value
          holdFor = 0
        }
      } else if (input === "hold") {
        holdFor += dt
        goal = holdFrom + (travel - holdFrom) * Math.min(1, holdFor / HOLD_TIME)
      }
      if (returning && draw.value < 0.09) returning = false

      let held = input !== "none"
      const to = held ? goal : sent || returning ? travel : 0
      const config =
        input === "keys" ? KEYS : held ? FOLLOW : sent || returning ? LAND : flight
      const still = move(x, to, config, dt, 0.1)
      if (held && x.value >= travel - 1) {
        end()
        held = false
      }

      const landed = sent && x.value > travel - 2
      const glassy = held || (sent ? !landed : !returning && x.value > size * 0.12)
      const calm = [
        move(swell, held ? 1 : 0, SWELL, dt, 0.003),
        move(membrane, held ? 1 : 0, MEMBRANE, dt, 0.003),
        move(draw, landed ? 1 : 0, DRAW, dt, 0.002),
        move(clear, glassy ? 1 : 0, CLEAR, dt, 0.004),
      ].every(Boolean)
      // It worked: once the track has closed around it, the thumb pops.
      const pops = sent && state === "done" && !popped
      if (pops && draw.value > 0.8) {
        popped = true
        if (!reduced) swell.velocity += 24
      }

      write()
      if (still && calm && !held && !pops && !returning && (landed || !sent)) {
        frame = 0
        if (!sent) rest()
        return
      }
      frame = requestAnimationFrame(tick)
    }
    const wake = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const letGo = () => {
      input = "none"
      wake()
    }

    // React has a new state: the action works, is done, failed or starts over.
    syncRef.current = () => {
      const { confirmation, disabled } = latest.current
      if (disabled && input !== "none") letGo()
      if (confirmation === known) return
      known = confirmation
      if (sent && (known.state === "idle" || known.state === "error")) {
        sent = false
        returning = true
        flight = HOME
      }
      wake()
    }

    const ready = () => !sent && !returning && !latest.current.disabled
    const take = () => {
      touched = true
      flight = BACK
      holdFor = 0
      wake()
    }

    const down = (event: PointerEvent) => {
      if (event.button !== 0 || pointer !== null || !ready()) return
      pointer = event.pointerId
      thumb.setPointerCapture(event.pointerId)
      startX = event.clientX
      goal = Math.max(0, x.value)
      grab = event.clientX - goal
      speed = 0
      lastMove = { x: event.clientX, time: event.timeStamp }
      input = "drag"
      take()
    }
    const drag = (event: PointerEvent) => {
      if (event.pointerId !== pointer || (input !== "drag" && input !== "hold")) return
      if (input === "hold") {
        if (Math.abs(event.clientX - startX) <= SLOP) return
        input = "drag"
        grab = event.clientX - x.value
      }
      const to = event.clientX - grab
      // Against the start the wall gives a little.
      goal = to < 0 ? -3 * (1 - 1 / (1 - to / 40)) : Math.min(to, travel)
      const time = event.timeStamp - lastMove.time
      if (time > 0) speed = (0.6 * (event.clientX - lastMove.x) * 1000) / time + 0.4 * speed
      lastMove = { x: event.clientX, time: event.timeStamp }
      wake()
    }
    const drop = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return
      pointer = null
      if (input === "none") return
      const share = x.value / travel
      const flicked =
        event.timeStamp - lastMove.time < 80 && speed > FLICK.speed && share > FLICK.from
      if (event.type === "pointerup" && (share >= latest.current.threshold || flicked)) end()
      letGo()
    }

    const keyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const step = STEPS[event.key]
      const hold = event.key === " " || event.key === "Enter"
      if (step === undefined && !hold) return
      event.preventDefault()
      if (!ready() || pointer !== null) return
      if (step === undefined) {
        if (event.repeat || input === "hold") return
        take()
        holdFrom = Math.max(0, x.value)
        goal = holdFrom
        input = "hold"
        return
      }
      const share = clamp((input === "none" ? 0 : goal / travel) + step, 0, 1)
      goal = share * travel
      input = share > 0.001 ? "keys" : "none"
      take()
      if (share > 0.999) end()
    }
    const keyUp = (event: KeyboardEvent) => {
      if (event.key !== " " && event.key !== "Enter") return
      if (input === "hold" && pointer === null) letGo()
    }
    const blur = () => {
      if (pointer === null && input !== "none") letGo()
    }

    measure()
    if (sent) {
      draw.value = 1
      write()
    }
    const sizes = new ResizeObserver(() => {
      measure()
      if (sent || input !== "none") write()
    })
    sizes.observe(root)
    const view = new IntersectionObserver(([entry]) => {
      seen = Boolean(entry?.isIntersecting)
    })
    view.observe(root)
    // Until it has been touched, a nudge now and then shows that it moves.
    const nudge = setInterval(() => {
      if (!latest.current.hint || touched || reduced || !seen || !ready()) return
      x.velocity = 300
      wake()
    }, NUDGE)

    const listeners = {
      pointerdown: down,
      pointermove: drag,
      pointerup: drop,
      pointercancel: drop,
      keydown: keyDown,
      keyup: keyUp,
      blur,
    }
    for (const [type, listener] of Object.entries(listeners)) {
      thumb.addEventListener(type, listener as EventListener)
    }
    return () => {
      cancelAnimationFrame(frame)
      clearInterval(nudge)
      sizes.disconnect()
      view.disconnect()
      syncRef.current = () => {}
      rest()
      for (const [type, listener] of Object.entries(listeners)) {
        thumb.removeEventListener(type, listener as EventListener)
      }
    }
  }, [reduced])

  return { rootRef, bedRef, thumbRef }
}

/** A band of light that keeps crossing a label painted by its background. */
export function useShimmer<T extends HTMLElement>(on: boolean) {
  const ref = React.useRef<T>(null)
  const reduced = useReducedMotion()
  const live = on && !reduced

  React.useEffect(() => {
    if (!live) return
    const light = ref.current?.animate(
      { backgroundPosition: ["100% 0", "0% 0"] },
      { duration: 2400, iterations: Infinity }
    )
    return () => light?.cancel()
  }, [live])

  return { ref, live }
}
