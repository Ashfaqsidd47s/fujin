"use client"

import * as React from "react"

import { LiquidSwitch } from "@/registry/fujin/animated/liquid-switch/liquid-switch"

/** Tap it, or drag the knob across. */
export default function LiquidSwitchDemo() {
  const [on, setOn] = React.useState(true)

  return (
    <LiquidSwitch
      label="Notifications"
      description="Banners and sounds"
      checked={on}
      onCheckedChange={setOn}
      onClassName="bg-[#34c759]"
    />
  )
}
