"use client"

import * as React from "react"
import { MoonIcon, SunIcon } from "lucide-react"

import { LiquidSlider } from "@/registry/fujin/animated/liquid-slider/liquid-slider"

/** Hold the pill: it opens into a lens and bends the warm track. */
export default function LiquidSliderDemo() {
  const [brightness, setBrightness] = React.useState(40)

  return (
    <div className="w-full max-w-sm">
      <LiquidSlider
        label="Brightness"
        value={brightness}
        onValueChange={setBrightness}
        startIcon={<MoonIcon />}
        endIcon={<SunIcon />}
        fillClassName="bg-linear-to-r from-amber-400 to-orange-500"
      />
    </div>
  )
}
