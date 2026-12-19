"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"

import { CoffeeCup } from "@/registry/fujin/animated/coffee-cup/coffee-cup"
import { Button } from "@/registry/fujin/ui/button"

export default function CoffeeCupDemo() {
  const [round, setRound] = React.useState(0)
  const [name, setName] = React.useState("")

  return (
    <div className="flex w-full flex-col items-center gap-4 pt-28">
      {/* A table to spill on: the drink runs left, across its top, so the cup stands on the right. */}
      <div className="w-full max-w-xl">
        <div className="flex justify-end pr-10">
          <CoffeeCup
            key={round}
            name={name}
            onNameChange={setName}
            fallbackName="Rahul"
          />
        </div>
        <div className="h-24 rounded-b-xl border-t-[3px] border-foreground bg-muted" />
      </div>
      <p className="text-center text-sm text-muted-foreground">
        Click the cup to tip it over. Hover it with a mouse.
      </p>
      <Button variant="ghost" size="xs" onClick={() => setRound((n) => n + 1)}>
        <RotateCcwIcon aria-hidden="true" />
        Say hello again
      </Button>
    </div>
  )
}
