"use client"

import * as React from "react"

import {
  CUP_BUMP_AT_MS,
  CUP_PHASE_MS,
  playCupHover,
  playCupIdle,
  playCupPhase,
  type CupPhase,
} from "@/registry/fujin/lib/coffee-cup/cup-motion"

/**
 * State for `coffee-cup`, with no markup:
 *
 *   idle ──in view──▶ hello ──pick a drink──▶ pour ──▶ idle
 *     │                 └── ignored / Escape ──────────▶ idle
 *     └──click──▶ spill ──▶ fresh (name known) ──▶ idle
 *                       └─▶ ask (no name) ──answer──▶ fresh
 *
 * A greeting or a question waits while the visitor is on it (pointer or
 * focus) and goes away by itself otherwise.
 */

export type CupDrink = "tea" | "coffee"

export type CupGreeting = { hi: string; offer: string }

/** What the cup says first, by the visitor's own clock. */
export function greetingFor(date: Date): CupGreeting {
  const h = date.getHours()
  if (h >= 5 && h < 12) return { hi: "Good morning", offer: "Have a tea to start the day?" }
  if (h >= 12 && h < 17) return { hi: "Good afternoon", offer: "Have a tea while you watch?" }
  if (h >= 17 && h < 22) return { hi: "Good evening", offer: "Have a tea and enjoy the show?" }
  return { hi: "Up late", offer: "Have a tea, it's on us." }
}

export type UseCoffeeCupOptions = {
  /** The visitor's first name, if known. Written on the cup and used in greetings. */
  name?: string
  /** Called with the name typed in after a spill. */
  onNameChange?: (name: string) => void
  /** On the cup while no name is known. */
  fallbackName?: string
  /** What is in the cup at first. */
  defaultDrink?: CupDrink
  onDrinkChange?: (drink: CupDrink) => void
  /** Say hello when the cup comes into view (and once more on a later visit). */
  greet?: boolean
  /** The first greeting. Defaults to one by the time of day. */
  greeting?: (date: Date) => CupGreeting
  /** The second greeting, on coming back. */
  welcomeBack?: CupGreeting
}

/** How long the cup is in view before it says hello, and how long until it may say it again. */
const HELLO_AFTER_MS = 900
const HELLO_AGAIN_MS = 30000

const REDUCE = "(prefers-reduced-motion: reduce)"

function useReducedMotion() {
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

export function useCoffeeCup({
  name: nameProp,
  onNameChange,
  fallbackName = "You",
  defaultDrink = "coffee",
  onDrinkChange,
  greet = true,
  greeting = greetingFor,
  welcomeBack = { hi: "Welcome back", offer: "Ready for a refill?" },
}: UseCoffeeCupOptions = {}) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const cupRef = React.useRef<HTMLButtonElement>(null)

  const reducedMotion = useReducedMotion()
  const [typedName, setTypedName] = React.useState("")
  const known = (nameProp ?? "").trim() || typedName
  const name = known || fallbackName

  const [phase, setPhase] = React.useState<CupPhase>("idle")
  const [spills, setSpills] = React.useState(0)
  const [drink, setDrink] = React.useState<CupDrink>(defaultDrink)
  const [hello, setHello] = React.useState<CupGreeting>({ hi: "", offer: "" })
  const [draft, setDraft] = React.useState("")
  /** On the greeting or typing a name: it waits. */
  const [answering, setAnswering] = React.useState(false)

  const greetingRef = React.useRef(greeting)
  const welcomeRef = React.useRef(welcomeBack)
  React.useEffect(() => {
    greetingRef.current = greeting
    welcomeRef.current = welcomeBack
  })

  // Says hello once it is in view, and once more if they come back later.
  React.useEffect(() => {
    const el = rootRef.current
    if (!el || !greet) return
    let timer: ReturnType<typeof setTimeout> | undefined
    let times = 0
    let last = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer)
        if (!entry?.isIntersecting) {
          // Scrolled away with the greeting still up: it is gone when they return.
          setPhase((p) => (p === "hello" ? "idle" : p))
          setAnswering(false)
          return
        }
        if (times >= 2 || (times && Date.now() - last < HELLO_AGAIN_MS)) return
        timer = setTimeout(() => {
          setHello(times ? welcomeRef.current : greetingRef.current(new Date()))
          times += 1
          last = Date.now()
          setPhase((p) => (p === "idle" ? "hello" : p))
        }, HELLO_AFTER_MS)
      },
      { threshold: 0.8 }
    )
    observer.observe(el)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [greet])

  // Each phase ends by itself.
  React.useEffect(() => {
    if (phase === "idle" || ((phase === "ask" || phase === "hello") && answering)) {
      return
    }
    const next: CupPhase =
      phase === "spill" ? (known ? "fresh" : "ask") : "idle"
    const timer = setTimeout(() => setPhase(next), CUP_PHASE_MS[phase])
    return () => clearTimeout(timer)
  }, [phase, known, answering])

  // The motion of each phase, and the table being bumped by a spill.
  React.useEffect(() => {
    const el = rootRef.current
    if (!el || reducedMotion) return
    const stop = playCupPhase(el, phase)
    if (phase !== "spill") return stop
    const bump = setTimeout(() => {
      el.dispatchEvent(new CustomEvent("fujin:bump", { bubbles: true }))
    }, CUP_BUMP_AT_MS)
    return () => {
      clearTimeout(bump)
      stop()
    }
  }, [phase, spills, reducedMotion])

  // Steam and blinking, always; the cup that lands after a spill is a new drawing.
  const drawing = phase === "ask" || phase === "fresh" ? "new" : "cup"
  React.useEffect(() => {
    const el = rootRef.current
    if (!el || reducedMotion) return
    return playCupIdle(el)
  }, [reducedMotion, drawing])

  const stopHover = React.useRef<(() => void) | null>(null)
  const endHover = () => {
    stopHover.current?.()
    stopHover.current = null
  }
  React.useEffect(() => {
    if (phase !== "idle") endHover()
  }, [phase])
  React.useEffect(() => endHover, [])

  const backToCup = () => {
    // What had the keyboard goes away, so it goes back to the cup.
    cupRef.current?.focus({ preventScroll: true })
    setAnswering(false)
  }

  const busy = phase === "spill" || phase === "fresh" || phase === "pour"

  const cupHandlers = {
    onClick() {
      if (busy) return
      setSpills((n) => n + 1)
      setDraft("")
      setAnswering(false)
      setPhase("spill")
    },
    onPointerEnter(event: React.PointerEvent<HTMLButtonElement>) {
      const el = rootRef.current
      if (
        !el ||
        phase !== "idle" ||
        reducedMotion ||
        event.pointerType === "touch" ||
        stopHover.current
      ) {
        return
      }
      stopHover.current = playCupHover(el)
    },
    onPointerLeave: endHover,
  }

  const pour = (next: CupDrink) => {
    backToCup()
    setDrink(next)
    onDrinkChange?.(next)
    setPhase("pour")
  }

  const dismiss = () => {
    backToCup()
    setPhase("idle")
  }

  /** Writes what they typed on the cup; with nothing typed the question just goes. */
  const answer = () => {
    const typed = draft.trim()
    backToCup()
    if (!typed) return setPhase("idle")
    setTypedName(typed)
    onNameChange?.(typed)
    setPhase("fresh")
  }

  /** Props for the greeting or the question while it is up: it waits for them. */
  const holdHandlers = {
    onPointerEnter: () => setAnswering(true),
    onPointerLeave: () => setAnswering(false),
    onFocus: () => setAnswering(true),
    onBlur: () => {
      if (phase !== "ask" || !draft.trim()) setAnswering(false)
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === "Escape") dismiss()
    },
  }

  return {
    rootRef,
    cupRef,
    phase,
    drawing,
    /** How many times it has spilled, from 0. */
    turn: Math.max(0, spills - 1),
    drink,
    name,
    known,
    hello,
    draft,
    setDraft,
    busy,
    reducedMotion,
    cupHandlers,
    holdHandlers,
    pour,
    answer,
    dismiss,
  }
}
