"use client"

import * as React from "react"
import { PauseIcon, PlayIcon, SearchIcon, ShoppingBagIcon } from "lucide-react"

import type { Store } from "@/ecommerce/data/types"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

/*
 * Shared by the product-features variants: the product page the section sits
 * on, and the timer behind the two variants that step through on their own.
 */

/* Links that would open another page; the preview stays where it is. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

/*
 * Preview scaffolding: a plain store header with a breadcrumb back to the
 * product, so the section reads as part of a product page, below the fold.
 */
export function FeaturePage({
  store,
  product,
  hint,
  children,
}: {
  store: Store
  product: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <div
        aria-hidden
        className="mx-auto flex h-14 max-w-7xl items-center justify-between border-b px-4 md:px-8"
      >
        <span className="font-serif text-xl tracking-tight md:text-2xl">
          {store.name}
        </span>
        <span className="hidden text-xs text-muted-foreground sm:block">
          Shop / {product}
        </span>
        <span className="flex gap-4 text-muted-foreground">
          <SearchIcon className="size-5" />
          <ShoppingBagIcon className="size-5" />
        </span>
      </div>
      {hint ? <PreviewHint className="mt-5">{hint}</PreviewHint> : null}
      {children}
      <PageFiller rows={1} />
    </div>
  )
}

/*
 * A media query read through `useSyncExternalStore`, so hydration renders
 * the server's answer first and only then switches, instead of mismatching
 * the server HTML.
 */
function useMediaQuery(query: string, serverValue: boolean) {
  const subscribe = React.useCallback(
    (callback: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", callback)
      return () => list.removeEventListener("change", callback)
    },
    [query]
  )
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue
  )
}

function subscribeToVisibility(callback: () => void) {
  document.addEventListener("visibilitychange", callback)
  return () => document.removeEventListener("visibilitychange", callback)
}

/* False while the tab is in the background, so nothing advances unseen. */
function usePageVisible() {
  return React.useSyncExternalStore(
    subscribeToVisibility,
    () => document.visibilityState === "visible",
    () => true
  )
}

type AutoAdvanceOptions = {
  count: number
  /** Milliseconds each step stays before the next one. */
  interval: number
  /**
   * Keyframes for the progress indicator of the current step (a ring
   * filling, a bar growing). Must be a stable, module-level value.
   */
  keyframes: Keyframe[]
  /**
   * Only advance where this media query matches, e.g. not on phones, where
   * a panel changing under the thumb moves everything below it.
   */
  autoplayWhen?: string
}

/*
 * Steps that advance on their own, the way Shine's ingredient tabs do, with
 * every kill switch WCAG 2.2.2 asks for:
 *
 * - the progress indicator *is* the timer: a Web Animation that runs for the
 *   interval and advances the step when it finishes. Pausing it holds the
 *   exact moment, so resuming does not restart the count;
 * - it only runs while the section is on screen, the tab is visible, nothing
 *   inside is hovered or focused, and the shopper has not pressed pause;
 * - choosing a step directly stops the timer for good (Baymard: rotation
 *   that resumes after an interaction fights the reader). Play restarts it;
 * - under reduced motion (and outside `autoplayWhen`) there is no timer.
 */
export function useAutoAdvance<P extends Element>({
  count,
  interval,
  keyframes,
  autoplayWhen = "all",
}: AutoAdvanceOptions) {
  // The server assumes no timer: no pause button flashes in before hydration.
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", true)
  const allowed = useMediaQuery(autoplayWhen, false)
  const pageVisible = usePageVisible()
  const [index, setIndex] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const [engaged, setEngaged] = React.useState(false)
  const [inView, setInView] = React.useState(false)
  // True once the step has changed: the first step stays as the server
  // rendered it, later ones may animate in.
  const [stepped, setStepped] = React.useState(false)

  const rootRef = React.useRef<HTMLElement | null>(null)
  const progressRef = React.useRef<P | null>(null)
  const animationRef = React.useRef<Animation | null>(null)

  const autoplay = allowed && !reducedMotion
  const running = autoplay && !paused && !engaged && inView && pageVisible

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      { threshold: 0.35 }
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  // A fresh, paused timer for every step.
  React.useEffect(() => {
    const element = progressRef.current
    if (!autoplay || !element) return
    const animation = element.animate(keyframes, {
      duration: interval,
      easing: "linear",
      fill: "both",
    })
    animation.pause()
    animation.onfinish = () => {
      setStepped(true)
      setIndex((current) => (current + 1) % count)
    }
    animationRef.current = animation
    return () => {
      animation.onfinish = null
      animation.cancel()
      animationRef.current = null
    }
  }, [index, autoplay, count, interval, keyframes])

  // Declared after the effect above, so a new step's timer exists by now.
  React.useEffect(() => {
    const animation = animationRef.current
    if (!animation) return
    if (running) animation.play()
    else animation.pause()
  }, [running, index, autoplay])

  const select = React.useCallback((next: number) => {
    setStepped(true)
    setIndex(next)
    setPaused(true)
  }, [])

  const togglePaused = React.useCallback(() => {
    setPaused((current) => !current)
  }, [])

  const engageProps = {
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") setEngaged(true)
    },
    onPointerLeave: () => setEngaged(false),
    onFocus: () => setEngaged(true),
    onBlur: (event: React.FocusEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setEngaged(false)
    },
  }

  return {
    index,
    stepped,
    select,
    paused,
    togglePaused,
    autoplay,
    running,
    rootRef,
    progressRef,
    engageProps,
  }
}

/*
 * The visible kill switch. It names what it controls, and says "Play" once
 * the shopper has stopped the tour by choosing a step themselves.
 */
export function AutoAdvanceToggle({
  paused,
  onToggle,
  label,
  className,
}: {
  paused: boolean
  onToggle: () => void
  /** What advances, e.g. "ingredient tour". */
  label: string
  className?: string
}) {
  return (
    <button
      type="button"
      data-slot="auto-advance-toggle"
      aria-label={paused ? `Play ${label}` : `Pause ${label}`}
      onClick={onToggle}
      className={cn(
        "inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border bg-background px-3.5 text-xs font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-3.5",
        className
      )}
    >
      {paused ? (
        <PlayIcon aria-hidden className="fill-current" />
      ) : (
        <PauseIcon aria-hidden className="fill-current" />
      )}
      <span aria-hidden>{paused ? "Play" : "Pause"}</span>
    </button>
  )
}
