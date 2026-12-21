"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { ArrowRightIcon, LoaderCircleIcon } from "lucide-react"

import {
  useAction,
  type ActionSweep,
} from "@/registry/fujin/lib/liquid-action-button/use-action"
import {
  useLabelWidth,
  useMelt,
} from "@/registry/fujin/lib/liquid-action-button/use-melt"
import { GEL_HOLD } from "@/registry/fujin/lib/liquid-button/gel"
import { useGel } from "@/registry/fujin/lib/liquid-button/use-liquid"
import { cn } from "@/registry/fujin/lib/utils"

/* `--open`: how much wider the button is while its droplet is apart. */
const SIZES = {
  sm: "h-8 pr-7.5 pl-4 text-[13px] [--h:2rem] [--open:1.375rem] [&_svg]:size-3.5",
  md: "h-10 pr-9 pl-5 text-sm [--h:2.5rem] [--open:1.8125rem] [&_svg]:size-4",
  lg: "h-12 pr-10.5 pl-6 text-[15px] [--h:3rem] [--open:2.25rem] [&_svg]:size-4.5",
}
const HEIGHTS = { sm: 32, md: 40, lg: 48 }

/* How long the glass stays swollen once the action has worked, ms. */
const SWELL = 1200

/**
 * Melts whatever is drawn in it into one drop and lights the result: shade
 * under the top edge, a glow at the bottom and a bright rim all round.
 */
function LiquidFilter({ id, height }: { id: string; height: number }) {
  const u = height / 48
  return (
    <svg className="absolute size-0">
      <filter id={id} x="-10%" y="-30%" width="120%" height="160%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation={6 * u} />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9.6" result="drop" />

        <feOffset in="drop" dy={4 * u} />
        <feGaussianBlur stdDeviation={3.5 * u} result="low" />
        <feComposite in="drop" in2="low" operator="out" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.42 0" result="shade" />

        <feOffset in="drop" dy={-5 * u} />
        <feGaussianBlur stdDeviation={5 * u} result="high" />
        <feComposite in="drop" in2="high" operator="out" />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0" result="glow" />

        <feMorphology in="drop" operator="erode" radius="1" result="inner" />
        <feComposite in="drop" in2="inner" operator="out" />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.42 0" result="rim" />

        <feMerge>
          <feMergeNode in="drop" />
          <feMergeNode in="shade" />
          <feMergeNode in="glow" />
          <feMergeNode in="rim" />
        </feMerge>
      </filter>
    </svg>
  )
}

/** Text comes in letter by letter, each out of a blur. */
function Letters({ text }: { text: string }) {
  return Array.from(text, (letter, i) => (
    <span
      key={i}
      style={{ transitionDelay: `${i * 10}ms` }}
      className="transition-[opacity,filter] duration-400 ease-out motion-reduce:transition-none starting:opacity-0 starting:[filter:blur(10px)_brightness(0)]"
    >
      {letter}
    </span>
  ))
}

function CheckDraw() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M4.5 12.75l6 6 9-13.5"
        pathLength={1}
        className="transition-[stroke-dashoffset] delay-100 duration-450 ease-out [stroke-dasharray:1] motion-reduce:transition-none starting:[stroke-dashoffset:1]"
      />
    </svg>
  )
}

type LiquidActionButtonProps = Omit<ButtonPrimitive.Props, "className" | "onClick"> & {
  /** Runs on press. Return a promise and the button waits for it. */
  onAction: () => unknown
  /** Called with what the action threw or rejected with. */
  onActionError?: (error: unknown) => void
  /** The label while it runs. Defaults to the button's own. */
  pendingLabel?: React.ReactNode
  /** The label once it has worked. */
  successLabel?: React.ReactNode
  /** The label after a failure, until the next press. */
  errorLabel?: React.ReactNode
  /** Ms until a finished button can be pressed again; 0 keeps it finished. */
  resetAfter?: number
  /** Change it to go back to the start from any state. */
  resetKey?: unknown
  /** The droplet's icon. */
  icon?: React.ReactNode
  /** On success a wave of colour crosses the page from the button. */
  sweep?: boolean | ActionSweep
  /** 32, 40 or 48px tall. */
  size?: keyof typeof SIZES
  className?: string
}

/**
 * A button for one async action. Its icon floats apart as a droplet that
 * melts into the button on press and stays there while it runs and succeeds.
 */
function LiquidActionButton({
  onAction,
  onActionError,
  pendingLabel,
  successLabel,
  errorLabel,
  resetAfter = 0,
  resetKey,
  icon = <ArrowRightIcon />,
  sweep = false,
  size = "md",
  className,
  children,
  ...props
}: LiquidActionButtonProps) {
  const { state, touched, run } = useAction({
    onAction,
    onActionError,
    resetAfter,
    resetKey,
    sweep,
  })
  const busy = state === "pending" || state === "done"
  const news = { idle: null, pending: pendingLabel, done: successLabel, error: errorLabel }[state]
  const label = news ?? children

  const button = React.useRef<HTMLButtonElement>(null)
  const gelRef = useGel<HTMLButtonElement>(true)
  const { ref: sizer, width } = useLabelWidth()
  const goo = `goo${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  useMelt(button, !busy)

  React.useEffect(() => {
    if (state !== "done") return
    button.current?.dispatchEvent(new CustomEvent(GEL_HOLD, { detail: SWELL }))
  }, [state])

  return (
    <ButtonPrimitive
      ref={React.useCallback(
        (node: HTMLButtonElement | null) => {
          button.current = node
          return gelRef(node)
        },
        [gelRef]
      )}
      data-slot="liquid-action-button"
      data-state={state}
      aria-busy={state === "pending" || undefined}
      aria-disabled={busy || undefined}
      onClick={(event) => run(event.currentTarget)}
      className={cn(
        "relative isolate inline-flex w-fit shrink-0 cursor-pointer touch-manipulation items-center rounded-full bg-primary font-semibold whitespace-nowrap text-primary-foreground select-none aria-disabled:cursor-default",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
        SIZES[size],
        className,
        // Its colour is painted by the two drops below, not by its own box.
        "bg-clip-text"
      )}
      {...props}
    >
      <LiquidFilter id={goo} height={HEIGHTS[size]} />
      <span
        aria-hidden
        data-gel-skin=""
        data-slot="liquid-action-button-glass"
        style={{
          filter: `url(#${goo}) drop-shadow(0 6px 10px color-mix(in oklab, black 16%, transparent))`,
        }}
        className="pointer-events-none absolute inset-0 -z-10 bg-inherit bg-clip-text"
      >
        <span
          style={{ scale: "calc(1 + var(--stretch, 0)) calc(1 - var(--stretch, 0) * 0.6)" }}
          className="absolute inset-y-0 right-0 w-(--h) origin-right rounded-full bg-inherit"
        />
        <span className="absolute inset-y-0 left-0 right-[calc(var(--out,1)*var(--h)*1.25)] overflow-hidden rounded-full bg-inherit">
          {/* A press, and a success, let light in. */}
          <span
            style={{ opacity: "var(--gel-light, 0)" }}
            className="absolute inset-0 bg-[radial-gradient(circle_at_var(--gel-x,50%)_var(--gel-y,50%),color-mix(in_oklab,white_38%,transparent),transparent_75%)]"
          />
        </span>
      </span>

      {/* 16px of room on every side for the letters' blur, faded at its edge. */}
      <span
        aria-hidden
        style={{ width }}
        className="relative -m-4 box-content inline-flex overflow-hidden p-4 whitespace-pre transition-[width] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] [mask:linear-gradient(to_right,transparent,#000_8px,#000_calc(100%-8px),transparent)] motion-reduce:transition-none"
      >
        <span ref={sizer} className="invisible absolute">
          {label}
        </span>
        <span key={state}>
          {touched && typeof label === "string" ? <Letters text={label} /> : label}
        </span>
      </span>
      <span aria-hidden className="w-[calc(var(--out,1)*var(--open))] shrink-0" />
      <span
        aria-hidden
        data-slot="liquid-action-button-icon"
        style={{ translate: "calc((var(--out, 1) - 1) * 3px)" }}
        className="pointer-events-none absolute inset-y-0 right-0 grid w-(--h) place-items-center"
      >
        <span
          key={state}
          className={cn(
            "flex",
            touched &&
              "transition-[scale,opacity,filter] duration-300 ease-out motion-reduce:transition-none starting:scale-50 starting:opacity-0 starting:blur-xs"
          )}
        >
          {state === "pending" ? (
            <LoaderCircleIcon className="motion-safe:animate-spin motion-reduce:animate-pulse" />
          ) : state === "done" ? (
            <CheckDraw />
          ) : (
            icon
          )}
        </span>
      </span>

      <span className="sr-only">{children}</span>
      <span role="status" className="sr-only">
        {news}
      </span>
    </ButtonPrimitive>
  )
}

export { LiquidActionButton }
export type { LiquidActionButtonProps }
