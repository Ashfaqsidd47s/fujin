"use client"

import * as React from "react"
import { CheckIcon, ChevronRightIcon, LoaderCircleIcon } from "lucide-react"

import { BentGlass } from "@/registry/fujin/animated/liquid-button/bent-glass"
import { useConfirm } from "@/registry/fujin/lib/liquid-slide/use-confirm"
import { useShimmer, useSlide } from "@/registry/fujin/lib/liquid-slide/use-slide"
import { cn } from "@/registry/fujin/lib/utils"

/* `--dim`: how dark the resting label is. Big text may be lighter. */
const SIZES = {
  sm: "h-10 text-[13px] [--dim:68%] [--h:2.5rem] [&_svg]:size-4",
  md: "h-12 text-sm [--dim:68%] [--h:3rem] [&_svg]:size-4.5",
  lg: "h-14 text-[15px] [--dim:68%] [--h:3.5rem] [&_svg]:size-5",
  xl: "h-24 text-xl [--dim:52%] [--h:6rem] [&_svg]:size-8",
}

const LAYER = "pointer-events-none absolute inset-0 rounded-[inherit]"

/**
 * The clear glass under the thumb's frost: it bends the label it passes. It is
 * always painted, or the first drag would wait for the filter to start up.
 */
function ThumbGlass({ mirror }: { mirror: boolean }) {
  return (
    <span
      aria-hidden
      data-slot="liquid-slide-glass"
      className={LAYER}
    >
      <BentGlass frost="blur(6px) saturate(1.3)" />
      <span className={cn(LAYER, "bg-white/18 dark:bg-white/8")} />
      {mirror ? (
        <span
          style={{ background: "var(--mirror)" }}
          className={cn(
            LAYER,
            "blur-[1.5px] [mask:radial-gradient(closest-side,transparent_68%,rgb(0_0_0/0.35)_82%,black_96%)]"
          )}
        />
      ) : null}
      <span
        style={{ opacity: "var(--clear, 0)" }}
        className={cn(
          LAYER,
          "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.5),inset_0_2px_5px_rgb(255_255_255/0.55),inset_0_-6px_12px_-4px_rgb(255_255_255/0.6),0_8px_20px_-8px_rgb(0_0_0/0.35)]",
          "dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.28),inset_0_2px_5px_rgb(255_255_255/0.2),inset_0_-6px_12px_-4px_rgb(255_255_255/0.25),0_8px_20px_-8px_rgb(0_0_0/0.6)]"
        )}
      />
    </span>
  )
}

/** One of the thumb's icons. They swap in place, through a blur. */
function Mark({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "col-start-1 row-start-1 flex transition-[opacity,scale,filter] duration-300 ease-out motion-reduce:transition-none",
        !on && "scale-25 opacity-0 blur-xs"
      )}
    >
      {children}
    </span>
  )
}

type LiquidSlideProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The instruction in the track, and the slider's name. */
  children: string
  /** Runs once the thumb reaches the end. Return a promise and it waits. */
  onConfirm: () => unknown
  /** Called with what `onConfirm` threw or rejected with. */
  onConfirmError?: (error: unknown) => void
  /** Written beside the spinner while it runs. */
  pendingLabel?: string
  /** Written beside the check once it has worked. */
  successLabel?: string
  /** Replaces the instruction after a failure, until the next slide. */
  errorLabel?: string
  /** Share of the way after which letting go confirms, 0 to 1. */
  threshold?: number
  /** Ms until a confirmed slide opens again; 0 keeps it confirmed. */
  resetAfter?: number
  /** Nudges the thumb now and then until it has been touched. */
  hint?: boolean
  /** A band of light keeps crossing the instruction. */
  shimmer?: boolean
  /** The held thumb's rim picks up the colours around the track. */
  mirror?: boolean
  /** The thumb's icon at rest. */
  icon?: React.ReactNode
  /** Track height: 40, 48, 56 or 96px. */
  size?: keyof typeof SIZES
  /** The thumb once it has worked: a `bg-*` and a `text-*`. */
  doneClassName?: string
  disabled?: boolean
}

/**
 * Slide to confirm. Carry the glass thumb to the end to run one deliberate
 * action; let go early and it springs back.
 */
function LiquidSlide({
  children,
  onConfirm,
  onConfirmError,
  pendingLabel,
  successLabel,
  errorLabel,
  threshold = 0.9,
  resetAfter = 0,
  hint = true,
  shimmer = true,
  mirror = false,
  icon = <ChevronRightIcon />,
  size = "md",
  doneClassName = "bg-primary text-primary-foreground",
  disabled = false,
  className,
  ...props
}: LiquidSlideProps) {
  const { confirmation, run } = useConfirm({ onConfirm, onConfirmError, resetAfter })
  const { state } = confirmation
  const { rootRef, bedRef, thumbRef } = useSlide({
    confirmation,
    onEnd: run,
    threshold,
    hint,
    mirror,
    disabled,
  })
  const failed = state === "error" && Boolean(errorLabel)
  const { ref: labelRef, live: lit } = useShimmer<HTMLSpanElement>(shimmer && !failed && !disabled)
  const away = state === "pending" || state === "done"
  const news = { idle: "", pending: pendingLabel, done: successLabel, error: errorLabel }[state] ?? ""

  /* The last word stays beside the thumb while the track opens over it. */
  const [word, setWord] = React.useState("")
  if (away && news !== word) setWord(news)

  return (
    <div
      ref={rootRef}
      data-slot="liquid-slide"
      data-state={state}
      className={cn(
        "group/slide relative isolate w-full font-semibold select-none [&_svg]:shrink-0",
        SIZES[size],
        disabled && "opacity-50",
        className
      )}
      {...props}
    >
      {/* 8px larger than the track on every side: room for its swell. */}
      <span
        ref={bedRef}
        aria-hidden
        data-slot="liquid-slide-track"
        className="absolute -inset-2 bg-foreground/8 [clip-path:inset(8px_round_999px)]"
      />
      <span
        aria-hidden
        data-slot="liquid-slide-label"
        style={{ opacity: "calc(1 - var(--draw, 0) * 2.5)" }}
        className="absolute inset-y-0 right-3 left-(--h) grid place-items-center"
      >
        <span
          ref={labelRef}
          className={cn(
            "max-w-full truncate leading-normal",
            failed && "text-destructive",
            !failed && !lit && "text-foreground/(--dim)",
            lit &&
              "bg-[linear-gradient(90deg,var(--soft)_40%,var(--foreground)_50%,var(--soft)_60%)] bg-size-[300%_100%] bg-clip-text text-transparent [--soft:color-mix(in_oklab,var(--foreground)_var(--dim),transparent)]"
          )}
        >
          {failed ? errorLabel : children}
        </span>
      </span>
      <span
        aria-hidden
        data-slot="liquid-slide-word"
        style={{
          opacity: "calc(var(--draw, 0) * 2 - 1)",
          translate: "calc((var(--draw, 0) - 1) * 12px)",
        }}
        className="absolute inset-y-0 right-(--h) mr-3 flex items-center whitespace-nowrap"
      >
        {word}
      </span>

      <div
        ref={thumbRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={children}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        aria-disabled={disabled || away || undefined}
        data-slot="liquid-slide-thumb"
        className={cn(
          "absolute top-1 left-1 grid size-[calc(var(--h)-0.5rem)] cursor-grab touch-pan-y place-items-center rounded-full outline-offset-3 outline-ring focus-visible:outline-2 active:cursor-grabbing aria-disabled:cursor-default",
          disabled && "pointer-events-none"
        )}
      >
        <ThumbGlass mirror={mirror} />
        {/* Frosted white glass at rest. */}
        <span
          aria-hidden
          data-slot="liquid-slide-frost"
          style={{ opacity: "calc(1 - var(--clear, 0))" }}
          className={cn(
            LAYER,
            "bg-[radial-gradient(closest-side,white_35%,transparent),conic-gradient(from_20deg,#fff,#e9e9ea_9%,#fff_18%,#f1f1f2_30%,#fff_42%,#e6e6e7_52%,#fff_62%,#f1f1f2_76%,#fff_86%,#ececed_94%,#fff)]",
            "shadow-[inset_0_0_0_2.5px_white,inset_0_0_6px_3px_rgb(0_0_0/0.1),0_16px_26px_-10px_rgb(0_0_0/0.28),0_2px_6px_-2px_rgb(0_0_0/0.12)]"
          )}
        />
        <span
          aria-hidden
          className={cn(
            "relative grid place-items-center text-neutral-900 transition-[color,filter] duration-200 group-data-clear/slide:text-foreground",
            mirror && "group-data-clear/slide:drop-shadow-[0_0_5px_rgb(255_255_255/0.35)]"
          )}
        >
          <Mark on={!away}>{icon}</Mark>
          <Mark on={state === "pending"}>
            <LoaderCircleIcon className="motion-safe:animate-spin motion-reduce:animate-pulse" />
          </Mark>
        </span>
        <span
          aria-hidden
          data-slot="liquid-slide-done"
          className={cn(
            LAYER,
            "grid place-items-center transition-opacity duration-200 motion-reduce:transition-none",
            doneClassName,
            state === "done" ? "delay-150" : "opacity-0"
          )}
        >
          <CheckIcon
            className={cn(
              "transition-[stroke-dashoffset] duration-400 ease-out [stroke-dasharray:24] motion-reduce:transition-none",
              // Drawn from its short stroke up.
              state === "done" ? "delay-250 [stroke-dashoffset:0]" : "[stroke-dashoffset:-24]"
            )}
          />
        </span>
      </div>
      <span role="status" className="sr-only">
        {news}
      </span>
    </div>
  )
}

export { LiquidSlide }
export type { LiquidSlideProps }
