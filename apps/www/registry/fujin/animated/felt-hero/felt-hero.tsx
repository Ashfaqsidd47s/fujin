"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import {
  useCycle,
  useMotionScene,
} from "@/registry/fujin/lib/motion-scene/use-motion-scene"
import { cn } from "@/registry/fujin/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

/* Felt colours, mixed from the theme so they follow it. */
const PALETTE = {
  "--felt-red": "var(--destructive)",
  "--felt-red-deep": "color-mix(in oklab, var(--destructive) 75%, black)",
  "--felt-green": "var(--success)",
  "--felt-peach":
    "color-mix(in oklab, color-mix(in oklab, var(--warning), var(--destructive) 35%) 55%, white)",
  "--felt-cream": "color-mix(in oklab, var(--warning) 16%, white)",
  "--felt-ink": "color-mix(in oklab, var(--destructive) 18%, black)",
  "--felt-bg": "color-mix(in oklab, var(--warning) 14%, var(--background))",
} as React.CSSProperties

/* SVG parts that scale or turn about their own middle. */
const SELF = "[transform-box:fill-box] origin-center"

export type FeltHeroStat = {
  value: number
  suffix?: string
  decimals?: number
  label: string
}

type FeltHeroProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  /** Buttons under the copy. Defaults to two. */
  actions?: React.ReactNode
  stats?: FeltHeroStat[]
  /** What the helper bot says, in turn. */
  messages?: string[]
  /** Off: the scene holds still. */
  animated?: boolean
}

const STATS: FeltHeroStat[] = [
  { value: 120, suffix: "+", label: "brands stitched" },
  { value: 9, label: "years of fuzz" },
  { value: 4.9, decimals: 1, suffix: "/5", label: "client rating" },
]

const MESSAGES = [
  "Hi! I'm Pip.",
  "Need a mascot?",
  "We stitch brands by hand.",
  "Bramble says hello too.",
]

function FeltHero({
  eyebrow = "Fuzzwork · a small creative studio",
  title = (
    <>
      Ideas with a little <span className="text-(--felt-red)">fuzz</span>.
    </>
  ),
  description = "We make brands, characters and short films that people want to hold. Soft on the outside, sharp on the inside.",
  actions,
  stats = STATS,
  messages = MESSAGES,
  animated = true,
  className,
  style,
  ...props
}: FeltHeroProps) {
  const felt = `felt${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const { ref, reducedMotion } = useMotionScene<HTMLElement>({
    enabled: animated,
  })
  const said = useCycle(messages.length, 3400, animated && !reducedMotion)

  return (
    <section
      ref={ref}
      data-slot="felt-hero"
      style={{ ...PALETTE, ...style }}
      className={cn(
        "relative isolate grid items-center gap-8 overflow-hidden rounded-[2rem] bg-(--felt-bg) px-6 py-14 text-foreground md:grid-cols-[1.05fr_1fr] md:px-12",
        className
      )}
      {...props}
    >
      <div data-slot="felt-hero-copy" className="relative z-10 max-w-xl">
        <p
          data-enter="0"
          className="mb-5 inline-flex items-center gap-2 rounded-full bg-(--felt-cream) px-3 py-1.5 text-xs font-medium text-(--felt-ink) shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--felt-red)_25%,transparent)]"
        >
          <span aria-hidden className="size-2 rounded-full bg-(--felt-green)" />
          {eyebrow}
        </p>
        <h1
          data-enter="1"
          className="text-5xl leading-[1.02] font-semibold tracking-[-0.035em] text-balance md:text-6xl"
        >
          {title}
        </h1>
        <p
          data-enter="2"
          className="mt-5 max-w-md text-base leading-relaxed text-pretty text-muted-foreground md:text-lg"
        >
          {description}
        </p>
        <div data-enter="3" className="mt-8 flex flex-wrap gap-3">
          {actions ?? (
            <>
              <Button
                size="lg"
                className="h-12 rounded-full bg-(--felt-red) px-6 text-destructive-foreground hover:bg-(--felt-red-deep)"
              >
                Start a project
                <ArrowRightIcon aria-hidden />
              </Button>
              <Button
                size="lg"
                variant="ghost"
                className="h-12 rounded-full px-6 hover:bg-(--felt-cream)"
              >
                See our work
              </Button>
            </>
          )}
        </div>
        {stats.length ? (
          <dl
            data-enter="4"
            className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-dashed border-(--felt-red)/30 pt-6"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1">
                <dt className="text-xs text-muted-foreground">{stat.label}</dt>
                <dd className="text-2xl font-semibold tracking-tight tabular-nums">
                  <span data-count={stat.value} data-decimals={stat.decimals}>
                    {stat.value.toFixed(stat.decimals ?? 0)}
                  </span>
                  {stat.suffix}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      <div
        data-slot="felt-hero-stage"
        data-enter="2"
        className="relative mx-auto aspect-square w-full max-w-[30rem]"
      >
        <svg
          aria-hidden
          viewBox="0 0 480 480"
          className="size-full overflow-visible"
        >
          <defs>
            {/* Felt: fuzzy edges from noise, and a woolly grain on top. */}
            <filter id={felt} x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.85"
                numOctaves="3"
                seed="4"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="5"
                xChannelSelector="R"
                yChannelSelector="G"
                result="fuzz"
              />
              <feColorMatrix in="noise" type="saturate" values="0" result="mono" />
              <feComposite in="mono" in2="fuzz" operator="in" result="grain" />
              <feBlend in="grain" in2="fuzz" mode="soft-light" />
            </filter>
            <radialGradient id={`${felt}-light`} cx="0.36" cy="0.28" r="0.8">
              <stop offset="0" stopColor="white" stopOpacity="0.38" />
              <stop offset="0.45" stopColor="white" stopOpacity="0" />
              <stop offset="1" stopColor="black" stopOpacity="0.28" />
            </radialGradient>
          </defs>

          {/* Things floating about, at different depths. */}
          <g data-depth="-0.7">
            <g data-float="10">
              <path
                d="M86 92 l9 19 21 3 -15 15 4 21 -19 -10 -19 10 4 -21 -15 -15 21 -3 z"
                fill="var(--felt-green)"
                filter={`url(#${felt})`}
              />
            </g>
          </g>
          <g data-depth="0.8">
            <g data-float="12">
              <circle cx="432" cy="300" r="20" fill="var(--felt-peach)" filter={`url(#${felt})`} />
            </g>
          </g>
          <g data-depth="0.5">
            <g data-float="7">
              {/* A sewing button. */}
              <circle cx="414" cy="430" r="22" fill="var(--felt-cream)" filter={`url(#${felt})`} />
              {[
                [406, 422],
                [422, 422],
                [406, 438],
                [422, 438],
              ].map(([x, y]) => (
                <circle key={`${x}${y}`} cx={x} cy={y} r="3.5" fill="var(--felt-ink)" opacity="0.55" />
              ))}
            </g>
          </g>
          <g data-depth="-0.4">
            <g data-float="9">
              <path
                d="M72 420 c-14 -18 -2 -34 12 -28 c14 -6 26 10 12 28 l-12 12 z"
                fill="var(--felt-red)"
                filter={`url(#${felt})`}
              />
            </g>
          </g>

          {/* Bramble. */}
          <ellipse cx="250" cy="432" rx="150" ry="16" fill="black" opacity="0.12" className="blur-[6px]" />
          <g data-depth="0.3">
            <g data-float="6">
              <g filter={`url(#${felt})`}>
                {/* Sprout, swinging from where it is sewn on. */}
                <g
                  data-swing="22"
                  style={{ transformOrigin: "250px 176px", transformBox: "view-box" }}
                >
                  <path d="M250 178 C 248 156, 252 140, 250 122" stroke="var(--felt-green)" strokeWidth="7" strokeLinecap="round" fill="none" />
                  <path d="M250 136 C 226 108, 200 112, 192 132 C 214 148, 236 146, 250 136 Z" fill="var(--felt-green)" />
                  <path d="M250 128 C 270 96, 304 96, 314 118 C 292 138, 266 140, 250 128 Z" fill="var(--felt-green)" />
                </g>
                <ellipse cx="112" cy="330" rx="26" ry="42" transform="rotate(-22 112 330)" fill="var(--felt-red)" />
                <ellipse cx="388" cy="330" rx="26" ry="42" transform="rotate(22 388 330)" fill="var(--felt-red)" />
                <ellipse cx="205" cy="418" rx="36" ry="16" fill="var(--felt-red-deep)" />
                <ellipse cx="295" cy="418" rx="36" ry="16" fill="var(--felt-red-deep)" />
                <path
                  d="M110 380 C 100 250, 170 172, 250 172 C 330 172, 400 250, 390 380 C 388 410, 360 422, 250 422 C 140 422, 112 410, 110 380 Z"
                  fill="var(--felt-red)"
                />
                <path
                  d="M110 380 C 100 250, 170 172, 250 172 C 330 172, 400 250, 390 380 C 388 410, 360 422, 250 422 C 140 422, 112 410, 110 380 Z"
                  fill={`url(#${felt}-light)`}
                />
              </g>
              {/* Running stitch around the edge. */}
              <path
                d="M130 376 C 124 264, 184 194, 250 194 C 316 194, 376 264, 370 376"
                fill="none"
                stroke="var(--felt-cream)"
                strokeWidth="3"
                strokeDasharray="7 9"
                strokeLinecap="round"
                opacity="0.7"
              />
              <ellipse cx="178" cy="324" rx="20" ry="11" fill="var(--felt-peach)" opacity="0.9" />
              <ellipse cx="322" cy="324" rx="20" ry="11" fill="var(--felt-peach)" opacity="0.9" />
              {[205, 295].map((x) => (
                <g key={x} data-blink className={SELF}>
                  <ellipse cx={x} cy="268" rx="30" ry="36" fill="var(--felt-cream)" />
                  <g data-look="9">
                    <circle cx={x} cy="272" r="14" fill="var(--felt-ink)" />
                    <circle cx={x + 5} cy="266" r="4.5" fill="white" />
                  </g>
                </g>
              ))}
              <path d="M230 320 Q250 340 270 320" fill="none" stroke="var(--felt-ink)" strokeWidth="5" strokeLinecap="round" />
            </g>
          </g>

          {/* Pip, the helper bot. */}
          <g data-depth="0.9">
            <g data-float="11">
              <g transform="translate(352 64)">
                <path d="M48 40 L48 16" stroke="var(--felt-cream)" strokeWidth="5" strokeLinecap="round" />
                <circle cx="48" cy="12" r="8" fill="var(--felt-red)" filter={`url(#${felt})`} />
                <g filter={`url(#${felt})`}>
                  <rect x="-8" y="62" width="14" height="30" rx="7" fill="var(--felt-peach)" />
                  <rect x="90" y="62" width="14" height="30" rx="7" fill="var(--felt-peach)" />
                  <rect x="0" y="38" width="96" height="78" rx="30" fill="var(--felt-cream)" />
                  <rect x="0" y="38" width="96" height="78" rx="30" fill={`url(#${felt}-light)`} />
                </g>
                <rect x="13" y="53" width="70" height="46" rx="18" fill="var(--felt-ink)" />
                {[34, 62].map((x) => (
                  <g key={x} data-blink className={SELF}>
                    <g data-look="4">
                      <ellipse cx={x} cy="76" rx="7" ry="9" fill="var(--felt-green)" />
                    </g>
                  </g>
                ))}
              </g>
            </g>
          </g>
        </svg>

        <div
          aria-hidden
          data-slot="felt-hero-bubble"
          data-depth="0.9"
          className="absolute top-[1%] right-[28%] grid max-w-44 rounded-2xl rounded-br-sm bg-card px-3.5 py-2 text-sm font-medium text-card-foreground shadow-lg shadow-black/10 *:[grid-area:1/1]"
        >
          {messages.map((message, i) => (
            <span
              key={message}
              className={cn(
                "transition-[opacity,translate] duration-500",
                i === said ? "opacity-100" : "translate-y-1 opacity-0"
              )}
            >
              {message}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

export { FeltHero }
export type { FeltHeroProps }
