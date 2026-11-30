"use client"

import * as React from "react"
import { AsteriskIcon, PauseIcon, PlayIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { cn } from "@/lib/utils"

import { DemoPage } from "./demo-page"

const store = stores.food

const phrases = [
  "Roasted on Tuesday",
  "Shipped on Wednesday",
  "In your cup by Friday",
]

/** Pixels per second. Slow enough to read a phrase before it leaves. */
const SPEED = 70

/** How long the line takes to glide to a stop, or back up to speed. */
const EASE_MS = 500

function Phrases({
  hidden = false,
  ref,
  className,
}: {
  hidden?: boolean
  ref?: React.Ref<HTMLUListElement>
  className?: string
}) {
  return (
    <ul
      ref={ref}
      aria-hidden={hidden || undefined}
      className={cn("flex shrink-0 items-center", className)}
    >
      {phrases.map((phrase) => (
        <li
          key={phrase}
          className="flex items-center whitespace-nowrap motion-reduce:justify-center motion-reduce:whitespace-normal"
        >
          <span className="px-[0.3em]">{phrase}</span>
          <AsteriskIcon
            aria-hidden
            strokeWidth={1.5}
            className="size-[0.4em] shrink-0 text-muted-foreground motion-reduce:hidden"
          />
        </li>
      ))}
    </ul>
  )
}

/*
 * Eases the track's CSS animation between full speed and a stop by ramping
 * its playback rate with smoothstep, the way Horizon's marquee does, so it
 * glides to a halt under the pointer instead of freezing mid-letter.
 */
function useEasedStop(
  trackRef: React.RefObject<HTMLElement | null>,
  stopped: boolean
) {
  React.useEffect(() => {
    // No animation exists under reduced motion; there is nothing to ease.
    const animation = trackRef.current?.getAnimations()[0]
    if (!animation) return
    const from = animation.playbackRate
    const to = stopped ? 0 : 1
    if (from === to) return

    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / EASE_MS)
      const eased = t * t * (3 - 2 * t)
      animation.playbackRate = from + (to - from) * eased
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [trackRef, stopped])
}

function OversizeScrollingText() {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const copyRef = React.useRef<HTMLUListElement>(null)
  // The button stops it for good; hover and keyboard focus only hold it.
  const [paused, setPaused] = React.useState(false)
  const [engaged, setEngaged] = React.useState(false)

  useEasedStop(trackRef, paused || engaged)

  // A constant speed in pixels, whatever the type size: the loop's duration
  // follows the measured width of one copy of the line.
  React.useEffect(() => {
    const track = trackRef.current
    const copy = copyRef.current
    if (!track || !copy) return
    const apply = () =>
      track.style.setProperty(
        "--marquee-duration",
        `${(copy.offsetWidth / SPEED).toFixed(2)}s`
      )
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(copy)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      data-slot="scrolling-text"
      aria-label="Roasting schedule"
      className="border-y"
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setEngaged(false)
        }
      }}
    >
      <div className="overflow-hidden py-6 md:py-10">
        {/*
         * Two copies of the line slide left by exactly one copy, so the loop
         * has no seam. With reduced motion the track stands still and the
         * first copy wraps onto as many lines as it needs, so nothing is
         * cut off at the edge of the screen.
         */}
        <div
          ref={trackRef}
          data-slot="scrolling-text-track"
          className={cn(
            "animate-marquee flex w-max font-serif text-[clamp(4.5rem,13vw,11rem)] leading-[1.05] tracking-tight",
            "motion-reduce:w-auto motion-reduce:animate-none motion-reduce:px-4 motion-reduce:text-center motion-reduce:text-[clamp(2.75rem,8vw,6rem)]"
          )}
        >
          <Phrases
            ref={copyRef}
            className="motion-reduce:w-full motion-reduce:flex-col motion-reduce:gap-1"
          />
          <Phrases hidden className="motion-reduce:hidden" />
        </div>
      </div>
      <div className="flex min-h-12 items-center justify-between gap-4 border-t px-4 py-2 md:px-8">
        <p className="text-sm text-muted-foreground">
          Small-lot roasts, shipped the day after they leave the drum.
        </p>
        <button
          type="button"
          data-slot="scrolling-text-toggle"
          aria-pressed={paused}
          onClick={() => setPaused((current) => !current)}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hidden"
        >
          {paused ? (
            <PlayIcon aria-hidden className="size-3.5" />
          ) : (
            <PauseIcon aria-hidden className="size-3.5" />
          )}
          {paused ? "Play" : "Pause"}
          <span className="sr-only"> the moving text</span>
        </button>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Coffee", "Tea & matcha", "Brew gear", "Pantry", "Journal"]}
      hint="Rest the pointer on the line and it glides to a stop; the button stops it for good."
    >
      <OversizeScrollingText />
    </DemoPage>
  )
}
