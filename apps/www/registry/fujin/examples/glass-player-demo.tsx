"use client"

import * as React from "react"
import { Volume1Icon, Volume2Icon } from "lucide-react"

import { GlassSlider } from "@/registry/fujin/animated/glass-controls/glass-controls"
import {
  GlassPlayButton,
  GlassTransport,
} from "@/registry/fujin/animated/glass-controls/glass-player"

/* Seconds a pretend track lasts. */
const LENGTH = 30

export default function GlassPlayerDemo() {
  const [playing, setPlaying] = React.useState(false)
  const [time, setTime] = React.useState(8)

  React.useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setTime((was) => (was + 0.1) % LENGTH), 100)
    return () => clearInterval(timer)
  }, [playing])

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-10 py-6">
      <GlassPlayButton
        playing={playing}
        onPlayingChange={setPlaying}
        progress={time / LENGTH}
      />
      <GlassTransport
        playing={playing}
        onPlayingChange={setPlaying}
        onPrevious={() => setTime(0)}
        onNext={() => setTime(0)}
      />
      <GlassSlider
        aria-label="Volume"
        defaultValue={60}
        getValueText={(at) => `${at}%`}
        startIcon={<Volume1Icon />}
        endIcon={<Volume2Icon />}
      />
    </div>
  )
}
