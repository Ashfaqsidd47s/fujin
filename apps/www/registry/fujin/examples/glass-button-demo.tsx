"use client"

import * as React from "react"
import { CloudIcon, SparklesIcon, SunIcon, WindIcon } from "lucide-react"

import {
  GlassButton,
  GlassPanel,
  type GlassVariant,
} from "@/registry/fujin/animated/glass-button/glass-button"

const OPTIONS = [
  { label: "Fujin AI", icon: SparklesIcon },
  { label: "Nimbus", icon: CloudIcon },
  { label: "Zephyr", icon: WindIcon },
  { label: "Solstice", icon: SunIcon },
]

function Picker({ variant, label }: { variant: GlassVariant; label: string }) {
  const [chosen, setChosen] = React.useState(0)

  return (
    <figure className="flex flex-col items-center gap-3">
      <GlassPanel
        variant={variant}
        role="group"
        aria-label={`${label}: model`}
        className="w-60 max-sm:w-52"
      >
        {OPTIONS.map(({ label: name, icon: Icon }, i) => (
          <GlassButton
            key={name}
            variant={variant}
            tone={i === chosen ? "solid" : "clear"}
            aria-pressed={i === chosen}
            onClick={() => setChosen(i)}
            className="w-full text-xs tracking-[0.12em] uppercase"
          >
            <Icon aria-hidden className="size-3.5!" />
            {name}
          </GlassButton>
        ))}
      </GlassPanel>
      <figcaption className="text-xs text-foreground/80">{label}</figcaption>
    </figure>
  )
}

/* An iOS-style wallpaper: deep night, slow colour light, glossy ribbons. */
const RIBBONS = [
  {
    d: "M-120 560 C 120 300, 380 620, 560 380 S 860 120, 1000 260",
    width: 96,
    from: "var(--info)",
    to: "var(--chart-4)",
  },
  {
    d: "M-80 760 C 200 560, 420 860, 640 600 S 900 420, 1040 520",
    width: 70,
    from: "var(--chart-4)",
    to: "var(--chart-5)",
  },
  {
    d: "M-60 180 C 200 60, 360 300, 560 160 S 860 -20, 1020 80",
    width: 44,
    from: "var(--chart-1)",
    to: "var(--info)",
  },
]

function Wallpaper() {
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden bg-background">
      {/* Colour light, turning slowly so the glass has something moving to bend. */}
      <div
        className="absolute top-1/2 left-1/2 size-[64rem] -translate-1/2 motion-safe:animate-spin"
        style={{ animationDuration: "60s" }}
      >
        <div className="absolute top-[18%] left-[22%] size-[26rem] rounded-full bg-chart-1 opacity-80 blur-[90px]" />
        <div className="absolute top-[40%] right-[16%] size-[22rem] rounded-full bg-chart-4 opacity-70 blur-[90px]" />
        <div className="absolute bottom-[16%] left-[34%] size-[20rem] rounded-full bg-info opacity-60 blur-[80px]" />
      </div>
      <div
        className="absolute top-1/2 left-1/2 size-[52rem] -translate-1/2 motion-safe:animate-spin"
        style={{ animationDuration: "90s", animationDirection: "reverse" }}
      >
        <div className="absolute top-[12%] right-[26%] size-[16rem] rounded-full bg-chart-5 opacity-55 blur-[80px]" />
      </div>

      {/* Glossy ribbons: a colour sweep, a soft glow under it and a lit edge. */}
      <svg
        viewBox="0 0 960 800"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
      >
        <defs>
          {RIBBONS.map((ribbon, i) => (
            <linearGradient key={i} id={`glass-demo-ribbon-${i}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" style={{ stopColor: ribbon.from }} />
              <stop offset="1" style={{ stopColor: ribbon.to }} />
            </linearGradient>
          ))}
        </defs>
        {/* Larger than the frame, so no ribbon end shows as they turn. */}
        <g transform="translate(480 400) scale(1.6) translate(-480 -400)">
        <g
          className="origin-center motion-safe:animate-[spin_120s_linear_infinite]"
          style={{ transformBox: "view-box" }}
        >
          {RIBBONS.map((ribbon, i) => (
            <g key={i} fill="none" strokeLinecap="round">
              <path
                d={ribbon.d}
                stroke={`url(#glass-demo-ribbon-${i})`}
                strokeWidth={ribbon.width * 1.4}
                opacity="0.35"
                className="blur-2xl"
              />
              <path
                d={ribbon.d}
                stroke={`url(#glass-demo-ribbon-${i})`}
                strokeWidth={ribbon.width}
                opacity="0.9"
              />
              <path
                d={ribbon.d}
                stroke="var(--foreground)"
                strokeWidth={ribbon.width * 0.08}
                opacity="0.35"
                transform={`translate(0 ${-ribbon.width * 0.32})`}
              />
            </g>
          ))}
        </g>
        </g>
      </svg>

      {/* Darker towards the edges, like a lock screen. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,color-mix(in_oklab,var(--background)_70%,transparent))]" />
    </div>
  )
}

export default function GlassButtonDemo() {
  return (
    <div className="dark relative isolate flex min-h-[34rem] w-full flex-wrap items-center justify-center gap-10 overflow-hidden rounded-xl border p-8 text-foreground max-sm:gap-6 max-sm:p-4">
      <Wallpaper />
      <Picker variant="glass" label="Glass" />
      <Picker variant="liquid" label="Liquid glass" />
    </div>
  )
}
