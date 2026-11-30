"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  LoaderCircleIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react"

import { videos } from "@/ecommerce/data"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage, formatTime } from "./shared"

const film = videos[0]!

type Phase = "poster" | "loading" | "started" | "failed"

const controlClassName =
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-white transition-colors duration-150 outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white [&_svg]:size-[1.125rem]"

/*
 * A poster with one large play button. Nothing is downloaded until the
 * shopper presses it (preload="none"); then the film plays in place, with
 * sound, under a small set of custom controls: play and pause, a seek bar
 * that is a real range input, the time and mute.
 */
function InlineVideoPlayer() {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const startRef = React.useRef<HTMLButtonElement>(null)
  const toggleRef = React.useRef<HTMLButtonElement>(null)
  // Set when the shopper started the film from the poster button, so focus
  // can follow to the controls instead of staying on a hidden button.
  const moveFocusRef = React.useRef(false)
  const [phase, setPhase] = React.useState<Phase>("poster")
  const [playing, setPlaying] = React.useState(false)
  const [ended, setEnded] = React.useState(false)
  const [muted, setMuted] = React.useState(false)
  const [current, setCurrent] = React.useState(0)
  const [length, setLength] = React.useState(0)

  const play = () => {
    const video = videoRef.current
    if (!video) return
    if (phase === "poster" || phase === "failed") setPhase("loading")
    if (video.ended) video.currentTime = 0
    video.play().catch(() => {
      // Playback refused or the file failed: keep the poster and say so.
      if (video.readyState < 2) setPhase("failed")
    })
  }

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) play()
    else video.pause()
  }

  const started = phase === "started"

  React.useEffect(() => {
    if (!started || !moveFocusRef.current) return
    moveFocusRef.current = false
    toggleRef.current?.focus()
  }, [started])

  return (
    <div
      data-slot="video-player"
      data-phase={phase}
      className="relative isolate aspect-video overflow-hidden rounded-lg bg-neutral-900"
    >
      <video
        ref={videoRef}
        data-slot="video-player-media"
        src={film.src}
        // Nothing is fetched until the shopper presses play.
        preload="none"
        playsInline
        width={film.width}
        height={film.height}
        aria-label="Film: pouring a pour-over at the counter"
        className="absolute inset-0 size-full object-cover"
        onClick={started ? toggle : undefined}
        onPlaying={() => {
          if (document.activeElement === startRef.current) {
            moveFocusRef.current = true
          }
          setPhase("started")
          setPlaying(true)
          setEnded(false)
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false)
          setEnded(true)
        }}
        onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
        onError={() => setPhase("failed")}
      />

      {/*
       * The poster stays above the video until frames are moving, then
       * fades, so there is never a black flash between the two.
       */}
      <div
        data-slot="video-player-poster"
        aria-hidden={started || undefined}
        className={cn(
          "ease-out-quint absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none",
          started ? "pointer-events-none opacity-0" : "opacity-100"
        )}
      >
        <StoreImage
          image={film.poster}
          alt=""
          ratio={16 / 9}
          sizes="(min-width: 1024px) 960px, 100vw"
        />
        <div aria-hidden className="absolute inset-0 bg-black/25" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
          <button
            type="button"
            ref={startRef}
            data-slot="video-player-start"
            // aria-disabled rather than disabled: a disabled button drops
            // focus, and focus has to survive until it moves to the controls.
            aria-disabled={phase === "loading" || undefined}
            tabIndex={started ? -1 : undefined}
            className="inline-flex h-14 cursor-pointer items-center gap-3 rounded-full bg-white pr-6 pl-5 text-sm font-medium text-neutral-950 shadow-lg transition-[background-color,scale] duration-150 outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900 active:scale-[0.97] aria-disabled:cursor-wait motion-reduce:active:scale-100"
            onClick={phase === "loading" ? undefined : play}
          >
            {phase === "loading" ? (
              <LoaderCircleIcon
                aria-hidden
                className="size-5 animate-spin motion-reduce:animate-none"
              />
            ) : (
              <PlayIcon aria-hidden className="size-5 fill-current" />
            )}
            {phase === "loading" ? "Loading the film" : "Watch the film"}
          </button>
          {phase === "failed" ? (
            <p
              role="alert"
              className="rounded-md bg-black/60 px-3 py-1.5 text-sm text-white"
            >
              The film did not load. Check your connection and try again.
            </p>
          ) : null}
        </div>
      </div>

      {started ? (
        <div
          data-slot="video-player-controls"
          className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-linear-to-t from-black/70 to-transparent px-2 pt-10 pb-2 text-white sm:gap-2 sm:px-3"
        >
          <button
            type="button"
            ref={toggleRef}
            data-slot="video-player-toggle"
            aria-label={
              ended ? "Replay film" : playing ? "Pause film" : "Play film"
            }
            className={controlClassName}
            onClick={toggle}
          >
            {ended ? (
              <RotateCcwIcon aria-hidden />
            ) : playing ? (
              <PauseIcon aria-hidden className="fill-current" />
            ) : (
              <PlayIcon aria-hidden className="fill-current" />
            )}
          </button>
          <span
            aria-hidden
            className="w-[5.5rem] shrink-0 text-center text-xs text-white/90 tabular-nums"
          >
            {formatTime(current)} / {formatTime(length)}
          </span>
          <input
            type="range"
            data-slot="video-player-seek"
            aria-label="Seek"
            aria-valuetext={`${formatTime(current)} of ${formatTime(length)}`}
            min={0}
            max={length || 0}
            step={0.1}
            value={Math.min(current, length || 0)}
            onChange={(event) => {
              const video = videoRef.current
              if (!video) return
              const time = Number(event.target.value)
              video.currentTime = time
              setCurrent(time)
            }}
            className="h-6 min-w-0 flex-1 cursor-pointer accent-white outline-none focus-visible:ring-2 focus-visible:ring-white"
          />
          <button
            type="button"
            data-slot="video-player-mute"
            aria-label={muted ? "Unmute" : "Mute"}
            aria-pressed={muted}
            className={controlClassName}
            onClick={() => {
              const video = videoRef.current
              if (video) video.muted = !video.muted
            }}
          >
            {muted ? <VolumeXIcon aria-hidden /> : <Volume2Icon aria-hidden />}
          </button>
        </div>
      ) : null}
    </div>
  )
}

function InlinePlayerSection() {
  return (
    <section
      data-slot="video-section"
      aria-labelledby="video-inline-title"
      className="mx-auto max-w-5xl px-4 py-10 md:px-8 md:py-10"
    >
      <div className="grid gap-x-12 gap-y-4 md:grid-cols-2 md:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            From the brew bar
          </p>
          <h2
            id="video-inline-title"
            className="mt-2 font-serif text-3xl leading-tight tracking-tight text-balance md:text-4xl"
          >
            A slow pour, start to finish
          </h2>
        </div>
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm leading-relaxed text-pretty text-muted-foreground md:text-base">
            Twenty grams of Huila Pink Bourbon, water just off the boil and a
            steady spiral from the centre out. Watch the bloom, then the
            drawdown.
          </p>
          <a
            href="#"
            className="inline-flex h-8 items-center gap-1.5 rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            onClick={(event) => event.preventDefault()}
          >
            Shop brew gear
            <ArrowRightIcon aria-hidden className="size-4" />
          </a>
        </div>
      </div>

      <div className="mt-6 md:mt-8">
        <InlineVideoPlayer />
      </div>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-xs text-muted-foreground">
        <p>20 g coffee · 320 g water at 94°C · about 3½ minutes</p>
        <p>Film: {film.credit}</p>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      below={
        <PreviewHint>
          Nothing downloads until you press Watch the film. The seek bar works
          with the arrow keys.
        </PreviewHint>
      }
    >
      <InlinePlayerSection />
    </DemoPage>
  )
}
