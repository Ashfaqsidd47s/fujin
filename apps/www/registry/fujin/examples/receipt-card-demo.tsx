"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRightIcon, ReceiptTextIcon, RotateCcwIcon } from "lucide-react"

import { ReceiptCard } from "@/registry/fujin/animated/receipt-card/receipt-card"
import { Button } from "@/registry/fujin/ui/button"

const ITEMS = [
  { label: "Every component", amount: "$0" },
  { label: "Blocks and recipes", amount: "$0" },
  { label: "MCP server for agents", amount: "$0" },
  { label: "CLI and starter templates", amount: "$0" },
  { label: "Updates, forever", amount: "$0" },
]

export default function ReceiptCardDemo() {
  const [round, setRound] = React.useState(0)

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <ReceiptCard
        key={round}
        title="FUJIN"
        icon={<ReceiptTextIcon aria-hidden="true" className="size-5" />}
        description="Your project · every component · any stack"
        items={ITEMS}
        total="$0"
        note="No card. No trial. No lock-in."
        stamp={
          <>
            Free
            <br />
            for good
          </>
        }
        behind={
          <>
            <p className="text-lg font-bold">Nothing hidden behind the bill</p>
            <p className="text-sm opacity-80">No extra charges, no small print.</p>
            <Button
              variant="secondary"
              className="mt-3"
              render={<Link href="/docs/components/button" />}
              nativeButton={false}
            >
              Browse components
              <ArrowRightIcon aria-hidden="true" />
            </Button>
          </>
        }
      />
      <Button variant="ghost" size="xs" onClick={() => setRound((n) => n + 1)}>
        <RotateCcwIcon aria-hidden="true" />
        Print again
      </Button>
    </div>
  )
}
