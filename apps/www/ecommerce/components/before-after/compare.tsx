"use client"

import type * as React from "react"
import { ChevronsLeftRightIcon } from "lucide-react"

import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/*
 * Shared by the before-after variants: one side of a comparison, and the
 * slider frame that lays two sides over each other.
 *
 * The demo catalogue has no honest before-and-after result, so every pair
 * here is two photographs of the same thing in two states (two lights, two
 * shades, two finishes) and is labelled as exactly that.
 */

export type ComparisonSide = {
  image: StoreImageData
  /** Short label shown on the photo: "Soft daylight", "Rose Clay". */
  label: string
  /**
   * Places the photograph inside the frame, in percentages of the frame,
   * so the same object sits in the same place on both sides. Without it
   * the photo simply covers the frame.
   */
  placement?: { width: string; left: string; top: string }
  /** `object-position` when covering the frame. */
  focus?: string
}

export function ComparisonImage({
  side,
  sizes,
  priority,
  className,
}: {
  side: ComparisonSide
  sizes: string
  priority?: boolean
  className?: string
}) {
  const { placement } = side
  return (
    <StoreImage
      image={side.image}
      sizes={sizes}
      maxWidth={2400}
      priority={priority}
      className={cn(placement && "absolute max-w-none", className)}
      style={
        placement
          ? {
              width: placement.width,
              height: "auto",
              left: placement.left,
              top: placement.top,
            }
          : { objectPosition: side.focus }
      }
    />
  )
}

export function SideLabel({
  children,
  align,
  className,
}: {
  children: React.ReactNode
  align: "start" | "end"
  className?: string
}) {
  return (
    <span
      data-slot="before-after-label"
      className={cn(
        "absolute top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white",
        align === "start" ? "left-3" : "right-3",
        className
      )}
    >
      {children}
    </span>
  )
}

/*
 * Two photographs stacked, the first clipped to the left of the divider.
 * The divider is a native range input stretched over the frame, so it
 * works by dragging or tapping anywhere on the photo, with the arrow keys,
 * Page Up and Down and Home and End, and is announced as a slider. Nothing
 * eases: the divider follows the input exactly.
 */
export function ComparisonSlider({
  before,
  after,
  value,
  onValueChange,
  label,
  sizes,
  priority,
  inputRef,
  className,
}: {
  before: ComparisonSide
  after: ComparisonSide
  /** Divider position from the left, 0 to 100. */
  value: number
  onValueChange: (value: number) => void
  /** Accessible name of the slider. */
  label: string
  sizes: string
  priority?: boolean
  inputRef?: React.Ref<HTMLInputElement>
  className?: string
}) {
  return (
    <div
      data-slot="before-after"
      className={cn(
        "relative isolate aspect-[4/5] overflow-hidden rounded-lg bg-muted select-none",
        className
      )}
      style={{ "--position": `${value}%` } as React.CSSProperties}
    >
      <div data-slot="before-after-after" className="absolute inset-0">
        <ComparisonImage side={after} sizes={sizes} priority={priority} />
        <SideLabel align="end">{after.label}</SideLabel>
      </div>
      <div
        data-slot="before-after-before"
        className="absolute inset-0 [clip-path:inset(0_calc(100%_-_var(--position))_0_0)]"
      >
        <ComparisonImage side={before} sizes={sizes} priority={priority} />
        <SideLabel align="start">{before.label}</SideLabel>
      </div>

      <input
        ref={inputRef}
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        aria-label={label}
        aria-valuetext={`${value}% ${before.label}, ${100 - value}% ${after.label}`}
        onChange={(event) => onValueChange(Number(event.target.value))}
        className="peer absolute inset-0 z-10 m-0 size-full cursor-ew-resize [touch-action:pan-y] appearance-none bg-transparent opacity-0"
      />

      <div
        aria-hidden
        data-slot="before-after-divider"
        className="pointer-events-none absolute inset-y-0 left-(--position) w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.15)]"
      />
      {/* The grip stops short of the edges, so at either end it (and its
          focus ring) stays whole inside the frame. */}
      <span
        aria-hidden
        data-slot="before-after-handle"
        className="pointer-events-none absolute top-1/2 left-[clamp(1.75rem,var(--position),calc(100%_-_1.75rem))] flex size-10 -translate-1/2 items-center justify-center rounded-full bg-white text-neutral-900 shadow-md peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-black/40"
      >
        <ChevronsLeftRightIcon className="size-5" />
      </span>
    </div>
  )
}
