"use client"

import * as React from "react"
import { ArrowUpIcon } from "lucide-react"

import { LiquidActionButton } from "@/registry/fujin/animated/liquid-action-button/liquid-action-button"

/* From the back of the wave to its front. */
const GREEN = ["#009646", "#35ba00", "#8ceb5a", "#c4ff78"] as const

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

/** Pay, and the paid page is there behind a green wave. */
export default function LiquidSweepDemo() {
  const [paid, setPaid] = React.useState(false)
  const [order, setOrder] = React.useState(0)

  return (
    <div className="relative isolate flex h-[22rem] w-full max-w-xl flex-col items-center justify-center gap-6 overflow-hidden text-center">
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
      <p className="flex h-10 items-end text-4xl font-semibold tracking-tight tabular-nums">
        {paid ? "Paid" : "$48.00"}
      </p>
      <LiquidActionButton
        resetKey={order}
        size="lg"
        className="bg-neutral-900 text-white transition-colors duration-300 data-[state=done]:bg-[#30d158] data-[state=done]:text-neutral-950 dark:bg-white dark:text-neutral-900 dark:data-[state=done]:bg-[#30d158] dark:data-[state=done]:text-neutral-950"
        pendingLabel="Paying"
        successLabel="Paid"
        icon={<ArrowUpIcon />}
        onAction={() => new Promise((resolve) => setTimeout(resolve, 600))}
        sweep={{ colors: GREEN, change: () => setPaid(true) }}
      >
        Pay now
      </LiquidActionButton>
      <div className="h-10 text-sm text-muted-foreground">
        {paid ? (
          <button
            type="button"
            onClick={() => {
              setPaid(false)
              setOrder((n) => n + 1)
            }}
            className="min-h-6 cursor-pointer rounded-sm underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            Back to the order
          </button>
        ) : (
          <p>Two tickets, Friday at 20:00</p>
        )}
      </div>
    </div>
  )
}
