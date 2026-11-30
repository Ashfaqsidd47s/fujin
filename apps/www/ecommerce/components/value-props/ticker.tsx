"use client"

import * as React from "react"
import {
  CalendarCheckIcon,
  CoffeeIcon,
  HandshakeIcon,
  LeafIcon,
  PauseIcon,
  PlayIcon,
  RepeatIcon,
  TruckIcon,
  type LucideIcon,
} from "lucide-react"

import { stores } from "@/ecommerce/data"
import { cn } from "@/lib/utils"

import { DemoPage } from "./demo-page"

const store = stores.food

const promises: { icon: LucideIcon; text: string }[] = [
  { icon: CoffeeIcon, text: "Roasted to order every Tuesday and Friday" },
  {
    icon: CalendarCheckIcon,
    text: "A roast date on every bag, never a best-before",
  },
  { icon: TruckIcon, text: "Free shipping on orders over $40" },
  { icon: LeafIcon, text: "Compostable bags with a one-way valve" },
  { icon: RepeatIcon, text: "Subscriptions you can pause or skip" },
  { icon: HandshakeIcon, text: "Bought from farms and producers we visit" },
]

/* One run of the promises. The track holds two, so the loop is seamless. */
function TickerRun({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center"
    >
      {promises.map((promise) => (
        <li
          key={promise.text}
          className="flex items-center gap-3 px-6 whitespace-nowrap md:px-10"
        >
          <promise.icon
            aria-hidden
            className="size-5 shrink-0 text-muted-foreground"
            strokeWidth={1.5}
          />
          <span>{promise.text}</span>
        </li>
      ))}
    </ul>
  )
}

function TickerValueProps() {
  const [paused, setPaused] = React.useState(false)

  return (
    <section
      data-slot="value-props"
      aria-label="Why Ochre & Oat"
      className="relative border-y bg-background text-sm md:text-base"
    >
      {/*
       * Moving version: the track slides left by one run, then repeats. It
       * holds still under the pointer and stops for good with the button.
       * Only the first run is read out; the copy exists for the loop.
       */}
      <div className="flex items-center motion-reduce:hidden">
        <div className="relative min-w-0 flex-1 overflow-hidden py-4 md:py-5">
          <div
            data-slot="value-props-track"
            data-paused={paused || undefined}
            className={cn(
              "animate-marquee flex w-max [--marquee-duration:55s]",
              "hover:[animation-play-state:paused] data-paused:[animation-play-state:paused]"
            )}
          >
            <TickerRun />
            <TickerRun hidden />
          </div>
          {/* Soft edges so phrases fade out instead of being cut by the frame. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-linear-to-r from-background to-transparent md:w-20"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l from-background to-transparent md:w-20"
          />
        </div>
        <div className="flex shrink-0 items-center self-stretch border-l px-2 md:px-3">
          <button
            type="button"
            aria-label={paused ? "Play the promises" : "Pause the promises"}
            data-slot="value-props-pause"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4"
            onClick={() => setPaused((current) => !current)}
          >
            {paused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
          </button>
        </div>
      </div>

      {/*
       * Reduced motion: no ticker at all. The same promises sit still, wrapped
       * and centred, so every one can be read without waiting for it.
       */}
      <ul
        data-slot="value-props-static"
        className="mx-auto hidden max-w-7xl flex-wrap justify-center gap-x-8 gap-y-3 px-4 py-5 motion-reduce:flex md:px-8"
      >
        {promises.map((promise) => (
          <li key={promise.text} className="flex items-center gap-2.5">
            <promise.icon
              aria-hidden
              className="size-5 shrink-0 text-muted-foreground"
              strokeWidth={1.5}
            />
            <span>{promise.text}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="Hover to hold the line; the button on the right stops it for good."
    >
      <TickerValueProps />
    </DemoPage>
  )
}
