"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { DecryptedText } from "@/registry/fujin/animated/decrypted-text/decrypted-text"
import { MagneticButton } from "@/registry/fujin/animated/magnetic-button/magnetic-button"
import { OrbitButton } from "@/registry/fujin/animated/orbit-button/orbit-button"
import { RotatingText } from "@/registry/fujin/animated/rotating-text/rotating-text"
import { ShinyText } from "@/registry/fujin/animated/shiny-text/shiny-text"
import { SplitText } from "@/registry/fujin/animated/split-text/split-text"
import { TypewriterText } from "@/registry/fujin/animated/typewriter-text/typewriter-text"
import { useMotionScene } from "@/registry/fujin/lib/motion-scene/use-motion-scene"
import { useTerrainField } from "@/registry/fujin/lib/terrain-hero/use-terrain-field"
import { cn } from "@/registry/fujin/lib/utils"

export type TerrainHeroReading = {
  label: string
  value: number
  decimals?: number
  unit?: string
  /** A short note beside the value, e.g. "+1.2 this month". */
  trend?: string
}

export type TerrainHeroMarker = {
  /** A short code, e.g. "A-12". */
  code: string
  label: string
}

type TerrainHeroProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** A shining pill above the headline. None by default. */
  eyebrow?: React.ReactNode
  /** Replaces the default animated headline. */
  title?: React.ReactNode
  /** The word that changes in the default headline. */
  words?: string[]
  /** A line under the headline. None by default. */
  description?: string
  /** Buttons under the copy. Defaults to two. */
  actions?: React.ReactNode
  /** One-liners typed out in turn under the buttons. `[]` hides the line. */
  quips?: string[]
  /** The still words before the quips. */
  quipLead?: string
  /** Up to three readings in the bar at the bottom. `[]` hides it. */
  readings?: TerrainHeroReading[]
  /** Up to two site markers pinned on the map, from md up. None by default. */
  markers?: TerrainHeroMarker[]
  /** Contour lines across the height range. 8-40. */
  density?: number
  /** How fast the land drifts. 0 holds it still. */
  speed?: number
  /** Off: no map motion, parallax or count-ups. */
  animated?: boolean
}

const READINGS: TerrainHeroReading[] = [
  { label: "Canopy cover", value: 68.4, decimals: 1, unit: "%" },
  { label: "Species heard", value: 1284 },
  { label: "Soil carbon", value: 2.1, decimals: 1, unit: "t/ha" },
]

const WORDS = ["demo", "standup", "roadmap", "keynote"]

const QUIPS = [
  "it's mostly trees.",
  "the moss has more uptime.",
  "we can't make it rain.",
  "the owls skipped the NDA.",
  "it's to scale. Emotionally.",
]

const PLACES = [
  { className: "top-[7%] left-[5%]", depth: 0.35 },
  { className: "top-[60%] right-[5%]", depth: -0.25 },
]

function TerrainHero({
  eyebrow,
  title,
  words = WORDS,
  description,
  actions,
  quips = QUIPS,
  quipLead = "Fun fact:",
  readings = READINGS,
  markers = [],
  density = 22,
  speed = 1,
  animated = true,
  className,
  style,
  ...props
}: TerrainHeroProps) {
  const { ref } = useMotionScene<HTMLElement>({ enabled: animated, parallax: 16 })
  const { canvasRef } = useTerrainField({ enabled: animated, density, speed })

  return (
    <section
      ref={ref}
      data-slot="terrain-hero"
      style={
        {
          "--terrain-accent": "color-mix(in oklab, var(--success) 85%, var(--foreground))",
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "relative isolate overflow-hidden rounded-[2rem] [container-type:inline-size] bg-[color-mix(in_oklab,var(--success)_6%,var(--background))] px-6 pt-20 pb-6 text-foreground md:px-10 md:pt-28",
        className
      )}
      {...props}
    >
      {/* Light from above, under the map. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-[radial-gradient(70%_55%_at_50%_0%,color-mix(in_oklab,var(--success)_16%,transparent),transparent)]"
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        data-slot="terrain-hero-map"
        className="absolute inset-0 -z-10 size-full"
      />

      {/* Follows the cursor with map coordinates. */}
      <div
        aria-hidden
        data-terrain-probe
        className="pointer-events-none absolute top-0 left-0 z-20 opacity-0"
      >
        <span className="absolute -top-3 -left-3 size-6 rounded-full border border-(--terrain-accent)/70" />
        <span className="absolute -top-[2px] -left-[2px] size-1 rounded-full bg-(--terrain-accent)" />
        <span className="absolute top-3 left-4 flex flex-col rounded-md bg-background/70 px-1.5 py-1 font-mono text-[0.625rem] leading-tight whitespace-nowrap text-muted-foreground tabular-nums ring-1 ring-foreground/10 backdrop-blur-md">
          <span data-lat>46.4100° N</span>
          <span data-lng>8.2450° E</span>
        </span>
      </div>

      {markers.slice(0, PLACES.length).map((marker, i) => {
        const place = PLACES[i]
        return place ? (
          <div
            key={marker.code}
            aria-hidden
            data-depth={place.depth}
            className={cn("pointer-events-none absolute hidden md:block", place.className)}
          >
            <div data-enter={5 + i} className="flex items-center gap-2.5">
              <span className="relative grid size-3 place-items-center">
                <span data-pulse className="absolute inset-0 rounded-full bg-(--terrain-accent)/50" />
                <span className="size-1.5 rounded-full bg-(--terrain-accent)" />
              </span>
              <span className="font-mono text-[0.6875rem] text-muted-foreground">
                <DecryptedText
                  text={marker.code}
                  trigger="mount"
                  delay={900 + i * 400}
                  enabled={animated}
                  className="text-foreground"
                />
                {" · "}
                <DecryptedText
                  text={marker.label}
                  trigger="hover"
                  delay={1100 + i * 400}
                  speed={22}
                  enabled={animated}
                />
              </span>
            </div>
          </div>
        ) : null
      })}

      <div data-slot="terrain-hero-copy" className="relative mx-auto max-w-4xl text-center">
        {eyebrow ? (
          <p
            data-enter="0"
            className="mb-6 inline-flex items-center gap-2 rounded-full bg-background/70 px-3 py-1.5 text-xs font-medium shadow-sm ring-1 ring-foreground/8 backdrop-blur-md"
          >
            <span aria-hidden className="relative flex size-2">
              <span data-pulse className="absolute inset-0 rounded-full bg-success" />
              <span className="relative size-2 rounded-full bg-success" />
            </span>
            <ShinyText animated={animated}>{eyebrow}</ShinyText>
          </p>
        ) : null}
        <h1
          data-enter={title ? "1" : undefined}
          className={cn(
            "font-semibold tracking-[-0.04em]",
            title
              ? "text-5xl leading-[1.02] text-balance md:text-7xl"
              : "text-[clamp(2.25rem,7.2cqw,4.75rem)] leading-[1.04]"
          )}
        >
          {title ?? (
            // Two fixed lines: only the second one glides as the word changes.
            <>
              <SplitText
                text="Zero bugs in every"
                trigger="mount"
                delay={200}
                enabled={animated}
                className="block whitespace-nowrap"
              />
              <span className="block whitespace-nowrap">
                <RotatingText
                  delay={420}
                  words={words}
                  animated={animated}
                  className="text-(--terrain-accent)"
                />{" "}
                <SplitText text="so far." trigger="mount" delay={520} enabled={animated} />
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
              <OrbitButton
                size="lg"
                orbitColor="var(--success)"
                enabled={animated}
                className="h-12 px-6"
              >
                Start measuring
                <ArrowRightIcon
                  aria-hidden
                  className="transition-transform duration-300 group-hover/orbit:translate-x-0.5"
                />
              </OrbitButton>
              <MagneticButton
                size="lg"
                variant="outline"
                enabled={animated}
                className="h-12 rounded-full bg-background/60 px-6 backdrop-blur-md"
              >
                View the data
              </MagneticButton>
            </>
          )}
        </div>
        {quips.length ? (
          <p
            data-enter="4"
            data-slot="terrain-hero-quip"
            className="mt-6 text-sm text-muted-foreground"
          >
            {quipLead}{" "}
            <TypewriterText
              lines={quips}
              delay={1400}
              enabled={animated}
              className="font-mono text-[0.8125rem] text-foreground/80"
              cursorClassName="bg-(--terrain-accent)"
            />
          </p>
        ) : null}
      </div>

      {readings.length ? (
        <ul
          data-enter="4"
          aria-label="Live readings"
          className="relative mx-auto mt-16 grid max-w-2xl divide-y divide-foreground/8 rounded-2xl bg-background/65 shadow-[0_1px_0_0_color-mix(in_oklab,var(--foreground)_6%,transparent)_inset,0_20px_40px_-24px_color-mix(in_oklab,var(--foreground)_25%,transparent)] ring-1 ring-foreground/8 backdrop-blur-xl sm:grid-cols-3 sm:divide-x sm:divide-y-0 md:mt-24"
        >
          {readings.slice(0, 3).map((reading) => (
            <li key={reading.label} className="px-5 py-4">
              <p className="text-xs text-muted-foreground">{reading.label}</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tracking-tight tabular-nums">
                  <span data-count={reading.value} data-decimals={reading.decimals}>
                    {reading.value.toLocaleString(undefined, {
                      minimumFractionDigits: reading.decimals ?? 0,
                      maximumFractionDigits: reading.decimals ?? 0,
                    })}
                  </span>
                  {reading.unit ? (
                    <span className="ml-0.5 text-sm font-medium text-muted-foreground">
                      {reading.unit}
                    </span>
                  ) : null}
                </span>
                {reading.trend ? (
                  <span className="text-xs text-(--terrain-accent)">{reading.trend}</span>
                ) : null}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

export { TerrainHero }
export type { TerrainHeroProps }
