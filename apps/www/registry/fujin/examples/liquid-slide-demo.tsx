"use client"

import * as React from "react"
import { AlarmClockIcon } from "lucide-react"

import { LiquidSlide } from "@/registry/fujin/animated/liquid-slide/liquid-slide"

const everySecond = (tick: () => void) => {
  const id = setInterval(tick, 1000)
  return () => clearInterval(id)
}
const clock = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })

/** An alarm: a plain Snooze button, and a slide whose rim mirrors it. */
export default function LiquidSlideDemo() {
  // Empty on the server, so its time is never shown.
  const time = React.useSyncExternalStore(everySecond, clock, () => "")

  return (
    <div className="@container w-full max-w-xl">
      <div className="flex flex-col items-center gap-8 @lg:flex-row @lg:justify-between">
        <div className="flex flex-col items-center @lg:items-start">
          <p className="flex items-center gap-2 text-lg text-muted-foreground">
            <AlarmClockIcon aria-hidden className="size-5" strokeWidth={1.5} />
            <span>
              <span className="font-light">Time to</span>{" "}
              <span className="font-bold tracking-tight">wake up</span>
            </span>
          </p>
          <p
            className={`mt-1 text-7xl font-semibold tracking-tight tabular-nums ${time ? "" : "invisible"}`}
          >
            {time || "00:00"}
          </p>
        </div>
        <div className="flex w-full max-w-72 flex-col gap-3">
          <button
            type="button"
            className="h-24 w-full cursor-pointer rounded-full bg-orange-500 text-xl font-semibold text-white transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring motion-safe:active:scale-[0.97]"
          >
            Snooze
          </button>
          <LiquidSlide
            size="xl"
            mirror
            icon={<span className="size-7 rounded-md bg-current" />}
            doneClassName="bg-foreground text-background"
            successLabel="Stopped"
            resetAfter={2600}
            onConfirm={() => {}}
          >
            Slide to stop
          </LiquidSlide>
        </div>
      </div>
    </div>
  )
}
