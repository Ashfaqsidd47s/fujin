"use client"

import * as React from "react"
import { PauseIcon, PlayIcon, SparkleIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { DemoPage } from "./demo-page"

const messages = [
  "Free shipping over $150",
  "New season outerwear has landed",
  "30-day free returns",
  "Members get early access to the archive sale",
]

// One pass of the track repeats the messages enough times to be wider than
// any screen; otherwise a wide monitor would show a gap before the loop.
const REPEATS = 3

function MarqueeRow({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center"
    >
      {Array.from({ length: REPEATS }, (_, repeat) =>
        messages.map((message) => (
          <li
            key={`${repeat}-${message}`}
            // Only the first run is read out; the rest is visual filler.
            aria-hidden={repeat > 0 || undefined}
            className="flex items-center whitespace-nowrap"
          >
            <span className="px-6">{message}</span>
            <SparkleIcon aria-hidden className="size-3 opacity-60" />
          </li>
        ))
      )}
    </ul>
  )
}

function MarqueeAnnouncementBar() {
  const [paused, setPaused] = React.useState(false)

  return (
    <section
      data-slot="announcement-bar"
      aria-label="Announcements"
      className="relative flex h-10 items-center overflow-hidden bg-primary text-sm text-primary-foreground"
    >
      {/*
       * The track holds the messages twice and slides left by one copy, so
       * the loop is seamless. The second copy is hidden from assistive tech.
       * With reduced motion the track stands still and shows the first few.
       */}
      <div
        data-slot="announcement-bar-track"
        data-paused={paused || undefined}
        className={cn(
          "animate-marquee flex w-max [--marquee-duration:60s]",
          "hover:[animation-play-state:paused] data-paused:[animation-play-state:paused]",
          "motion-reduce:animate-none"
        )}
      >
        <MarqueeRow />
        <MarqueeRow hidden />
      </div>

      {/* Soft edges so text fades out instead of being cut by the screen. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-linear-to-r from-primary to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-linear-to-l from-primary from-40% to-transparent"
      />

      <button
        type="button"
        aria-label={paused ? "Play announcements" : "Pause announcements"}
        aria-pressed={paused}
        className="absolute right-2 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-primary-foreground/70 transition-colors outline-none hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary-foreground motion-reduce:hidden [&_svg]:size-4"
        onClick={() => setPaused((current) => !current)}
      >
        {paused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
      </button>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage hint="The ticker holds still while the pointer is over it, and the button on the right stops it for good.">
      <MarqueeAnnouncementBar />
    </DemoPage>
  )
}
