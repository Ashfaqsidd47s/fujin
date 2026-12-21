"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"

import {
  GLASS_BED,
  GlassIconButton,
  LensLayers,
  type GlassIconButtonProps,
} from "@/registry/fujin/animated/glass-controls/glass-controls"
import { useGlassLens } from "@/registry/fujin/lib/glass-controls/use-glass-lens"
import { useLensFilter } from "@/registry/fujin/lib/glass-controls/use-lens-filter"
import {
  playPausePath,
  SKIP_STEP,
  usePlayPause,
  useSkipStep,
} from "@/registry/fujin/lib/glass-controls/use-player-icons"
import { cn } from "@/registry/fujin/lib/utils"

/** Play folding into pause, as one shape. */
function PlayPauseIcon({ playing, ...props }: React.ComponentProps<"svg"> & { playing: boolean }) {
  const pathRef = usePlayPause(playing)
  // Drawn once here; from then on the hook moves it.
  const [start] = React.useState(() => playPausePath(playing ? 1 : 0))
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      {...props}
    >
      <path ref={pathRef} d={start} />
    </svg>
  )
}

/** Two arrows; there are three, so one can grow in as another leaves. */
function SkipIcon({ groupRef }: { groupRef: React.Ref<SVGGElement> }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <g ref={groupRef}>
        {[0, 0, SKIP_STEP].map((x, i) => (
          <path
            key={i}
            d={`M${3.5 + x} 7L${11 + x} 12L${3.5 + x} 17Z`}
            // The spare arrow waits at nothing until it is played.
            style={{ transform: i === 0 ? "scale(0)" : undefined }}
            className="origin-center [transform-box:fill-box]"
          />
        ))}
      </g>
    </svg>
  )
}

function usePlaying(
  value: boolean | undefined,
  initial: boolean,
  onChange?: (playing: boolean) => void
) {
  const [inner, setInner] = React.useState(initial)
  const playing = value ?? inner
  const toggle = () => {
    setInner(!playing)
    onChange?.(!playing)
  }
  return [playing, toggle] as const
}

type PlayingProps = {
  playing?: boolean
  defaultPlaying?: boolean
  onPlayingChange?: (playing: boolean) => void
}

type GlassPlayButtonProps = Omit<GlassIconButtonProps, "aria-label" | "children"> &
  PlayingProps & {
    /** 0 to 1: how far the track is, as a ring inside the rim. */
    progress?: number
    /** What the button is called in each state. */
    labels?: { play: string; pause: string }
  }

/**
 * A round glass button whose play icon folds into pause. Its name changes
 * with it, so screen readers hear what a press will do.
 */
function GlassPlayButton({
  playing: value,
  defaultPlaying = false,
  onPlayingChange,
  progress,
  labels = { play: "Play", pause: "Pause" },
  size = "lg",
  onClick,
  ...props
}: GlassPlayButtonProps) {
  const [playing, toggle] = usePlaying(value, defaultPlaying, onPlayingChange)
  return (
    <GlassIconButton
      data-slot="glass-play-button"
      aria-label={playing ? labels.pause : labels.play}
      size={size}
      onClick={(event) => {
        onClick?.(event)
        toggle()
      }}
      {...props}
    >
      {progress === undefined ? null : (
        <svg
          aria-hidden
          data-slot="glass-play-button-progress"
          viewBox="0 0 64 64"
          fill="none"
          strokeWidth="2.5"
          className="absolute inset-0 size-full! -rotate-90"
        >
          <circle cx="32" cy="32" r="27" className="stroke-foreground/12" />
          <circle
            cx="32"
            cy="32"
            r="27"
            pathLength="1"
            strokeDasharray="1 1"
            strokeDashoffset={1 - Math.min(1, Math.max(0, progress))}
            strokeLinecap="round"
            // A round cap would show as a dot at zero.
            className={cn("stroke-foreground", progress <= 0 && "opacity-0")}
          />
        </svg>
      )}
      <PlayPauseIcon playing={playing} />
    </GlassIconButton>
  )
}

type GlassTransportProps = Omit<React.ComponentProps<"div">, "children"> &
  PlayingProps & {
    onPrevious?: () => void
    onNext?: () => void
    /** What the buttons are called. */
    labels?: { previous: string; play: string; pause: string; next: string }
    disabled?: boolean
    /** How hard the lens bends what is under it; 0 turns it off. */
    refraction?: number
  }

type Stop = "previous" | "play" | "next"

/**
 * Previous, play and next on one frosted pill. A glass lens rests on play,
 * glides to the button you press or focus, then drifts back.
 */
function GlassTransport({
  playing: value,
  defaultPlaying = false,
  onPlayingChange,
  onPrevious,
  onNext,
  labels = { previous: "Previous", play: "Play", pause: "Pause", next: "Next" },
  disabled,
  refraction = 1,
  className,
  ...props
}: GlassTransportProps) {
  const [playing, toggle] = usePlaying(value, defaultPlaying, onPlayingChange)
  const [pressed, setPressed] = React.useState<Stop | null>(null)
  const [focused, setFocused] = React.useState<Stop | null>(null)
  const at = pressed ?? focused ?? "play"
  const back = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const previousStep = useSkipStep()
  const nextStep = useSkipStep()

  const { ref: lensRef, ...lens } = useLensFilter<HTMLSpanElement>(refraction)
  const { trackRef, wake } = useGlassLens<HTMLDivElement, HTMLSpanElement>(lensRef, {
    fit: true,
    follow: 0.25,
  })
  React.useEffect(() => wake(), [at, wake])
  React.useEffect(() => () => clearTimeout(back.current), [])

  /* The lens stays a moment, so quick presses don't send it to and fro. */
  const visit = (stop: Stop) => {
    clearTimeout(back.current)
    setPressed(stop)
    back.current = setTimeout(() => setPressed(null), 900)
  }

  const stops: { stop: Stop; label: string; press: () => void; icon: React.ReactNode }[] = [
    {
      stop: "previous",
      label: labels.previous,
      press: () => {
        previousStep.play()
        onPrevious?.()
      },
      icon: (
        <span className="inline-flex -scale-x-100">
          <SkipIcon groupRef={previousStep.ref} />
        </span>
      ),
    },
    {
      stop: "play",
      label: playing ? labels.pause : labels.play,
      press: toggle,
      icon: <PlayPauseIcon playing={playing} />,
    },
    {
      stop: "next",
      label: labels.next,
      press: () => {
        nextStep.play()
        onNext?.()
      },
      icon: <SkipIcon groupRef={nextStep.ref} />,
    },
  ]

  return (
    <div
      role="group"
      aria-label="Playback"
      data-slot="glass-transport"
      data-disabled={disabled ? "" : undefined}
      className={cn("relative isolate inline-flex rounded-full p-1 text-foreground", className)}
      {...props}
    >
      <span aria-hidden data-slot="glass-transport-bed" className={GLASS_BED} />
      {/* Time runs left to right in a player, whatever the text does. */}
      <div
        ref={trackRef}
        dir="ltr"
        data-slot="glass-transport-track"
        className="group/lens relative grid w-full touch-manipulation auto-cols-fr grid-flow-col select-none"
      >
        {stops.map(({ stop, label, press, icon }) => (
          <ButtonPrimitive
            key={stop}
            aria-label={label}
            disabled={disabled}
            data-lens-stop=""
            data-checked={at === stop ? "" : undefined}
            data-slot={`glass-transport-${stop}`}
            onPointerDown={(event) => {
              if (event.button === 0) visit(stop)
            }}
            onClick={() => {
              visit(stop)
              press()
            }}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) setFocused(stop)
            }}
            onBlur={() => setFocused(null)}
            className="inline-flex h-13 min-w-18 cursor-pointer items-center justify-center rounded-full outline-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-7 [&_svg]:shrink-0"
          >
            {icon}
          </ButtonPrimitive>
        ))}
        <span
          ref={lensRef}
          aria-hidden
          data-slot="glass-transport-lens"
          className="pointer-events-none invisible absolute inset-y-0 left-0 rounded-full outline-offset-2 outline-ring group-has-focus-visible/lens:outline-2"
        >
          <LensLayers {...lens} />
        </span>
      </div>
    </div>
  )
}

export { GlassPlayButton, GlassTransport }
export type { GlassPlayButtonProps, GlassTransportProps }
