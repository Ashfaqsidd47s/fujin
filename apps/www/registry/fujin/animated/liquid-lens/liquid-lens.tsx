import { BentGlass } from "@/registry/fujin/animated/liquid-button/bent-glass"
import { cn } from "@/registry/fujin/lib/utils"

const LAYER = "pointer-events-none absolute inset-0 rounded-[inherit]"

type LiquidLensProps = {
  /** Where it is along its track before any motion, 0 to 1. */
  place: number
  /** Its size at rest against its open size: width and height, 0 to 1. */
  rest: readonly [number, number]
  /** How hard it bends the track; 0 turns it off. */
  bend?: number
  /** Give it its open width and height here. */
  className?: string
}

/**
 * A white pill that opens into a clear lens. It reads `--at`, `--press` and
 * `--stretch` from `useLens`, and `--rest`: the width it keeps to itself at
 * both ends of the track.
 */
function LiquidLens({ place, rest: [wide, tall], bend = 1, className }: LiquidLensProps) {
  const open = "var(--press, 0)"
  return (
    <span
      aria-hidden
      data-slot="liquid-lens"
      style={{
        left: `calc(var(--rest) / 2 + var(--at, ${place}) * (100% - var(--rest)))`,
        scale: `calc(${wide} + ${1 - wide} * ${open} + var(--stretch, 0)) calc(${tall} + ${1 - tall} * ${open} - var(--stretch, 0) * 0.5)`,
      }}
      className={cn(
        "pointer-events-none absolute top-1/2 -translate-1/2 rounded-full",
        className
      )}
    >
      <BentGlass bend={bend * 0.62} rim={0.42} frost="blur(1px) saturate(1.2)" />
      <span
        style={{ opacity: open }}
        className={cn(
          LAYER,
          "bg-[linear-gradient(180deg,rgb(255_255_255/0.28),rgb(255_255_255/0.04)_40%,rgb(255_255_255/0.16))]",
          "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.55),inset_0_1.5px_3px_rgb(255_255_255/0.75),inset_0_-3px_7px_-2px_rgb(255_255_255/0.7),inset_0_0_10px_rgb(0_0_0/0.07),0_0_0_0.5px_rgb(0_0_0/0.08),0_8px_18px_-6px_rgb(0_0_0/0.3)]",
          "dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.3),inset_0_1.5px_3px_rgb(255_255_255/0.4),inset_0_-3px_7px_-2px_rgb(255_255_255/0.35),0_8px_18px_-6px_rgb(0_0_0/0.6)]"
        )}
      />
      <span
        style={{ opacity: `calc(1 - ${open} * 1.25)` }}
        className={cn(
          LAYER,
          // A hair larger than the glass, so no bent colour shows around it.
          "-inset-px bg-linear-to-b from-white to-[#eef0f3] shadow-[0_0_0_0.5px_rgb(0_0_0/0.06),0_3px_8px_-1px_rgb(0_0_0/0.25)]"
        )}
      />
    </span>
  )
}

export { LiquidLens }
export type { LiquidLensProps }
