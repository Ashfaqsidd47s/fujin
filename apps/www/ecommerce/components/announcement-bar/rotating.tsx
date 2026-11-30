"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"

import { DemoPage } from "./demo-page"

const messages = [
  { text: "Free carbon-neutral shipping on orders over $150", href: "#" },
  { text: "New season outerwear has landed", href: "#" },
  { text: "Returns are free for 30 days", href: "#" },
]

const ROTATE_EVERY_MS = 5000

const controlClassName =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-primary-foreground/70 transition-colors outline-none hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary-foreground [&_svg]:size-4"

function RotatingAnnouncementBar() {
  const reducedMotion = useReducedMotion()
  const [index, setIndex] = React.useState(0)
  const [direction, setDirection] = React.useState<1 | -1>(1)
  // Rotation pauses three ways: the button, hovering, and keyboard focus.
  const [paused, setPaused] = React.useState(false)
  const [engaged, setEngaged] = React.useState(false)
  // Announce a message only when the shopper asked for it; reading out the
  // automatic rotation would interrupt whatever they are doing.
  const [announce, setAnnounce] = React.useState(false)

  const rotating = !paused && !engaged && !reducedMotion

  React.useEffect(() => {
    if (!rotating) return
    const timer = window.setInterval(() => {
      setDirection(1)
      setAnnounce(false)
      setIndex((current) => (current + 1) % messages.length)
    }, ROTATE_EVERY_MS)
    return () => window.clearInterval(timer)
  }, [rotating])

  const step = (delta: 1 | -1) => {
    setDirection(delta)
    setAnnounce(true)
    setIndex((current) => (current + delta + messages.length) % messages.length)
  }

  const message = messages[index]

  return (
    <section
      data-slot="announcement-bar"
      aria-label="Announcements"
      aria-roledescription="carousel"
      className="bg-primary text-primary-foreground"
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setEngaged(false)
        }
      }}
    >
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-1 px-2 md:px-6">
        <button
          type="button"
          aria-label={paused ? "Play announcements" : "Pause announcements"}
          className={controlClassName}
          onClick={() => setPaused((current) => !current)}
        >
          {paused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
        </button>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-1">
          <button
            type="button"
            aria-label="Previous announcement"
            className={controlClassName}
            onClick={() => step(-1)}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
          <div
            data-slot="announcement-bar-viewport"
            aria-live={announce ? "polite" : "off"}
            aria-atomic
            className="relative h-10 w-full max-w-md overflow-hidden"
          >
            <AnimatePresence initial={false} custom={direction}>
              <motion.p
                key={index}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${messages.length}`}
                custom={direction}
                variants={{
                  enter: (from: 1 | -1) => ({
                    y: `${from * 100}%`,
                    opacity: 0,
                  }),
                  center: { y: 0, opacity: 1 },
                  exit: (from: 1 | -1) => ({
                    y: `${from * -100}%`,
                    opacity: 0,
                  }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: duration.slow, ease: ease.inOut }}
                className="absolute inset-0 flex items-center justify-center text-center text-sm"
              >
                <a
                  href={message?.href}
                  className="truncate rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary-foreground"
                >
                  {message?.text}
                </a>
              </motion.p>
            </AnimatePresence>
          </div>
          <button
            type="button"
            aria-label="Next announcement"
            className={controlClassName}
            onClick={() => step(1)}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </div>

        {/* Balances the pause button so the message stays centred. */}
        <span aria-hidden className="size-8 shrink-0" />
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage hint="Hover the bar to hold a message. The arrows and pause button work from the keyboard.">
      <RotatingAnnouncementBar />
    </DemoPage>
  )
}
