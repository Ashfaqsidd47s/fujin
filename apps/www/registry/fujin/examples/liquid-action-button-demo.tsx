"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"

import { LiquidActionButton } from "@/registry/fujin/animated/liquid-action-button/liquid-action-button"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const BLUE = ["#0b3fb8", "#0a6cff", "#5aa9ff", "#d6e9ff"] as const

/** Press it: the droplet melts in, and a blue wave opens when it is done. */
export default function LiquidActionButtonDemo() {
  const [run, setRun] = React.useState(0)

  return (
    <div className="flex flex-col items-center gap-6">
      <LiquidActionButton
        resetKey={run}
        size="lg"
        className="bg-[#0a6cff] text-white"
        pendingLabel="Deploying"
        successLabel="Deployed"
        onAction={() => wait(1400)}
        sweep={{ colors: BLUE }}
      >
        Deploy to production
      </LiquidActionButton>
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <RotateCcwIcon className="size-3.5" />
        Start over
      </button>
    </div>
  )
}
