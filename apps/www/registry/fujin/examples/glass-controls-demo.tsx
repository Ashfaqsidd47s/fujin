"use client"

import * as React from "react"
import { AlignCenterIcon, AlignLeftIcon, ALargeSmallIcon, TypeIcon } from "lucide-react"

import {
  GlassIconButton,
  GlassSegmented,
  GlassSlider,
} from "@/registry/fujin/animated/glass-controls/glass-controls"

const SIZES = ["Small", "Medium", "Large"]

export default function GlassControlsDemo() {
  const [centred, setCentred] = React.useState(false)
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-10 py-6">
      <GlassSegmented
        aria-label="Photo library view"
        options={[
          { value: "years", label: "Years" },
          { value: "months", label: "Months" },
          { value: "all", label: "All" },
        ]}
        className="flex w-full"
      />
      <GlassSlider
        aria-label="Text size"
        defaultValue={1}
        min={0}
        max={2}
        getValueText={(at) => SIZES[at] ?? ""}
        startIcon={<TypeIcon />}
        endIcon={<ALargeSmallIcon />}
      />
      <GlassIconButton
        aria-label="Centre the text"
        aria-pressed={centred}
        onClick={() => setCentred((was) => !was)}
      >
        {centred ? <AlignCenterIcon aria-hidden /> : <AlignLeftIcon aria-hidden />}
      </GlassIconButton>
    </div>
  )
}
