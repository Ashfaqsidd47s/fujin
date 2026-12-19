"use client"

import * as React from "react"
import { ArrowRightIcon, MousePointerClickIcon } from "lucide-react"

import { JellyButton } from "@/registry/fujin/animated/jelly-button/jelly-button"
import { MagneticButton } from "@/registry/fujin/animated/magnetic-button/magnetic-button"
import { ShinyText } from "@/registry/fujin/animated/shiny-text/shiny-text"
import { SplitText } from "@/registry/fujin/animated/split-text/split-text"
import { JELLY_COLORS, useJellyField } from "@/registry/fujin/lib/jelly-hero/use-jelly-field"
import { useJellyWash, useJiggle, useSwapIn } from "@/registry/fujin/lib/jelly-hero/use-jelly-wash"
import { useMotionScene } from "@/registry/fujin/lib/motion-scene/use-motion-scene"
import { cn } from "@/registry/fujin/lib/utils"

/* Candy colours, mixed from the theme. */
const PALETTE = {
  "--jelly-berry": JELLY_COLORS[0],
  "--jelly-lime": JELLY_COLORS[1],
  "--jelly-blue": JELLY_COLORS[2],
  "--jelly-orange": JELLY_COLORS[3],
  "--jelly-grape": JELLY_COLORS[4],
} as React.CSSProperties

/* Without WebGL: flat glossy drops where the jellies would be. */
const STAND_INS = [
  { className: "top-[16%] left-[8%] size-[11cqw] rounded-[28%]", color: "var(--jelly-berry)" },
  { className: "top-[11%] right-[10%] size-[8cqw] rounded-full", color: "var(--jelly-blue)" },
  { className: "bottom-[14%] right-[7%] size-[13cqw] rounded-[40%_40%_30%_30%]", color: "var(--jelly-lime)" },
  { className: "bottom-[16%] left-[9%] h-[7cqw] w-[11cqw] rounded-full", color: "var(--jelly-orange)" },
]

const FLAVORS = ["Strawberry", "Lime", "Blueberry", "Orange", "Grape"]

/* A whisper of paper grain, so the colour feels printed rather than flat. */
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.9%27 numOctaves=%272%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")`

type JellyHeroProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** The pill above the headline. */
  eyebrow?: React.ReactNode
  /** Replaces the default two-line headline. */
  title?: React.ReactNode
  /** A line under the headline. None by default. */
  description?: string
  /** Buttons under the copy. Defaults to two. */
  actions?: React.ReactNode
  /** A small line under the buttons. None by default. */
  hint?: React.ReactNode
  /** Five CSS colours: cube, pudding, ring, bean, ball. */
  colors?: string[]
  /** Flavour names, one per jelly; the poked one shows huge behind the copy. */
  flavors?: string[]
  /** The big word before any jelly is poked. */
  word?: string
  /** Poking a jelly washes the background in its colour, from the click, and the glows and the jelly button take it on. */
  wash?: boolean
  /** Called when a jelly is poked, with its index (0-4). */
  onPoke?: (index: number) => void
  /** Off: no 3D jellies (flat drops instead), entrance or text effects. */
  animated?: boolean
}

function JellyHero({
  eyebrow = "Squish · poke a jelly",
  title,
  description,
  actions,
  hint,
  colors = JELLY_COLORS,
  flavors = FLAVORS,
  word = "Jelly",
  wash = true,
  onPoke,
  animated = true,
  className,
  style,
  ...props
}: JellyHeroProps) {
  const { ref } = useMotionScene<HTMLElement>({ enabled: animated, parallax: 0 })
  const [flavor, setFlavor] = React.useState<number | null>(null)
  const { ref: washRef, wash: washWith } = useJellyWash<HTMLDivElement>()
  const wordRef = useSwapIn<HTMLSpanElement>(flavor)
  const headRef = useJiggle<HTMLSpanElement>(flavor)
  const { canvasRef, supported } = useJellyField({
    colors,
    enabled: animated,
    onPoke(index, x, y) {
      if (wash) {
        washWith(`color-mix(in oklch, ${colors[index]} 34%, var(--background))`, x, y)
        setFlavor(index)
      }
      onPoke?.(index)
    },
  })
  const tone = (flavor === null ? colors[0] : colors[flavor]) ?? "var(--jelly-berry)"
  const big = (flavor === null ? word : flavors[flavor]) ?? word

  return (
    <section
      ref={ref}
      data-slot="jelly-hero"
      style={{ ...PALETTE, "--jelly-tone": tone, ...style } as React.CSSProperties}
      className={cn(
        "relative isolate overflow-hidden rounded-[2rem] bg-[color-mix(in_oklch,var(--warning)_9%,var(--background))] px-6 py-24 text-center [container-type:inline-size] md:py-32",
        className
      )}
      {...props}
    >
      {/* The colour of the last jelly poked, spreading from the poke. */}
      <div
        ref={washRef}
        aria-hidden
        data-slot="jelly-hero-wash"
        className="absolute inset-0 -z-30"
      />
      {/* Soft light in the flavour colour, and grain over it. */}
      <div
        aria-hidden
        className="absolute top-[-30%] left-[-10%] -z-20 size-[60cqw] rounded-full bg-(--jelly-tone) opacity-[0.16] blur-[110px] transition-[background-color] duration-1000"
      />
      <div
        aria-hidden
        className="absolute right-[-15%] bottom-[-35%] -z-20 size-[65cqw] rounded-full bg-[color-mix(in_oklch,var(--jelly-tone)_60%,var(--jelly-blue))] opacity-[0.14] blur-[120px] transition-[background-color] duration-1000"
      />
      <div
        aria-hidden
        style={{ backgroundImage: GRAIN }}
        className="pointer-events-none absolute inset-0 -z-20 opacity-[0.07] mix-blend-multiply dark:opacity-[0.05] dark:mix-blend-screen"
      />

      {/* The flavour, huge and tone on tone, bleeding off the bottom. */}
      <p
        aria-hidden
        data-slot="jelly-hero-flavor"
        style={{ fontSize: `min(25cqw, ${150 / Math.max(big.length, 1)}cqw)` }}
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-20 translate-y-[18%] leading-none font-black tracking-[-0.06em] whitespace-nowrap text-[color-mix(in_oklch,var(--jelly-tone)_30%,transparent)] transition-colors duration-700 select-none"
      >
        <span ref={wordRef} className="inline-block">
          {big}
        </span>
      </p>

      {animated && supported
        ? null
        : STAND_INS.map((drop) => (
            <span
              key={drop.className}
              aria-hidden
              style={{ "--drop": drop.color } as React.CSSProperties}
              className={cn(
                "absolute -z-10 hidden bg-[radial-gradient(circle_at_35%_28%,color-mix(in_oklab,var(--drop)_45%,white),var(--drop)_55%,color-mix(in_oklab,var(--drop)_70%,black))] opacity-85 shadow-[inset_0_-8px_16px_-6px_color-mix(in_oklab,var(--drop)_40%,white)] md:block",
                drop.className
              )}
            />
          ))}
      <canvas
        ref={canvasRef}
        aria-hidden
        data-slot="jelly-hero-jellies"
        className="absolute inset-0 -z-10 size-full"
      />

      <div data-slot="jelly-hero-copy" className="relative mx-auto max-w-3xl">
        <p
          data-enter="0"
          className="mx-auto mb-7 inline-flex items-center gap-2 rounded-full bg-background/70 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-[0_8px_20px_-12px_color-mix(in_oklab,var(--jelly-grape)_60%,transparent)] ring-1 ring-foreground/8 backdrop-blur-md"
        >
          <span
            aria-hidden
            className="size-2 rounded-full bg-[radial-gradient(circle_at_35%_30%,white,var(--jelly-tone)_60%)]"
          />
          <ShinyText animated={animated}>{eyebrow}</ShinyText>
        </p>
        <h1
          data-enter={title ? "1" : undefined}
          className={cn(
            "font-semibold tracking-[-0.05em]",
            title
              ? "text-5xl leading-[1.02] text-balance md:text-7xl"
              : "text-[length:clamp(1.9rem,8cqw,5.75rem)] leading-[0.98]"
          )}
        >
          {title ?? (
            // Two fixed lines. The second takes the flavour and wobbles on a poke.
            <>
              <SplitText
                text="We fixed nothing."
                by="letters"
                trigger="mount"
                delay={180}
                stagger={22}
                enabled={animated}
                className="block whitespace-nowrap"
              />
              <span ref={headRef} className="inline-block origin-bottom whitespace-nowrap">
                <SplitText
                  text="It just wobbles now."
                  by="letters"
                  trigger="mount"
                  delay={620}
                  stagger={22}
                  enabled={animated}
                  className="text-[color-mix(in_oklch,var(--jelly-tone)_78%,var(--foreground))] transition-colors duration-700"
                />
              </span>
            </>
          )}
        </h1>
        {description ? (
          <SplitText
            as="p"
            text={description}
            trigger="mount"
            delay={650}
            stagger={18}
            blur={4}
            enabled={animated}
            className="mx-auto mt-6 max-w-md text-base leading-relaxed text-pretty text-muted-foreground md:text-lg"
          />
        ) : null}
        <div data-enter="3" className="mt-10 flex flex-wrap justify-center gap-3">
          {actions ?? (
            <>
              <JellyButton
                size="lg"
                enabled={animated}
                jellyColor={
                  flavor === null ? undefined : `color-mix(in oklch, ${tone} 64%, black)`
                }
                className="h-12 px-7 text-base"
              >
                Poke it anyway
                <ArrowRightIcon aria-hidden />
              </JellyButton>
              <MagneticButton
                size="lg"
                variant="outline"
                enabled={animated}
                className="h-12 rounded-full bg-background/60 px-6 backdrop-blur-md"
              >
                Read the excuses
              </MagneticButton>
            </>
          )}
        </div>
        {hint ? (
          <p
            data-enter="4"
            className="mt-8 inline-flex items-center gap-1.5 text-xs text-muted-foreground/80"
          >
            <MousePointerClickIcon aria-hidden className="size-3.5" />
            {hint}
          </p>
        ) : null}
      </div>
    </section>
  )
}

export { JellyHero }
export type { JellyHeroProps }
