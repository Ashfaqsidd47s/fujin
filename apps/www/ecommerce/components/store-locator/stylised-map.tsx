"use client"

import * as React from "react"
import { motion } from "motion/react"

import { spring } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

/*
 * A drawn map that stands in for a real one. A storefront would use a map
 * provider here; the gallery has no tiles, libraries or third-party scripts,
 * so streets are lines, water and parks are shapes, and the pins are real
 * buttons laid over the drawing in the same coordinate space.
 */

export type Street = {
  /** SVG path data in the map's viewBox. */
  d: string
  label?: string
  /** Where the label sits, and its angle in degrees. */
  labelAt?: readonly [x: number, y: number, angle?: number]
}

export type MapGeometry = {
  width: number
  height: number
  water: string[]
  parks: { d: string; label?: string; labelAt?: readonly [number, number] }[]
  /** Background grid of side streets. */
  minor: string[]
  /** Named through-roads, drawn with a casing. */
  major: Street[]
  /** Place names drawn large and quiet, such as neighbourhoods. */
  areas?: { label: string; at: readonly [number, number] }[]
}

export type MapPin = {
  id: string
  x: number
  y: number
  /** Short text inside the pin: a number or an initial. */
  mark: string
  /** Accessible name, e.g. "2. Alberta, open now". */
  label: string
  /** Shown beside the pin when it is selected. */
  title: string
  dimmed?: boolean
}

function MapDrawing({ geometry }: { geometry: MapGeometry }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      className="absolute inset-0 size-full"
    >
      <rect
        width={geometry.width}
        height={geometry.height}
        className="fill-muted"
      />
      <g className="fill-none stroke-background/70" strokeWidth={3}>
        {geometry.minor.map((d, index) => (
          <path key={index} d={d} />
        ))}
      </g>
      {geometry.parks.map((park, index) => (
        <path key={index} d={park.d} className="fill-success/20" />
      ))}
      {geometry.water.map((d, index) => (
        <path key={index} d={d} className="fill-info/25" />
      ))}
      {/* A casing under each road, so roads read as roads on any land colour. */}
      <g
        className="fill-none stroke-border"
        strokeWidth={16}
        strokeLinecap="round"
      >
        {geometry.major.map((street, index) => (
          <path key={index} d={street.d} />
        ))}
      </g>
      <g
        className="fill-none stroke-background"
        strokeWidth={11}
        strokeLinecap="round"
      >
        {geometry.major.map((street, index) => (
          <path key={index} d={street.d} />
        ))}
      </g>
      <g
        // Labels are sized in map units, so on a phone-width map they are
        // drawn larger to stay legible once the drawing is scaled down.
        className="fill-muted-foreground stroke-muted text-[15px] max-sm:text-[26px]"
        fontWeight={500}
        strokeWidth={4}
        paintOrder="stroke"
        letterSpacing={0.4}
      >
        {geometry.major.map((street) =>
          street.label && street.labelAt ? (
            <text
              key={street.label}
              x={street.labelAt[0]}
              y={street.labelAt[1]}
              textAnchor="middle"
              transform={
                street.labelAt[2]
                  ? `rotate(${street.labelAt[2]} ${street.labelAt[0]} ${street.labelAt[1]})`
                  : undefined
              }
            >
              {street.label}
            </text>
          ) : null
        )}
        {geometry.parks.map((park) =>
          park.label && park.labelAt ? (
            <text
              key={park.label}
              x={park.labelAt[0]}
              y={park.labelAt[1]}
              textAnchor="middle"
              fontStyle="italic"
            >
              {park.label}
            </text>
          ) : null
        )}
      </g>
      <g
        className="fill-muted-foreground/60 text-[13px] max-sm:text-[22px]"
        fontWeight={600}
        letterSpacing={3}
      >
        {geometry.areas?.map((area) => (
          <text
            key={area.label}
            x={area.at[0]}
            y={area.at[1]}
            textAnchor="middle"
          >
            {area.label.toUpperCase()}
          </text>
        ))}
      </g>
    </svg>
  )
}

function PinMark({ pin, selected }: { pin: MapPin; selected: boolean }) {
  return (
    <motion.span
      animate={{ scale: selected ? 1.2 : 1 }}
      transition={spring.snappy}
      style={{ transformOrigin: "50% 100%" }}
      className="relative flex flex-col items-center"
    >
      <span
        className={cn(
          "flex size-7 items-center justify-center rounded-full border-2 border-background text-xs font-semibold shadow-md transition-colors duration-150 group-focus-visible/pin:ring-2 group-focus-visible/pin:ring-ring group-focus-visible/pin:ring-offset-2 group-focus-visible/pin:ring-offset-background",
          selected
            ? "bg-foreground text-background"
            : pin.dimmed
              ? "bg-muted-foreground text-background"
              : "bg-primary text-primary-foreground"
        )}
      >
        {pin.mark}
      </span>
      <span
        className={cn(
          "-mt-1 size-2 rotate-45 border-r-2 border-b-2 border-background",
          selected
            ? "bg-foreground"
            : pin.dimmed
              ? "bg-muted-foreground"
              : "bg-primary"
        )}
      />
    </motion.span>
  )
}

/**
 * The map with its pins. It keeps the geometry's aspect ratio, so a pin's
 * percentage position always lands on the drawn spot.
 */
export function StylisedMap({
  geometry,
  pins,
  selectedId,
  onSelect,
  label,
  className,
}: {
  geometry: MapGeometry
  pins: MapPin[]
  selectedId: string | null
  onSelect?: (id: string) => void
  label: string
  className?: string
}) {
  return (
    <div
      data-slot="store-map"
      role="group"
      aria-label={label}
      className={cn(
        "relative w-full overflow-hidden rounded-lg border",
        className
      )}
      style={{ aspectRatio: `${geometry.width} / ${geometry.height}` }}
    >
      <MapDrawing geometry={geometry} />
      {pins.map((pin) => {
        const selected = pin.id === selectedId
        return (
          <div
            key={pin.id}
            className={cn("absolute", selected ? "z-20" : "z-10")}
            style={{
              left: `${(pin.x / geometry.width) * 100}%`,
              top: `${(pin.y / geometry.height) * 100}%`,
            }}
          >
            {onSelect ? (
              <button
                type="button"
                data-slot="store-map-pin"
                data-selected={selected ? "" : undefined}
                aria-label={pin.label}
                aria-pressed={selected}
                onClick={() => onSelect(pin.id)}
                className="group/pin absolute bottom-0 left-1/2 flex size-10 -translate-x-1/2 cursor-pointer items-end justify-center rounded-full outline-none"
              >
                <PinMark pin={pin} selected={selected} />
              </button>
            ) : (
              // A map with one fixed pin has nothing to choose: it is a picture.
              <span
                role="img"
                data-slot="store-map-pin"
                aria-label={pin.label}
                className="absolute bottom-0 left-1/2 flex size-10 -translate-x-1/2 items-end justify-center"
              >
                <PinMark pin={pin} selected={selected} />
              </span>
            )}
            {selected ? (
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2 rounded-md bg-background px-2.5 py-1 text-xs font-medium whitespace-nowrap text-foreground shadow-md"
              >
                {pin.title}
              </span>
            ) : null}
          </div>
        )
      })}
      <span className="pointer-events-none absolute bottom-2 left-2 rounded-sm bg-background/90 px-2 py-0.5 text-[11px] text-muted-foreground">
        Illustrative map, not to scale
      </span>
    </div>
  )
}
