"use client"

import * as React from "react"
import { PauseIcon, PlayIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

import { publication, Wordmark, type Publication } from "./wordmarks"

const store = stores.fashion

const ADVANCE_MS = 6000

const quotes: { publication: Publication; quote: string; issue: string }[] = [
  {
    publication: publication("saturday-edit"),
    quote:
      "The rare knitwear label whose pieces look better in their third winter than their first.",
    issue: "Winter issue, 2025",
  },
  {
    publication: publication("field-and-fold"),
    quote:
      "Linnet & Oake cut coats the way tailors used to: unlined, finished by hand and meant to be repaired.",
    issue: "The outerwear edit, October 2026",
  },
  {
    publication: publication("meridian"),
    quote:
      "Quiet clothes, made carefully, at prices that reflect the work rather than the label.",
    issue: "Ten labels to know, 2026",
  },
  {
    publication: publication("northern-review"),
    quote: "The Hale wrap coat is the one we kept reaching for all season.",
    issue: "Best of the year, 2025",
  },
]

const reducedQuery = "(prefers-reduced-motion: reduce)"

function subscribeMedia(onChange: () => void) {
  const query = window.matchMedia(reducedQuery)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange)
  return () => document.removeEventListener("visibilitychange", onChange)
}

/*
 * Both read through useSyncExternalStore with a server value, so hydration
 * matches and later changes (system setting, switching tabs) apply live.
 */
function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    subscribeMedia,
    () => window.matchMedia(reducedQuery).matches,
    () => false
  )
}

function usePageVisible() {
  return React.useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === "visible",
    () => true
  )
}

/*
 * The timer is the progress line itself: a Web Animations scaleX from 0 to
 * 1 that pauses and resumes in place, and advances the quote when it ends.
 * Pausing therefore never resets or skips the remaining time.
 */
function ProgressLine({
  running,
  onDone,
}: {
  running: boolean
  onDone: () => void
}) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const animation = React.useRef<Animation | null>(null)
  const done = React.useRef(onDone)

  React.useEffect(() => {
    done.current = onDone
  }, [onDone])

  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    const created = node.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: ADVANCE_MS, easing: "linear", fill: "forwards" }
    )
    created.pause()
    created.onfinish = () => done.current()
    animation.current = created
    return () => created.cancel()
  }, [])

  React.useEffect(() => {
    const current = animation.current
    if (!current) return
    if (running) current.play()
    else current.pause()
  }, [running])

  return (
    <span
      ref={ref}
      aria-hidden
      className="absolute inset-0 origin-left scale-x-0 rounded-full bg-foreground"
    />
  )
}

function PressQuotes() {
  const [index, setIndex] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const [engaged, setEngaged] = React.useState(false)
  const reduced = usePrefersReducedMotion()
  const visible = usePageVisible()
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([])

  const running = !paused && !engaged && !reduced && visible
  const current = quotes[index]

  const advance = React.useCallback(
    () => setIndex((at) => (at + 1) % quotes.length),
    []
  )

  // Choosing a publication is a decision to read it: rotation stops until
  // the shopper presses play.
  const choose = (next: number, moveFocus = false) => {
    setIndex(next)
    setPaused(true)
    if (moveFocus) tabs.current[next]?.focus()
  }

  return (
    <section
      data-slot="press-logos"
      aria-labelledby="press-quotes-heading"
      className="border-y px-4 py-10 md:px-8 md:py-12"
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setEngaged(false)
        }
      }}
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <h2
          id="press-quotes-heading"
          className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase"
        >
          In the press
        </h2>

        {current ? (
          <div
            role="tabpanel"
            id="press-quote-panel"
            aria-labelledby={`press-tab-${index}`}
            tabIndex={0}
            className="relative mt-4 grid w-full rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {/* Invisible copies hold the height of the longest quote. */}
            {quotes.map((item) => (
              <figure
                key={item.publication.id}
                aria-hidden
                className="invisible col-start-1 row-start-1"
              >
                <QuoteText quote={item.quote} issue={item.issue} />
              </figure>
            ))}
            <AnimatePresence initial={false} mode="popLayout">
              <motion.figure
                key={current.publication.id}
                data-slot="press-quote"
                initial={{ opacity: 0, y: 8 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: duration.slow, ease: ease.out },
                }}
                exit={{
                  opacity: 0,
                  transition: { duration: duration.fast, ease: ease.in },
                }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <QuoteText
                  quote={current.quote}
                  issue={current.issue}
                  source={current.publication.name}
                />
              </motion.figure>
            </AnimatePresence>
          </div>
        ) : null}

        <div className="mt-8 flex w-full flex-col items-center gap-6 md:flex-row md:justify-center md:gap-8">
          <div
            role="tablist"
            aria-label="Publications"
            className="grid w-full grid-cols-2 gap-x-4 gap-y-2 md:flex md:w-auto md:gap-10"
          >
            {quotes.map((item, position) => {
              const selected = position === index
              return (
                <button
                  key={item.publication.id}
                  ref={(node) => {
                    tabs.current[position] = node
                  }}
                  type="button"
                  role="tab"
                  id={`press-tab-${position}`}
                  aria-selected={selected}
                  aria-controls="press-quote-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => choose(position)}
                  onKeyDown={(event) => {
                    const last = quotes.length - 1
                    const target =
                      event.key === "ArrowRight"
                        ? position === last
                          ? 0
                          : position + 1
                        : event.key === "ArrowLeft"
                          ? position === 0
                            ? last
                            : position - 1
                          : event.key === "Home"
                            ? 0
                            : event.key === "End"
                              ? last
                              : null
                    if (target === null) return
                    event.preventDefault()
                    choose(target, true)
                  }}
                  className={cn(
                    "group flex min-h-12 cursor-pointer flex-col items-center justify-center gap-2.5 rounded-md px-2 pt-2 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {/* Scaled down on phones so two marks fit side by side. */}
                  <span className="flex h-8 [zoom:0.8] items-center md:[zoom:1]">
                    <Wordmark publication={item.publication} />
                  </span>
                  <span
                    aria-hidden
                    className="relative h-0.5 w-full overflow-hidden rounded-full bg-border"
                  >
                    {selected ? (
                      reduced ? (
                        <span className="absolute inset-0 rounded-full bg-foreground" />
                      ) : (
                        <ProgressLine
                          key={index}
                          running={running}
                          onDone={advance}
                        />
                      )
                    ) : null}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Nothing advances under reduced motion, so there is no control. */}
          {reduced ? null : (
            <button
              type="button"
              aria-pressed={paused}
              onClick={() => setPaused((value) => !value)}
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              {paused ? (
                <PlayIcon aria-hidden className="size-4" />
              ) : (
                <PauseIcon aria-hidden className="size-4" />
              )}
              <span className="sr-only">
                {paused ? "Play press quotes" : "Pause press quotes"}
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

function QuoteText({
  quote,
  issue,
  source,
}: {
  quote: string
  issue: string
  source?: string
}) {
  return (
    <>
      <blockquote className="font-serif text-[1.625rem] leading-[1.2] text-balance md:text-[2.25rem] md:leading-[1.15]">
        <p>
          <span aria-hidden>“</span>
          {quote}
          <span aria-hidden>”</span>
        </p>
      </blockquote>
      <figcaption className="mt-4 text-sm text-muted-foreground">
        {source ? <span className="sr-only">{source}, </span> : null}
        {issue}
      </figcaption>
    </>
  )
}

export default function Preview() {
  return (
    <div className="min-h-svh bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-7xl items-center px-4 md:px-8">
          <span className="font-serif text-xl">{store.name}</span>
        </div>
      </header>
      <PressQuotes />
      {/* Below the section, so the tabs are in view in a short frame. */}
      <PreviewHint className="mx-4 my-6 md:mx-auto">
        Quotes advance every six seconds. Choose a publication to read its
        quote; hovering or focusing holds the timer.
      </PreviewHint>
      <PageFiller rows={1} />
    </div>
  )
}
