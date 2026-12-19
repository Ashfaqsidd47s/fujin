"use client"

import * as React from "react"
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react"

import {
  filmClock,
  useLaptopFilm,
  type UseLaptopFilmOptions,
} from "@/registry/fujin/lib/laptop-film/use-laptop-film"
import { cn } from "@/registry/fujin/lib/utils"

export type LaptopFilmChapter = {
  title: string
  /** Shown in the browser bar on the screen. */
  url?: string
  /** Announced to screen readers when the chapter starts. Defaults to the title. */
  caption?: string
  /**
   * What the screen shows. Drawn fresh each time the chapter starts, so CSS
   * animations in it play from the top. Size it in `em`: the screen's font
   * size is a share of its width, so the whole film scales as one picture.
   */
  content: React.ReactNode
}

export type LaptopFilmEnter = {
  /** Accessible name of the Enter key. */
  label?: string
  /** The note under the laptop, with an arrow up to the key. `null` hides it. */
  note?: React.ReactNode
  /** Where Enter goes. The key is a real link when set. */
  href?: string
  /** Runs once the screen fills the window, instead of following `href`. */
  onEnter?: () => void
  /** Shown on the screen as it grows to fill the window. */
  screen?: React.ReactNode
  /** Let the visitor's own Enter key press it while the laptop is in view. */
  keyboard?: boolean
}

export type LaptopFilmLabels = {
  play: string
  pause: string
  restart: string
  chapter: (index: number, title: string) => string
}

const defaultLabels: LaptopFilmLabels = {
  play: "Play the film",
  pause: "Pause the film",
  restart: "Play from the start",
  chapter: (index, title) => `Chapter ${index}: ${title}`,
}

type LaptopFilmProps = Omit<React.ComponentProps<"div">, "children"> &
  Pick<UseLaptopFilmOptions, "chapterDuration" | "autoPlay" | "onChapterChange"> & {
    chapters: LaptopFilmChapter[]
    /** The Enter key. `false` leaves it off. */
    enter?: LaptopFilmEnter | false
    /** Something on the desk beside the laptop, e.g. a `CoffeeCup`. */
    aside?: React.ReactNode
    labels?: Partial<LaptopFilmLabels>
  }

/* ── The keyboard, in the deck's 1000 × 150 units ─────────────────────── */

/** Left edge of the deck at height [y]: it narrows toward the screen. */
const deckLeft = (y: number) => 84 - (80 * (y - 6)) / 106
/** Rows of keys: [y, how many fit, how many are drawn]. Enter stands where the last ones would be. */
const KEY_ROWS = [
  [17, 14, 14],
  [34, 13, 11],
  [51, 12, 10],
] as const
/** 0 beside Enter, 1 at the far end. */
const far = (x: number) => (Math.min(800, Math.abs(860 - x)) / 800).toFixed(2)

const KEYS = (() => {
  const keys: { x: number; y: number; w: number }[] = []
  for (const [y, n, drawn] of KEY_ROWS) {
    const left = deckLeft(y + 6) + 34
    const w = (1000 - 2 * left - (n - 1) * 7) / n
    for (let i = 0; i < drawn; i++) keys.push({ x: left + i * (w + 7), y, w })
  }
  const sy = 68
  const sl = deckLeft(sy + 6) + 34
  // The bottom row: a small key, then a long space bar up to Enter.
  keys.push({ x: sl, y: sy, w: 150 })
  keys.push({ x: sl + 160, y: sy, w: 1000 - 2 * sl - 320 })
  return keys
})()

/** The top of the Enter key; its side is the same shape a little lower. */
const ENTER_CAP =
  "M794 30 H902 Q907 30 909.5 34.5 L932 67 Q936 74 929 74 H790 Q784 74 784.5 68 L788 36 Q788.5 30 794 30 Z"

const control =
  "grid size-[34px] flex-none cursor-pointer place-items-center rounded-full border-2 border-foreground bg-card text-card-foreground shadow-[2px_2px_0_var(--foreground)] transition-[translate,box-shadow,background-color] hover:bg-warning hover:text-warning-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"

export function LaptopFilm({
  chapters,
  chapterDuration,
  autoPlay,
  onChapterChange,
  enter = {},
  aside,
  labels: labelsProp,
  className,
  ...props
}: LaptopFilmProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const { rootRef, screenRef, timeRef, deckRef, insideRef, ...film } =
    useLaptopFilm({
      count: chapters.length,
      chapterDuration,
      autoPlay,
      onChapterChange,
      onEnter: enter ? enter.onEnter : undefined,
      href: enter ? enter.href : undefined,
      enterKey: enter ? enter.keyboard !== false : false,
    })
  const current = chapters[film.chapter]
  const note = enter ? (enter.note === undefined ? "Press Enter" : enter.note) : null

  const cap = (
    <svg
      viewBox="783 25 156 60"
      fill="none"
      overflow="visible"
      aria-hidden="true"
      className="block w-full overflow-visible [&_path]:stroke-foreground [&_path]:[stroke-linecap:round] [&_path]:[stroke-linejoin:round] [&_path]:[stroke-width:3]"
    >
      <path d={ENTER_CAP} transform="translate(0 7)" className="fill-(--film-enter-side)" />
      <g
        data-slot="laptop-film-enter-top"
        className="transition-transform duration-120 ease-out group-hover/enter:translate-y-0.5 group-active/enter:translate-y-[6.5px] group-data-[down]/enter:translate-y-[6.5px]"
      >
        <path data-slot="laptop-film-enter-cap" d={ENTER_CAP} className="fill-warning group-hover/enter:fill-[color-mix(in_oklab,var(--warning)_80%,white)]" />
        <text x="808" y="59.5" className="fill-warning-foreground text-[22px] font-extrabold tracking-[-0.02em]">
          Enter
        </text>
        <path d="M899 43 V53 H879 M885.5 46.5 L879 53 L885.5 59.5" className="fill-none" />
      </g>
    </svg>
  )
  const capClass =
    "group/enter absolute top-[16.667%] left-[78.3%] w-[15.6%] rounded-[10px] [-webkit-tap-highlight-color:transparent] after:absolute after:inset-[-8px_-6px_-10px] after:content-[''] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-ring"

  return (
    <div
      ref={rootRef}
      data-slot="laptop-film"
      data-paused={!film.playing || undefined}
      data-live={film.inView || undefined}
      data-aside={aside ? "" : undefined}
      className={cn(
        "group/film flex w-full flex-col items-center gap-3.5 [--film-deck:color-mix(in_oklab,var(--warning)_16%,var(--card))] [--film-enter-side:color-mix(in_oklab,var(--warning)_70%,black)] [--film-key:color-mix(in_oklab,var(--foreground)_88%,var(--card))] [--film-shell:var(--foreground)] [--film-track:color-mix(in_oklab,var(--foreground)_80%,var(--card))] data-[aside]:pr-[10%]",
        className
      )}
      {...props}
    >
      <div data-slot="laptop-film-laptop" className="relative w-full">
        <div
          data-slot="laptop-film-monitor"
          data-hop=""
          className="relative z-[1] mx-auto w-[83.6%] rounded-[26px_28px_0_0/28px_26px_0_0] border-[3.5px] border-b-0 border-foreground bg-(--film-shell) px-[18px] pt-5 shadow-[9px_0_0_var(--foreground)] before:pointer-events-none before:absolute before:inset-[-9px_-8px_-1px_-10px] before:rotate-[-0.6deg] before:rounded-[30px_32px_0_0/32px_30px_0_0] before:border-2 before:border-b-0 before:border-foreground before:content-[''] after:absolute after:top-[7px] after:left-1/2 after:-ml-1 after:size-2 after:rounded-full after:border-2 after:border-(--film-key) after:bg-(--film-track) after:content-['']"
        >
          <div
            ref={screenRef}
            data-slot="laptop-film-screen"
            className="@container relative aspect-[16/10] overflow-hidden rounded-[10px] border-[3px] border-foreground bg-card"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 text-[1.75cqw] leading-[1.3] text-card-foreground group-data-[paused]/film:saturate-[0.85]"
            >
              <div
                data-slot="laptop-film-bar"
                className="flex h-[2.6em] items-center gap-[0.45em] border-b-2 border-foreground bg-muted px-[1em]"
              >
                <i className="size-[0.75em] rounded-full border-[1.5px] border-foreground bg-destructive" />
                <i className="size-[0.75em] rounded-full border-[1.5px] border-foreground bg-warning" />
                <i className="size-[0.75em] rounded-full border-[1.5px] border-foreground bg-success" />
                {current?.url && (
                  <span className="mx-auto rounded-full border-[1.5px] border-foreground bg-card px-[1.4em] py-[0.2em] text-[0.85em] font-semibold">
                    {current.url}
                  </span>
                )}
              </div>
              <div
                key={film.take}
                data-slot="laptop-film-chapter"
                className="absolute inset-[2.6em_0_0] overflow-hidden bg-card group-data-[paused]/film:[&_*]:[animation-play-state:paused] motion-reduce:[&_*]:animate-none"
              >
                {current?.content}
              </div>
            </div>
            {film.paused && (
              <button
                type="button"
                aria-label={labels.play}
                onClick={film.toggle}
                className="absolute top-1/2 left-1/2 grid size-[74px] -translate-1/2 cursor-pointer place-items-center rounded-full border-[3px] border-foreground bg-warning pl-1 text-warning-foreground shadow-[5px_5px_0_var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <PlayIcon aria-hidden="true" fill="currentColor" className="size-[30px]" />
              </button>
            )}
          </div>
          <div
            data-slot="laptop-film-controls"
            className="flex items-center gap-2.5 px-0.5 pt-2.5 pb-3 text-(--film-deck)"
          >
            <button
              type="button"
              aria-label={film.playing ? labels.pause : labels.play}
              onClick={film.toggle}
              className={control}
            >
              {film.playing ? (
                <PauseIcon aria-hidden="true" fill="currentColor" className="size-[15px]" />
              ) : (
                <PlayIcon aria-hidden="true" fill="currentColor" className="size-[15px]" />
              )}
            </button>
            <div className="flex min-w-0 flex-1 gap-[5px]">
              {chapters.map((c, i) => (
                <button
                  key={`${i}-${c.title}`}
                  type="button"
                  aria-label={labels.chapter(i + 1, c.title)}
                  aria-current={i === film.chapter ? "step" : undefined}
                  onClick={() => film.pick(i)}
                  className="h-6 flex-1 cursor-pointer rounded-full py-2 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                >
                  <span className="block h-2 overflow-hidden rounded-full border-[1.5px] border-(--film-deck) bg-(--film-track)">
                    <span
                      className={cn(
                        "block h-full",
                        i < film.chapter ? "bg-warning" : "bg-destructive"
                      )}
                      style={{
                        width:
                          i < film.chapter
                            ? "100%"
                            : i === film.chapter
                              ? "calc(var(--film-progress, 0) * 100%)"
                              : "0%",
                      }}
                    />
                  </span>
                </button>
              ))}
            </div>
            <span
              ref={timeRef}
              className="flex-none text-[12.5px] font-bold tabular-nums"
            >
              0:00 / {filmClock(film.total)}
            </span>
            <button
              type="button"
              aria-label={labels.restart}
              onClick={film.restart}
              className={control}
            >
              <RotateCcwIcon aria-hidden="true" className="size-[15px]" />
            </button>
          </div>
        </div>

        <div
          ref={deckRef}
          data-slot="laptop-film-deck"
          data-hop=""
          className="relative -mt-[0.6%] block w-full"
        >
          <svg viewBox="0 0 1000 150" fill="none" aria-hidden="true" className="block w-full">
            <path
              d="M84 6 L 916 6 L 996 112 L 990 134 Q 988 140 980 140 L 20 140 Q 12 140 10 134 L 4 112 Z"
              className="fill-foreground"
              transform="translate(10 8)"
            />
            <path
              d="M84 6 L 916 6 L 996 112 L 4 112 Z"
              className="fill-(--film-deck) stroke-foreground"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {KEYS.map((k) => (
              <rect
                key={`${k.x}-${k.y}`}
                data-slot="laptop-film-key"
                data-far={far(k.x + k.w / 2)}
                x={k.x}
                y={k.y}
                width={k.w}
                height={12}
                rx={4}
                className="fill-(--film-key) stroke-foreground"
                strokeWidth="2.5"
              />
            ))}
            <path
              d="M392 88 L 608 88 L 614 106 L 386 106 Z"
              className="fill-card stroke-foreground"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M4 112 L 996 112 L 990 134 Q 988 140 980 140 L 20 140 Q 12 140 10 134 Z"
              className="fill-card stroke-foreground"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path d="M440 112 C 446 121 554 121 560 112" className="stroke-foreground" strokeWidth="3" strokeLinecap="round" />
            <path
              d="M890 118 L 902 132 M 912 118 L 924 132 M 934 118 L 946 132"
              className="stroke-foreground"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.5"
            />
          </svg>
          {enter &&
            (enter.href ? (
              <a
                href={enter.href}
                data-slot="laptop-film-enter"
                data-down={film.down || undefined}
                aria-label={enter.label ?? "Enter"}
                onClick={film.onEnterClick}
                className={capClass}
              >
                {cap}
              </a>
            ) : (
              <button
                type="button"
                data-slot="laptop-film-enter"
                data-down={film.down || undefined}
                aria-label={enter.label ?? "Enter"}
                onClick={film.onEnterClick}
                className={cn(capClass, "cursor-pointer")}
              >
                {cap}
              </button>
            ))}
        </div>

        {aside && (
          <div
            data-slot="laptop-film-aside"
            className="absolute right-[-11%] bottom-[3%] z-[2] w-[11%]"
          >
            {aside}
          </div>
        )}
      </div>

      {note != null && (
        <p
          data-slot="laptop-film-note"
          className="-mt-2.5 mr-[13%] flex items-start gap-2 self-end text-[15px] font-bold text-foreground"
        >
          <span className="pt-3">{note}</span>
          <svg
            viewBox="0 0 34 34"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="w-[34px] flex-none"
          >
            <path d="M3 25 C 14 29 25 22 25 5 M 17.5 12 L 25 4 L 31 13" />
          </svg>
        </p>
      )}

      {enter && (
        <div
          ref={insideRef}
          popover="manual"
          role="status"
          data-slot="laptop-film-inside"
          className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none border-0 bg-foreground p-0"
        >
          <div className="flex h-full flex-col items-center justify-center gap-3.5 bg-card p-6 text-card-foreground">
            {enter.screen}
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {current
          ? `${film.chapter + 1}/${chapters.length}: ${current.caption ?? current.title}`
          : null}
      </p>
    </div>
  )
}
