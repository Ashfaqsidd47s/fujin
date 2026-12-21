"use client"

import * as React from "react"
import { CloudIcon, NavigationIcon } from "lucide-react"

import { LiquidCard } from "@/registry/fujin/animated/liquid-card/liquid-card"
import { useLoop } from "@/registry/fujin/lib/motion-text/use-loop"

const WIDTH = 1200
const HEIGHT = 400

/** Two equal periods of a wave, filled down to the bottom. */
function wave(base: number, tall: number, shift: number) {
  const points = Array.from({ length: 121 }, (_, i) => {
    const turn = (i / 60) * 2 * Math.PI + shift
    const y = base + tall * (Math.sin(turn) + 0.35 * Math.sin(2 * turn + shift))
    return `${((i / 120) * WIDTH).toFixed(1)} ${y.toFixed(1)}`
  })
  return `M${points.join("L")}`
}

/* Folds of colour, back to front. */
const FOLDS = [
  { line: wave(120, 46, 0.4), from: "#8b5cff", to: "#4a1fd6", seconds: 34 },
  { line: wave(185, 52, 2.1), from: "#ff6fb5", to: "#c026d3", seconds: 27, back: true },
  { line: wave(245, 44, 4.2), from: "#ffb25e", to: "#ff4f6d", seconds: 38 },
  { line: wave(310, 38, 5.6), from: "#4cc9ff", to: "#0a5cff", seconds: 24, back: true },
]

function Fold({ index }: { index: number }) {
  const { line, from, to, seconds, back } = FOLDS[index]!
  const ends = [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }]
  const { ref } = useLoop<SVGSVGElement>(back ? ends.reverse() : ends, {
    duration: seconds * 1000,
  })
  const id = `liquid-card-fold-${index}`
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="absolute inset-y-0 left-0 h-full w-[max(200%,75rem)]"
    >
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
      <path d={`${line}V${HEIGHT}H0Z`} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        stroke="white"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

const noop = () => () => {}
const EVENTS = [
  { title: "Design review", note: "10:00 · Studio", color: "bg-[#0a84ff]" },
  { title: "Team standup", note: "14:30 · Room 4", color: "bg-[#ff6b3d]" },
]

/** Two widgets over a phone wallpaper whose folds drift behind them. */
export default function LiquidCardDemo() {
  // Empty on the server, so a built page never shows the day it was built.
  const day = React.useSyncExternalStore(noop, () => new Date().toDateString(), () => "")
  const today = day ? new Date(day) : null

  return (
    <div
      data-bleed
      className="@container relative flex min-h-96 w-full items-center justify-center gap-5 overflow-hidden px-4 py-14"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,#1a1147,#4c1d95_45%,#7c3aed)]"
      >
        {FOLDS.map((fold, i) => (
          <Fold key={fold.from} index={i} />
        ))}
      </div>

      <LiquidCard className="flex size-44 flex-col justify-between p-4">
        <div>
          <p className="flex items-center gap-1 text-[13px] font-semibold">
            Istanbul
            <NavigationIcon aria-hidden className="size-2.5 fill-current" />
          </p>
          <p className="mt-0.5 text-[44px] leading-none font-light tracking-[-0.04em]">16°</p>
        </div>
        <div className="text-xs leading-snug font-semibold">
          <CloudIcon aria-hidden className="mb-1 size-4 fill-current" />
          <p>Cloudy</p>
          <p className="opacity-70">H:19° L:15°</p>
        </div>
      </LiquidCard>

      {/* On a phone only the first one fits. */}
      <LiquidCard className="hidden h-44 w-64 flex-col justify-between p-5 @min-[452px]:flex">
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-semibold">
            {today ? today.toLocaleDateString(undefined, { weekday: "long" }) : "Today"}
          </p>
          <p className="text-[34px] leading-none font-semibold tracking-[-0.05em] tabular-nums">
            {today?.getDate()}
          </p>
        </div>
        <ul className="flex flex-col gap-2">
          {EVENTS.map((event) => (
            <li key={event.title} className="flex items-stretch gap-2.5">
              <span aria-hidden className={`w-1 shrink-0 rounded-full ${event.color}`} />
              <span>
                <span className="block text-[13px] leading-tight font-semibold">{event.title}</span>
                <span className="block text-[11px] font-medium opacity-70">{event.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </LiquidCard>
    </div>
  )
}
