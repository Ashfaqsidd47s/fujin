"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { useMotionScene } from "@/registry/fujin/lib/motion-scene/use-motion-scene"
import { cn } from "@/registry/fujin/lib/utils"

export type ValueCardCopy = {
  /** The big number, counted up when seen. */
  value: number
  decimals?: number
  /** Right after the number, e.g. "×" or " h". */
  suffix?: string
  title: string
  description: string
}

type ValueCardsProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  /**
   * Copy for the four cards, in order: speed (bars), time (rings), one
   * source (graph), security (shield). Each merges over its default.
   */
  cards?: Partial<ValueCardCopy>[]
  /** Points listed on the security card. */
  checks?: string[]
  /** Off: no glow, reveals or count-ups. */
  animated?: boolean
}

const CARDS: ValueCardCopy[] = [
  {
    value: 2,
    suffix: "×",
    title: "faster releases",
    description:
      "Work that took two weeks now takes one. Reviews, checks and hand-offs run themselves.",
  },
  {
    value: 11,
    suffix: " h",
    title: "back every week",
    description: "Per person, from fewer status meetings and no chasing.",
  },
  {
    value: 1,
    title: "place for everything",
    description: "Docs, tasks and decisions, linked. Nobody asks for the latest version.",
  },
  {
    value: 99.99,
    decimals: 2,
    suffix: "%",
    title: "uptime, secure by default",
    description:
      "Single sign-on, roles and a full audit log from day one, not an enterprise add-on.",
  },
]

const CHECKS = ["SSO and SCIM", "Roles per space", "Audit log", "Data in the EU or US"]

/* Before and after, as bar heights out of 100. */
const BARS = [34, 42, 38, 46, 40, 44, 62, 70, 76, 84, 88, 96]

const NODES = [
  { x: 36, y: 34 },
  { x: 164, y: 30 },
  { x: 182, y: 96 },
  { x: 100, y: 124 },
  { x: 22, y: 102 },
]

function ValueCards({
  eyebrow = "Why teams switch to Relay",
  title = "Less busywork. More finished work.",
  description = "Relay takes the hand-offs, status updates and copy-pasting off your plate, so the team spends its week on the work itself.",
  cards,
  checks = CHECKS,
  animated = true,
  className,
  ...props
}: ValueCardsProps) {
  const { ref } = useMotionScene<HTMLElement>({ enabled: animated, parallax: 0 })
  const copy = CARDS.map((card, i) => ({ ...card, ...cards?.[i] }))
  const [speed, time, source, secure] = copy as [
    ValueCardCopy,
    ValueCardCopy,
    ValueCardCopy,
    ValueCardCopy,
  ]

  return (
    <section
      ref={ref}
      data-slot="value-cards"
      className={cn("px-6 py-16 text-foreground md:px-10 md:py-20", className)}
      {...props}
    >
      <div className="mx-auto max-w-2xl text-center">
        <p
          data-rise
          className="text-sm font-medium text-chart-1"
        >
          {eyebrow}
        </p>
        <h2
          data-rise
          data-delay="80"
          className="mt-3 text-4xl font-semibold tracking-[-0.035em] text-balance md:text-5xl"
        >
          {title}
        </h2>
        <p
          data-rise
          data-delay="160"
          className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-pretty text-muted-foreground"
        >
          {description}
        </p>
      </div>

      <ul className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-3">
        <Card delay={0} className="md:col-span-2" copy={speed}>
          <svg aria-hidden viewBox="0 0 320 120" className="h-32 w-full overflow-visible">
            <line x1="0" y1="112" x2="320" y2="112" className="stroke-border" strokeWidth="1" />
            {BARS.map((height, i) => (
              <rect
                key={i}
                data-grow
                data-delay={250 + i * 55}
                x={4 + i * 26.5}
                y={112 - height}
                width="17"
                height={height}
                rx="4"
                className={cn(
                  "[transform-box:fill-box] origin-bottom",
                  i < 6 ? "fill-muted-foreground/20" : "fill-chart-1"
                )}
              />
            ))}
          </svg>
          <p aria-hidden className="mt-3 flex gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-xs bg-muted-foreground/30" /> Before
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-xs bg-chart-1" /> With Relay
            </span>
          </p>
        </Card>

        <Card delay={120} copy={time}>
          <svg aria-hidden viewBox="0 0 120 120" className="mx-auto size-32 -rotate-90">
            <circle cx="60" cy="60" r="50" fill="none" strokeWidth="10" className="stroke-muted-foreground/12" />
            <circle
              data-draw="0.72"
              data-delay="300"
              cx="60"
              cy="60"
              r="50"
              pathLength={1}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="0.72 1"
              className="stroke-chart-4"
            />
            <circle cx="60" cy="60" r="34" fill="none" strokeWidth="8" className="stroke-muted-foreground/12" />
            <circle
              data-draw="0.46"
              data-delay="450"
              cx="60"
              cy="60"
              r="34"
              pathLength={1}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="0.46 1"
              className="stroke-chart-1"
            />
          </svg>
        </Card>

        <Card delay={240} copy={source}>
          <svg aria-hidden viewBox="0 0 200 140" className="mx-auto h-32 w-full overflow-visible">
            {NODES.map((node, i) => {
              const d = `M100 70 L${node.x} ${node.y}`
              return (
                <g key={d}>
                  <path
                    data-draw
                    data-delay={300 + i * 90}
                    d={d}
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeWidth="1.5"
                    className="stroke-border"
                  />
                  <path
                    data-flow={i % 2 ? 26 : 34}
                    d={d}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray="2 22"
                    className="stroke-chart-1"
                  />
                </g>
              )
            })}
            {NODES.map((node, i) => (
              <g key={`${node.x}-${node.y}`} data-rise data-delay={500 + i * 90}>
                <rect
                  x={node.x - 11}
                  y={node.y - 11}
                  width="22"
                  height="22"
                  rx="7"
                  strokeWidth="1"
                  className="fill-card stroke-border"
                />
                <rect
                  x={node.x - 4}
                  y={node.y - 4}
                  width="8"
                  height="8"
                  rx="2"
                  className={i % 2 ? "fill-chart-4" : "fill-muted-foreground/40"}
                />
              </g>
            ))}
            <circle data-pulse cx="100" cy="70" r="17" className="fill-chart-1/30 [transform-box:fill-box] origin-center" />
            <circle cx="100" cy="70" r="17" className="fill-chart-1" />
            <path d="M93 70 l5 5 l9 -10" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="stroke-primary-foreground" />
          </svg>
        </Card>

        <Card delay={360} className="md:col-span-2" copy={secure} wide>
          <div className="grid items-center gap-6 sm:grid-cols-[8rem_1fr]">
            <svg aria-hidden viewBox="0 0 120 120" className="mx-auto size-28 overflow-visible">
              <circle data-pulse cx="60" cy="60" r="40" className="fill-success/15 [transform-box:fill-box] origin-center" />
              <path
                d="M60 12 L98 26 V58 C98 82 82 100 60 108 C38 100 22 82 22 58 V26 Z"
                className="fill-success/10"
              />
              <path
                data-draw
                data-delay="300"
                d="M60 12 L98 26 V58 C98 82 82 100 60 108 C38 100 22 82 22 58 V26 Z"
                pathLength={1}
                strokeDasharray="1 1"
                fill="none"
                strokeWidth="3"
                strokeLinejoin="round"
                className="stroke-success"
              />
              <path
                data-draw
                data-delay="900"
                d="M44 60 L55 71 L78 48"
                pathLength={1}
                strokeDasharray="1 1"
                fill="none"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-success"
              />
            </svg>
            <ul className="grid gap-2.5 text-sm sm:grid-cols-2">
              {checks.map((check, i) => (
                <li
                  key={check}
                  data-rise
                  data-delay={600 + i * 90}
                  className="flex items-center gap-2"
                >
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-success/15 text-success">
                    <CheckIcon aria-hidden className="size-3" strokeWidth={3} />
                  </span>
                  {check}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </ul>
    </section>
  )
}

function Card({
  copy,
  delay,
  wide,
  className,
  children,
}: {
  copy: ValueCardCopy
  delay: number
  wide?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <li
      data-slot="value-card"
      data-rise
      data-delay={delay}
      data-glow
      className={cn(
        "group/card relative isolate flex flex-col overflow-hidden rounded-3xl bg-card p-6 text-card-foreground ring-1 ring-border md:p-7",
        className
      )}
    >
      {/* Spotlight: a soft fill and a lit edge, both at the cursor. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(22rem_circle_at_var(--glow-x,50%)_var(--glow-y,0%),color-mix(in_oklab,var(--chart-1)_10%,transparent),transparent_70%)] [opacity:var(--glow,0)] transition-opacity duration-500"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(14rem_circle_at_var(--glow-x,50%)_var(--glow-y,0%),color-mix(in_oklab,var(--chart-1)_80%,transparent),transparent_70%)] p-px [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] [opacity:var(--glow,0)] transition-opacity duration-500"
      />
      <div className={cn("order-2", wide ? "mt-5" : "mt-6")}>
        <p className="text-4xl font-semibold tracking-[-0.04em] tabular-nums">
          <span data-count={copy.value} data-decimals={copy.decimals}>
            {copy.value.toFixed(copy.decimals ?? 0)}
          </span>
          {copy.suffix}
        </p>
        <h3 className="mt-1 font-medium">{copy.title}</h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-pretty text-muted-foreground">
          {copy.description}
        </p>
      </div>
      <div className="order-1">{children}</div>
    </li>
  )
}

export { ValueCards }
export type { ValueCardsProps }
