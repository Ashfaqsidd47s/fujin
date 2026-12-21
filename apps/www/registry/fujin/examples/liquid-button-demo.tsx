import { PlayIcon } from "lucide-react"

import { LiquidButton } from "@/registry/fujin/animated/liquid-button/liquid-button"

const COLS = 13
const ROWS = 7

/** 1 around the middle of the grid, falling to 0 at its edge. */
const fade = (col: number, row: number) => {
  const distance = Math.hypot(
    (col - (COLS - 1) / 2) / (COLS / 2),
    (row - (ROWS - 1) / 2) / (ROWS / 2)
  )
  return Math.min(1, Math.max(0, (1 - distance) / 0.45)).toFixed(3)
}

/** Clear glass over a fine grid: watch its lines bend at the rim. */
export default function LiquidButtonDemo() {
  return (
    <div className="relative isolate flex h-72 w-full max-w-xl items-center justify-center overflow-hidden">
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 -z-10 grid -translate-1/2 grid-cols-[repeat(13,40px)]"
      >
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <span
            key={i}
            className="relative size-10"
            style={{ opacity: fade(i % COLS, Math.floor(i / COLS)) }}
          >
            <span className="absolute inset-x-0 top-0 h-px bg-foreground/10" />
            <span className="absolute inset-y-0 left-0 w-px bg-foreground/10" />
          </span>
        ))}
      </div>
      <LiquidButton size="xl" tint={0} icon={<PlayIcon />} iconPosition="start">
        Play
      </LiquidButton>
    </div>
  )
}
