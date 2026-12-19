"use client"

import * as React from "react"
import { PauseIcon, PlayIcon } from "lucide-react"

import {
  useVideoBackground,
  type UseVideoBackgroundOptions,
} from "@/registry/fujin/lib/video-background/use-video-background"
import { cn } from "@/registry/fujin/lib/utils"

type VideoBackgroundLabels = { pause: string; play: string }

type VideoBackgroundProps = Omit<React.ComponentProps<"div">, "children"> &
  Pick<UseVideoBackgroundOptions, "pauseOffscreen"> & {
    /** The video. MP4 (H.264) plays everywhere; add `sources` for others. */
    src: string
    /** Tried before `src`, e.g. `[{ src: "/bg.webm", type: "video/webm" }]`. */
    sources?: { src: string; type: string }[]
    /** Shown until the video can play, with reduced motion, and if it fails. */
    poster?: string
    /**
     * The video follows the cursor over its parent. `true` moves it up to 4%
     * of its size; a number sets that percentage; `false` keeps it still.
     */
    parallax?: boolean | number
    /** Darkens the video, 0 to 1. Off by default: the video shows at full strength. */
    overlay?: number
    /** Film grain over the video. */
    grain?: boolean
    /** Behind the whole page (`fixed`) instead of filling its parent (`absolute`). */
    fixed?: boolean
    /** How the video fills the frame. */
    fit?: "cover" | "contain"
    /** Where the video is anchored when cropped, e.g. "center" or "50% 30%". */
    position?: string
    /** The pause/play button in the bottom-right corner. */
    controls?: boolean
    labels?: Partial<VideoBackgroundLabels>
  }

const LABELS: VideoBackgroundLabels = {
  pause: "Pause background video",
  play: "Play background video",
}

export function VideoBackground({
  src,
  sources,
  poster,
  parallax = true,
  overlay = 0,
  grain = false,
  fixed = false,
  fit = "cover",
  position = "center",
  controls = true,
  pauseOffscreen,
  labels: labelsProp,
  className,
  style,
  ...props
}: VideoBackgroundProps) {
  const labels = { ...LABELS, ...labelsProp }
  const grainId = `grain-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const shift = parallax === true ? 4 : parallax === false ? 0 : parallax
  const { rootRef, videoRef, failed, playing, toggle, videoHandlers } =
    useVideoBackground({
      hasPoster: !!poster,
      pauseOffscreen,
      parallax: shift > 0,
    })

  return (
    <div
      ref={rootRef}
      data-slot="video-background"
      data-playing={playing || undefined}
      data-failed={failed || undefined}
      className={cn(
        // Its own dark scope: the space under the video is the theme's
        // dark background, so a light page never flashes white behind it.
        "dark pointer-events-none inset-0 -z-10 overflow-hidden bg-background",
        fixed ? "fixed" : "absolute",
        className
      )}
      style={
        {
          "--video-shift": `${shift}%`,
          // Each edge needs `shift` of slack: scale by twice that, plus a margin.
          "--video-scale": 1 + (shift * 2.2) / 100,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <div aria-hidden="true" className="absolute inset-0">
        <video
          ref={videoRef}
          data-slot="video-background-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={poster}
          disablePictureInPicture
          tabIndex={-1}
          className={cn(
            "absolute inset-0 size-full",
            fit === "cover" ? "object-cover" : "object-contain",
            // Moves against the cursor, scaled up just enough that no edge shows.
            shift > 0 &&
              "translate-x-[calc(var(--video-x,0)*var(--video-shift)*-1)] translate-y-[calc(var(--video-y,0)*var(--video-shift)*-1)] scale-(--video-scale)",
            failed && !poster && "hidden"
          )}
          style={{ objectPosition: position }}
          {...videoHandlers}
        >
          {sources?.map((source) => (
            <source key={source.src} src={source.src} type={source.type} />
          ))}
          <source src={src} type="video/mp4" />
        </video>
        {overlay > 0 && (
          <div
            data-slot="video-background-overlay"
            className="absolute inset-0 bg-background"
            style={{ opacity: Math.min(1, overlay) }}
          />
        )}
        {grain && (
          <svg
            data-slot="video-background-grain"
            className="absolute inset-0 size-full opacity-[0.08] mix-blend-overlay"
          >
            <filter id={grainId}>
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.85"
                numOctaves="3"
                stitchTiles="stitch"
              />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect width="100%" height="100%" filter={`url(#${grainId})`} />
          </svg>
        )}
      </div>
      {controls && !failed && (
        <button
          type="button"
          data-slot="video-background-toggle"
          aria-label={playing ? labels.pause : labels.play}
          onClick={toggle}
          className="pointer-events-auto absolute right-4 bottom-4 inline-flex size-9 items-center justify-center rounded-full border border-border bg-background/60 text-foreground backdrop-blur-sm transition-colors outline-none hover:bg-background/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-4"
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      )}
    </div>
  )
}
