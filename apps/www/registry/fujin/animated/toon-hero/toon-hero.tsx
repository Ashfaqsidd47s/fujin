"use client"

import * as React from "react"
import { ArrowUpRightIcon, PlayIcon } from "lucide-react"

import { DecryptedText } from "@/registry/fujin/animated/decrypted-text/decrypted-text"
import { MagneticButton } from "@/registry/fujin/animated/magnetic-button/magnetic-button"
import { OrbitButton } from "@/registry/fujin/animated/orbit-button/orbit-button"
import { RotatingText } from "@/registry/fujin/animated/rotating-text/rotating-text"
import { ShinyText } from "@/registry/fujin/animated/shiny-text/shiny-text"
import { SplitText } from "@/registry/fujin/animated/split-text/split-text"
import { useMotionScene } from "@/registry/fujin/lib/motion-scene/use-motion-scene"
import { useToonHead } from "@/registry/fujin/lib/toon-hero/use-toon-head"
import { cn } from "@/registry/fujin/lib/utils"

/* Vinyl-toy pink-purple, black and silver, mixed from the theme. */
const PALETTE = {
  "--toy": "color-mix(in oklab, var(--chart-4) 58%, var(--destructive))",
  "--toy-light": "color-mix(in oklab, var(--toy) 50%, white)",
  "--toy-deep": "color-mix(in oklab, var(--toy) 50%, black)",
  "--silver": "color-mix(in oklab, var(--muted-foreground) 45%, white)",
  "--ink": "color-mix(in oklab, var(--chart-4) 10%, black)",
} as React.CSSProperties

export type ToonHeroStat = {
  value: number
  suffix?: string
  label: string
}

type ToonHeroProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** The big outlined word behind the head. */
  name?: string
  /** Decrypts into place on load. */
  eyebrow?: string
  /** Replaces the default animated headline. */
  title?: React.ReactNode
  /** The word that changes at the end of the default headline. */
  words?: string[]
  description?: string
  /** Buttons under the copy. Defaults to two. */
  actions?: React.ReactNode
  /** Tool chips floating round the head. Up to four. */
  tools?: string[]
  stats?: ToonHeroStat[]
  /** Text running round the spinning badge. */
  badge?: string
  /** Off: the scene holds still. */
  animated?: boolean
}

const STATS: ToonHeroStat[] = [
  { value: 40, suffix: "+", label: "characters shipped" },
  { value: 12, label: "studios" },
  { value: 3, label: "toy lines" },
]

const WORDS = ["squeeze.", "collect.", "hug.", "animate."]

const TOOLS = ["Blender", "ZBrush", "Unreal Engine", "Substance"]

/* Where the tool chips float, and how near. */
const CHIPS = [
  { className: "top-[16%] left-[2%]", depth: 0.9, tone: "bg-(--toy)" },
  { className: "top-[8%] right-[4%]", depth: -0.5, tone: "bg-(--silver)" },
  { className: "bottom-[30%] right-[0%]", depth: 1.2, tone: "bg-chart-1" },
  { className: "bottom-[18%] left-[6%]", depth: -0.3, tone: "bg-success" },
]

function ToonHero({
  name = "MILO",
  eyebrow = "Milo Reyes · 3D character artist",
  title,
  words = WORDS,
  description = "Stylised 3D characters for games, ads and toys. Sculpted, rigged and lit, with a bit of mischief in every face.",
  actions,
  tools = TOOLS,
  stats = STATS,
  badge = "Open for freelance · 2027 · ",
  animated = true,
  className,
  style,
  ...props
}: ToonHeroProps) {
  const id = `toon${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const { ref } = useMotionScene<HTMLElement>({ enabled: animated, parallax: 30 })
  const { canvasRef, supported } = useToonHead({ enabled: animated })

  return (
    <section
      ref={ref}
      data-slot="toon-hero"
      style={{ ...PALETTE, ...style }}
      className={cn(
        // Always night: the theme's dark tokens, scoped to the section.
        "dark relative isolate overflow-hidden rounded-[2rem] bg-(--ink) px-6 py-8 text-foreground [container-type:inline-size] md:px-10",
        className
      )}
      {...props}
    >
      {/* Glow and grain behind everything. */}
      <div
        aria-hidden
        className="absolute top-[18%] left-[58%] -z-10 size-[70cqw] -translate-x-1/2 rounded-full bg-(--toy) opacity-35 blur-[90px]"
      />
      <div
        aria-hidden
        className="absolute -bottom-1/3 -left-1/4 -z-10 size-[50cqw] rounded-full bg-chart-1 opacity-20 blur-[100px]"
      />

      {/* The name, huge and outlined, moving against the cursor. */}
      <p
        aria-hidden
        data-depth="-0.35"
        className="pointer-events-none absolute top-[8%] -right-[2%] -z-10 text-right text-[24cqw] leading-none font-black tracking-[-0.06em] text-transparent select-none [-webkit-text-stroke:1.5px_color-mix(in_oklab,var(--silver)_24%,transparent)]"
      >
        {name}
      </p>

      <header data-enter="0" className="flex items-center justify-between gap-4 text-sm">
        <span className="font-semibold tracking-tight">{name.charAt(0) + name.slice(1).toLowerCase()}.</span>
        <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-white/10">
          <span aria-hidden className="relative flex size-2">
            <span data-pulse className="absolute inset-0 rounded-full bg-success" />
            <span className="relative size-2 rounded-full bg-success" />
          </span>
          <ShinyText animated={animated} className="[--shiny-glint:white]">
            Available for work
          </ShinyText>
        </span>
      </header>

      <div className="mt-6 grid items-end gap-6 md:grid-cols-[1fr_1.15fr]">
        <div data-slot="toon-hero-copy" className="relative z-10 order-2 pb-2 md:order-1">
          <p className="mb-4 font-mono text-xs tracking-tight text-(--silver)">
            <DecryptedText text={eyebrow} trigger="mount" delay={150} speed={26} enabled={animated} />
          </p>
          <h1
            data-enter={title ? "2" : undefined}
            className="text-5xl leading-[0.98] font-semibold tracking-[-0.04em] text-balance md:text-6xl"
          >
            {title ?? (
              <>
                <SplitText
                  text="Characters you want to"
                  by="letters"
                  trigger="mount"
                  delay={200}
                  stagger={22}
                  enabled={animated}
                />{" "}
                <RotatingText
                  delay={700}
                  words={words}
                  animated={animated}
                  className="text-(--toy-light)"
                />
              </>
            )}
          </h1>
          <SplitText
            as="p"
            text={description}
            trigger="mount"
            delay={700}
            stagger={16}
            blur={4}
            enabled={animated}
            className="mt-5 max-w-sm text-base leading-relaxed text-pretty text-muted-foreground"
          />
          <div data-enter="4" className="mt-7 flex flex-wrap gap-3">
            {actions ?? (
              <>
                <OrbitButton
                  size="lg"
                  orbitColor="var(--toy-light)"
                  glow
                  enabled={animated}
                  className="h-12 bg-(--toy) px-6 text-white hover:bg-(--toy-deep)"
                >
                  <PlayIcon aria-hidden className="fill-current" />
                  See the reel
                </OrbitButton>
                <MagneticButton
                  size="lg"
                  variant="outline"
                  enabled={animated}
                  className="h-12 rounded-full border-white/15 bg-white/5 px-6 hover:bg-white/10"
                >
                  Get in touch
                  <ArrowUpRightIcon aria-hidden />
                </MagneticButton>
              </>
            )}
          </div>
          {stats.length ? (
            <dl data-enter="5" className="mt-9 flex gap-8 border-t border-white/10 pt-5">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse gap-0.5">
                  <dt className="text-xs text-muted-foreground">{stat.label}</dt>
                  <dd className="text-2xl font-semibold tracking-tight tabular-nums">
                    <span data-count={stat.value}>{stat.value}</span>
                    {stat.suffix}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <div
          data-slot="toon-hero-stage"
          data-enter="2"
          className="relative order-1 mx-auto aspect-[10/11] w-full max-w-[28rem] md:order-2"
        >
          {/* The head, in 3D on the GPU. A soft orb stands in without WebGL. */}
          {animated && supported ? null : (
            <div
              aria-hidden
              className="absolute inset-[18%_20%_24%] rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--toy-light),var(--toy)_55%,var(--toy-deep))]"
            />
          )}
          <canvas
            ref={canvasRef}
            aria-hidden
            data-slot="toon-hero-head"
            className="absolute inset-0 size-full cursor-pointer [mask-image:linear-gradient(to_bottom,black_78%,transparent)]"
          />

          {tools.slice(0, CHIPS.length).map((tool, i) => {
            const chip = CHIPS[i]
            return chip ? (
              <div
                key={tool}
                data-depth={chip.depth}
                className={cn("pointer-events-none absolute", chip.className)}
              >
                <span
                  data-enter={4 + i}
                  className="inline-flex"
                >
                  <span
                    data-float="7"
                    className="inline-flex items-center gap-2 rounded-full bg-white/8 px-3 py-1.5 text-xs font-medium text-foreground/90 shadow-lg ring-1 shadow-black/30 ring-white/12 backdrop-blur-md"
                  >
                    <span aria-hidden className={cn("size-2 rounded-full", chip.tone)} />
                    {tool}
                  </span>
                </span>
              </div>
            ) : null
          })}

          {/* A badge that turns slowly, text round a circle. */}
          <div
            aria-hidden
            data-depth="1.4"
            className="absolute right-[-2%] bottom-[2%] size-[26%]"
          >
            <svg
              viewBox="0 0 100 100"
              className="size-full motion-safe:animate-[spin_16s_linear_infinite]"
            >
              <defs>
                <path id={`${id}-ring`} d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
              </defs>
              <circle cx="50" cy="50" r="49" fill="var(--silver)" />
              <text fontSize="9.6" fontWeight="600" letterSpacing="1.4" fill="var(--ink)">
                <textPath href={`#${id}-ring`}>{badge.toUpperCase()}</textPath>
              </text>
              <path
                d="M50 36 l3.6 9.6 10.4 .4 -8.2 6.4 2.9 10 -8.7 -5.8 -8.7 5.8 2.9 -10 -8.2 -6.4 10.4 -.4z"
                fill="var(--toy)"
                className="origin-center"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  )
}

export { ToonHero }
export type { ToonHeroProps }
