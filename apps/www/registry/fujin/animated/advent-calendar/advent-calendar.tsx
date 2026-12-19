"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import {
  ArrowUpRightIcon,
  CalendarDaysIcon,
  GiftIcon,
  LockIcon,
  XIcon,
} from "lucide-react"

import {
  ADVENT_DAYS,
  adventCalendar,
  printDelay,
  splitDuration,
  useNow,
  type AdventDay,
  type AdventEvent,
} from "@/registry/fujin/lib/advent-calendar/advent-days"
import {
  useAdventCalendar,
  type UseAdventCalendarOptions,
} from "@/registry/fujin/lib/advent-calendar/use-advent-calendar"
import { cn } from "@/registry/fujin/lib/utils"

export interface AdventCalendarLabels {
  close: string
  countdown: string
  allOpen: string
  today: string
  eve: string
  trigger: string
  view: string
}

const LABELS: AdventCalendarLabels = {
  close: "Close the advent calendar",
  countdown: "Next door opens in",
  allOpen: "Every door is open",
  today: "Today",
  eve: "Christmas Eve",
  trigger: "Advent calendar",
  view: "Open",
}

type Tone = NonNullable<AdventEvent["tone"]>

const TONE_DOT: Record<Tone, string> = {
  default: "bg-foreground",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
}

const TONE_CHIP: Record<Tone, string> = {
  default: "bg-foreground/10 text-foreground",
  info: "bg-info/15 text-info",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  destructive: "bg-destructive/15 text-destructive",
}

interface AdventContextValue {
  triggerRef: React.RefObject<HTMLButtonElement | null>
  year: number | null
  today: number | null
  label: string
  locale?: string
}

const AdventContext = React.createContext<AdventContextValue | null>(null)

function useAdventContext() {
  const context = React.useContext(AdventContext)
  if (!context) {
    throw new Error("AdventCalendarTrigger must be inside <AdventCalendar>.")
  }
  return context
}

/* The grid: 7 columns on wide screens, 4 on phones. Door 24 is the feature. */
const LAYOUT = {
  "--advent-wide": `"info info info d1 d2 d2 d3" "d4 d5 d6 d7 d8 d9 d10" "d11 d12 d13 d14 d14 d15 d16" "d17 d17 d18 d19 d24 d24 d24" "d20 d21 d22 d23 d24 d24 d24"`,
  "--advent-narrow": `"info info d1 d2" "d3 d4 d5 d6" "d7 d8 d9 d10" "d11 d12 d13 d14" "d15 d16 d17 d18" "d19 d20 d21 d22" "d23 d24 d24 d24"`,
  "--advent-rows-wide":
    "repeat(5, clamp(72px, calc((100dvh - 224px) / 5), 96px))",
  "--advent-rows-narrow":
    "repeat(7, clamp(48px, calc((100dvh - 250px) / 7), 62px))",
} as React.CSSProperties

const EVE_SPARKLES = [
  [18, 22, 0],
  [78, 16, 600],
  [88, 52, 1200],
  [12, 70, 300],
  [34, 84, 900],
  [64, 78, 1500],
  [52, 12, 1800],
  [26, 44, 2100],
] as const

/** Clamp an advent day (0-25) to a door that exists, for display. */
const shownDay = (today: number | null) =>
  Math.min(ADVENT_DAYS, Math.max(1, today ?? 1))

/** "Day 19 of 24", or what to say before and after advent. */
const dayStatus = (today: number | null, year: number | null) =>
  today === null
    ? year !== null
      ? String(year)
      : null
    : today === 0
      ? "Opens December 1"
      : today > ADVENT_DAYS
        ? "Every door is open"
        : `Day ${today} of ${ADVENT_DAYS}`

type AdventCalendarProps = UseAdventCalendarOptions & {
  /** The trigger: usually `<AdventCalendarTrigger />`. */
  children?: React.ReactNode
  /** Defaults to this year, or the year of `today` when it is a date. */
  year?: number
  /** Pin today (1-24, or a date) for previews; defaults to the real date. */
  today?: number | Date
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  /** Buttons shown before the close button, e.g. share or settings. */
  actions?: React.ReactNode
  /** What is behind each door. Opened doors swing open to show it. */
  events?: AdventEvent[]
  /** Called when an opened door (or today's) is chosen. */
  onDoorSelect?: (day: number) => void
  /**
   * Play the intro: the desk calendar flies to the middle, flips its pages
   * to today and pops, and the doors burst out of it.
   */
  intro?: boolean
  locale?: string
  /** Render the panel in the dark theme whatever the page uses. */
  dark?: boolean
  labels?: Partial<AdventCalendarLabels>
  className?: string
}

function AdventCalendar({
  children,
  year: yearProp,
  today: todayProp,
  eyebrow,
  title = "Advent Calendar",
  description = "A new door opens every day until Christmas Eve.",
  actions,
  events,
  onDoorSelect,
  intro = true,
  locale,
  dark = true,
  labels: labelsProp,
  className,
  ...options
}: AdventCalendarProps) {
  const labels = { ...LABELS, ...labelsProp }
  const calendar = useAdventCalendar(options)
  const { present, leaving, setOpen, triggerRef, backdropRef, popupRef } =
    calendar
  const { refuse, openDoors, pressDoor, doors, reducedMotion } = calendar

  const now = useNow(60_000)
  const state =
    now === null
      ? null
      : adventCalendar(now, { year: yearProp, today: todayProp })
  const byDay = new Map(events?.map((event) => [event.day, event]))

  const context = {
    triggerRef,
    year: state?.year ?? yearProp ?? null,
    today: state?.today ?? null,
    label: labels.trigger,
    locale,
  }

  const month = (date: Date) =>
    new Intl.DateTimeFormat(locale, { month: "long" }).format(date)
  const dates = state
    ? `${month(new Date(state.year, 11, 1))} 1–${ADVENT_DAYS}, ${state.year}`
    : null

  return (
    <AdventContext.Provider value={context}>
      <Dialog.Root open={present} onOpenChange={(next) => setOpen(next)}>
        {children}
        <Dialog.Portal>
          <Dialog.Backdrop
            ref={backdropRef}
            data-slot="advent-calendar-backdrop"
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[10px] backdrop-saturate-50 supports-[-webkit-touch-callout:none]:absolute"
          />
          <Dialog.Viewport
            data-slot="advent-calendar-viewport"
            className="fixed inset-0 z-50 flex overflow-y-auto overscroll-contain p-4 max-sm:p-2"
          >
            <Dialog.Popup
              ref={popupRef}
              data-slot="advent-calendar"
              data-leaving={leaving ? "" : undefined}
              className={cn(
                "relative m-auto w-full max-w-[1000px] p-2 text-foreground outline-none data-leaving:pointer-events-none max-sm:max-w-[440px] max-sm:p-1.5",
                dark && "dark",
                className
              )}
            >
              <div
                aria-hidden
                data-slot="advent-calendar-surface"
                className="pointer-events-none absolute inset-0 rounded-[calc(var(--radius)+14px)] bg-card shadow-[inset_0_1px_0_var(--border),0_30px_90px_-24px_rgb(0_0_0/0.75)]"
              />

              <header
                data-slot="advent-calendar-header"
                className="relative flex items-start justify-between gap-5 pt-2.5 pr-2.5 pb-5 pl-4 max-sm:gap-2 max-sm:px-2.5 max-sm:pt-1.5 max-sm:pb-3.5"
              >
                <div className="min-w-0">
                  <p
                    data-slot="advent-calendar-eyebrow"
                    className="mb-2.5 flex items-center gap-1.5 text-[13px] leading-tight font-medium text-muted-foreground max-sm:mb-1.5 max-sm:text-xs"
                  >
                    <CalendarDaysIcon
                      aria-hidden
                      className="size-3.5 max-[380px]:hidden"
                    />
                    {eyebrow ?? dates}
                  </p>
                  <Dialog.Title
                    data-slot="advent-calendar-title"
                    className="text-[28px] leading-[1.15] font-medium tracking-[-0.04em] text-balance max-sm:text-[21px]"
                  >
                    {title}
                  </Dialog.Title>
                  <Dialog.Description
                    data-slot="advent-calendar-description"
                    className="mt-1.5 max-w-[440px] text-sm leading-normal text-balance text-muted-foreground max-sm:mt-1 max-sm:text-[13px]"
                  >
                    {description}
                  </Dialog.Description>
                </div>
                <div
                  data-slot="advent-calendar-actions"
                  className="flex shrink-0 items-center gap-1.5"
                >
                  {actions}
                  <Dialog.Close
                    data-slot="advent-calendar-close"
                    aria-label={labels.close}
                    className="inline-flex size-9 items-center justify-center rounded-md bg-secondary text-foreground shadow-[inset_0_1px_0_var(--border)] transition-[background-color,scale] duration-150 outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-96"
                  >
                    <XIcon aria-hidden className="size-4" />
                  </Dialog.Close>
                </div>
              </header>

              <div data-slot="advent-calendar-well" className="relative p-1.5">
                <div
                  aria-hidden
                  data-slot="advent-calendar-well-surface"
                  className="pointer-events-none absolute inset-0 rounded-[calc(var(--radius)+6px)] bg-background shadow-[inset_0_1px_3px_rgb(0_0_0/0.5)]"
                />
                <div
                  data-slot="advent-calendar-grid"
                  style={LAYOUT}
                  className="relative grid grid-cols-7 grid-rows-(--advent-rows-wide) gap-1.5 perspective-[1600px] [grid-template-areas:var(--advent-wide)] max-sm:grid-cols-4 max-sm:grid-rows-(--advent-rows-narrow) max-sm:gap-[5px] max-sm:[grid-template-areas:var(--advent-narrow)]"
                >
                  <AdventCountdown
                    nextAt={state?.nextAt ?? null}
                    labels={labels}
                  />
                  {state?.days.map((day) => (
                    <AdventDoorTile
                      key={day.day}
                      day={day}
                      event={byDay.get(day.day)}
                      opened={openDoors.includes(day.day)}
                      labels={labels}
                      locale={locale}
                      burn={doors === "burn"}
                      onPress={pressDoor}
                      onSelect={onDoorSelect}
                      onRefuse={refuse}
                    />
                  ))}
                </div>
              </div>

              {intro && state && !reducedMotion ? (
                <div
                  aria-hidden
                  data-slot="advent-calendar-intro"
                  className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-1/2 opacity-0"
                >
                  <AdventDesk
                    date={new Date(state.year, 11, shownDay(state.today))}
                    locale={locale}
                    sheets={3}
                    className="w-44 max-sm:w-32"
                  />
                </div>
              ) : null}
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </AdventContext.Provider>
  )
}

/**
 * A little desk calendar: rings, a red month band and the day. The default
 * trigger, and the intro: it flies to the middle, flips its `sheets` (the
 * days before) over the rings to today, then pops.
 */
function AdventDesk({
  date,
  locale,
  sheets = 0,
  className,
}: {
  date: Date
  locale?: string
  /** Earlier pages stacked on top, for the intro to flip away. */
  sheets?: number
  className?: string
}) {
  const month = new Intl.DateTimeFormat(locale, { month: "short" })
    .format(date)
    .replace(".", "")
  const weekdays = new Intl.DateTimeFormat(locale, { weekday: "long" })
  const day = date.getDate()
  // The pages before today, first page on top.
  const pages = Array.from({ length: sheets }, (_, i) => {
    const page = new Date(date)
    page.setDate(day - sheets + i)
    return page
  })

  const face = (page: Date, slots: boolean) => (
    <>
      <span
        data-slot={slots ? "advent-calendar-desk-day" : undefined}
        className="text-[46cqw] leading-none font-medium tracking-[-0.06em] tabular-nums"
      >
        {page.getDate()}
      </span>
      <span
        data-slot={slots ? "advent-calendar-desk-weekday" : undefined}
        className="mt-[3cqw] text-[9cqw] leading-none font-medium text-muted-foreground"
      >
        {weekdays.format(page)}
      </span>
    </>
  )

  return (
    <span
      data-slot="advent-calendar-desk"
      aria-hidden
      className={cn(
        "@container relative block aspect-[10/11] w-28 text-card-foreground",
        className
      )}
    >
      <span className="absolute inset-x-[8%] top-[30%] -bottom-[6%] rounded-[30%] bg-black/40 blur-xl" />
      <span
        data-slot="advent-calendar-desk-card"
        className="absolute inset-x-0 top-[7%] bottom-0 flex flex-col overflow-hidden rounded-[14cqw] bg-card shadow-[inset_0_1px_0_var(--border),0_18px_40px_-14px_rgb(0_0_0/0.55)] ring-1 ring-border"
      >
        <span
          data-slot="advent-calendar-desk-band"
          className="relative z-10 flex h-[27%] shrink-0 items-center justify-center bg-destructive text-[12cqw] font-semibold tracking-[0.22em] text-destructive-foreground uppercase"
        >
          {month}
        </span>
        <span className="relative flex flex-1 flex-col items-center justify-center perspective-[700px]">
          {face(date, true)}
          {pages.map((page, i) => (
            <span
              key={page.getTime()}
              data-slot="advent-calendar-desk-sheet"
              style={{ zIndex: sheets - i }}
              className="absolute inset-0 flex origin-top flex-col items-center justify-center border-t bg-card backface-hidden"
            >
              {face(page, false)}
            </span>
          ))}
        </span>
      </span>
      {[24, 70].map((left) => (
        <span
          key={left}
          data-slot="advent-calendar-desk-ring"
          style={{ left: `${left}%` }}
          className="absolute top-0 z-10 h-[15%] w-[6%] rounded-full bg-linear-to-b from-muted-foreground to-muted-foreground/60 shadow-[0_1px_2px_rgb(0_0_0/0.4)]"
        />
      ))}
    </span>
  )
}

function AdventCountdown({
  nextAt,
  labels,
}: {
  nextAt: Date | null
  labels: AdventCalendarLabels
}) {
  const now = useNow(1000)
  const left = nextAt && now !== null ? nextAt.getTime() - now : null
  const parts = left === null ? null : splitDuration(left)
  const units = parts
    ? parts.days > 0
      ? ([
          [parts.days, "d"],
          [parts.hours, "h"],
          [parts.minutes, "m"],
        ] as const)
      : ([
          [parts.hours, "h"],
          [parts.minutes, "m"],
          [parts.seconds, "s"],
        ] as const)
    : null

  return (
    <div
      data-slot="advent-calendar-countdown"
      style={{ gridArea: "info" }}
      className="relative flex min-w-0 items-center justify-between gap-3 overflow-hidden rounded-lg bg-secondary pr-1 pl-4 shadow-[inset_0_1px_0_var(--border),0_2px_4px_rgb(0_0_0/0.18)] max-sm:pl-3"
    >
      <div className="flex min-w-0 flex-col gap-1.5 max-sm:gap-1">
        <span className="truncate text-[13px] leading-tight text-muted-foreground max-sm:text-xs">
          {units ? labels.countdown : labels.allOpen}
        </span>
        {units ? (
          <span
            role="timer"
            className="flex items-baseline gap-2 text-[13px] leading-none text-muted-foreground max-sm:gap-1.5"
          >
            {units.map(([value, unit]) => (
              <span key={unit} className="inline-flex items-baseline gap-0.5">
                <span className="text-[28px] font-medium tracking-[-0.03em] text-foreground tabular-nums max-sm:text-xl">
                  {String(value).padStart(2, "0")}
                </span>
                {unit}
              </span>
            ))}
          </span>
        ) : null}
      </div>
      <span
        aria-hidden
        className="mr-3 grid size-14 shrink-0 place-items-center rounded-xl bg-[radial-gradient(circle_at_50%_40%,color-mix(in_oklab,var(--foreground)_14%,transparent),transparent_70%)] text-foreground max-sm:hidden"
      >
        <GiftIcon className="size-7" strokeWidth={1.5} />
      </span>
    </div>
  )
}

function AdventDoorTile({
  day,
  event,
  opened,
  labels,
  locale,
  burn,
  onPress,
  onSelect,
  onRefuse,
}: {
  day: AdventDay
  event?: AdventEvent
  opened: boolean
  labels: AdventCalendarLabels
  locale?: string
  /** Opening burns the leaf away instead of swinging it. */
  burn: boolean
  onPress: (
    day: number,
    leaf: HTMLElement,
    from: { x: number; y: number } | null
  ) => void
  onSelect?: (day: number) => void
  onRefuse: (el: HTMLElement) => void
}) {
  const insideId = React.useId()
  const locked = day.state === "locked"
  const today = day.state === "today"
  const eve = day.day === ADVENT_DAYS
  const inside = !locked && !!event
  const open = inside && opened
  const tone = event?.tone ?? "default"

  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(
    day.date
  )
  const opens = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(day.date)

  const meta = today
    ? event?.time
      ? `${labels.today} · ${event.time}`
      : labels.today
    : eve && (locked || !event)
      ? labels.eve
      : weekday
  const label = locked
    ? `Day ${day.day}, opens ${opens}`
    : `Day ${day.day}${today ? `, ${labels.today.toLowerCase()}` : ""}${event ? `: ${event.title}` : ""}`

  return (
    <div
      data-slot="advent-calendar-door"
      data-state={day.state}
      data-day={day.day}
      data-open={open ? "" : undefined}
      data-print-delay={printDelay(day.distance)}
      style={{ gridArea: `d${day.day}` }}
      className={cn(
        "group/tile @container relative min-w-0 rounded-lg transform-3d max-sm:rounded-md",
        open && "z-10"
      )}
    >
      {inside ? (
        <div
          id={insideId}
          data-slot="advent-calendar-door-inside"
          inert={!open}
          className={cn(
            "absolute inset-0 flex flex-col justify-between gap-1 overflow-hidden rounded-[inherit] bg-background p-3 shadow-[inset_0_1px_4px_rgb(0_0_0/0.6)] transition-[visibility] max-sm:p-2",
            open ? "visible" : "invisible delay-700",
            // Over a burnt leaf (the door is 3D: by depth, not z-index),
            // letting clicks through to it; only the link is its own target.
            "group-has-[[data-burnt]]/tile:pointer-events-none group-has-[[data-burnt]]/tile:translate-z-px",
            eve && "@min-[240px]:p-5"
          )}
        >
          <div className="flex items-center justify-between gap-2 text-[11px] leading-none text-muted-foreground @max-[120px]:hidden">
            <span className="truncate tabular-nums">{event.time}</span>
            {event.tag ? (
              <span
                className={cn(
                  "shrink-0 rounded-full px-1.5 py-1 font-medium",
                  TONE_CHIP[tone]
                )}
              >
                {event.tag}
              </span>
            ) : null}
          </div>
          <div className="min-w-0">
            <p
              className={cn(
                "line-clamp-2 text-[13px] leading-tight font-medium @max-[120px]:text-[11px]",
                eve && "@min-[240px]:text-lg"
              )}
            >
              {event.title}
            </p>
            {event.description ? (
              <p className="mt-1 hidden text-xs leading-snug text-muted-foreground @min-[220px]:line-clamp-2">
                {event.description}
              </p>
            ) : null}
          </div>
          {event.href ? (
            <a
              href={event.href}
              className="pointer-events-auto -mx-1 inline-flex min-h-6 items-center gap-1 self-start rounded-sm px-1 text-xs font-medium underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="@max-[120px]:sr-only">{labels.view}</span>
              <ArrowUpRightIcon aria-hidden className="size-3" />
            </a>
          ) : null}
        </div>
      ) : null}

      <button
        type="button"
        data-slot="advent-calendar-door-leaf"
        aria-label={label}
        aria-disabled={locked || undefined}
        aria-expanded={inside ? open : undefined}
        aria-controls={inside ? insideId : undefined}
        onClick={(e) => {
          if (locked) return onRefuse(e.currentTarget)
          if (inside) {
            const leaf = e.currentTarget
            const box = leaf.getBoundingClientRect()
            // Where it was pressed catches first; keys light the middle.
            const from =
              e.detail > 0 && box.width > 0
                ? {
                    x: (e.clientX - box.left) / box.width,
                    y: (e.clientY - box.top) / box.height,
                  }
                : null
            onPress(day.day, leaf, from)
          }
          onSelect?.(day.day)
        }}
        className={cn(
          "group/door absolute inset-0 block origin-left rounded-[inherit] text-left outline-none transform-3d transition-[transform,scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
          locked ? "cursor-not-allowed" : "cursor-pointer in-data-ready:active:scale-97",
          open && !burn && "rotate-y-[-108deg]",
          // Burnt away: the parts go, the button (and its focus ring) stays.
          "*:transition-[opacity,filter] *:duration-300 data-burnt:*:opacity-0 data-instant:*:transition-none motion-reduce:*:transition-none"
        )}
      >
        <span
          aria-hidden
          data-slot="advent-calendar-door-back"
          className={cn(
            "absolute inset-0 rotate-y-180 rounded-[inherit] backface-hidden",
            open
              ? "bg-linear-to-l from-muted to-secondary"
              : "bg-linear-to-b from-foreground to-foreground/75"
          )}
        />
        <span
          aria-hidden
          data-slot="advent-calendar-door-face"
          className={cn(
            "absolute inset-0 overflow-hidden rounded-[inherit] shadow-[inset_0_1px_0_var(--border),0_2px_4px_rgb(0_0_0/0.18)] backface-hidden",
            day.state === "open" &&
              "bg-linear-to-b from-muted to-muted/55 group-hover/door:brightness-125",
            today && "bg-foreground group-hover/door:brightness-95",
            locked && "bg-linear-to-b from-muted/55 to-muted/25"
          )}
        >
          {eve ? (
            <span
              data-slot="advent-calendar-door-fx"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--foreground)_9%,transparent),transparent_65%)]"
            >
              {EVE_SPARKLES.map(([x, y, delay]) => (
                <span
                  key={`${x}-${y}`}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    animationDelay: `${delay}ms`,
                  }}
                  className="absolute size-[3px] rounded-full bg-foreground/60 shadow-[0_0_6px_var(--foreground)] motion-safe:animate-pulse"
                />
              ))}
            </span>
          ) : null}
        </span>
        <span
          data-slot="advent-calendar-door-content"
          className={cn(
            "absolute inset-0 flex flex-col justify-between px-3 pt-[11px] pb-2.5 backface-hidden max-sm:p-2",
            eve && "items-center justify-center gap-3 pb-3.5 max-sm:gap-1",
            today
              ? "text-background"
              : locked
                ? "text-muted-foreground"
                : "text-foreground"
          )}
        >
          <span className="flex items-start gap-1.5">
            <span
              data-slot="advent-calendar-door-number"
              className={cn(
                "leading-none font-medium tabular-nums",
                eve
                  ? "text-[88px] tracking-[-0.055em] max-sm:text-[30px]"
                  : "text-[22px] tracking-[-0.035em] max-sm:text-[17px]"
              )}
            >
              {day.day}
            </span>
            {event && !locked && !eve ? (
              <span
                data-slot="advent-calendar-door-dot"
                className={cn(
                  "mt-0.5 size-1.5 shrink-0 rounded-full",
                  today ? "bg-background" : TONE_DOT[tone]
                )}
              />
            ) : null}
          </span>
          <span
            className={cn(
              "flex min-w-0 flex-col gap-1 max-sm:hidden",
              eve && "items-center"
            )}
          >
            {event && !locked ? (
              <span
                data-slot="advent-calendar-door-title"
                className={cn(
                  "truncate text-[13px] leading-tight font-medium",
                  eve && "text-base"
                )}
              >
                {event.title}
              </span>
            ) : event && locked && !eve ? (
              <span className="h-2 w-[55%] rounded-full bg-muted-foreground/15" />
            ) : null}
            <span
              data-slot="advent-calendar-door-meta"
              className={cn(
                "truncate text-xs leading-none font-medium",
                eve && "text-[13px]",
                today ? "text-background/70" : "text-muted-foreground"
              )}
            >
              {meta}
            </span>
          </span>
          {locked ? (
            <LockIcon
              aria-hidden
              className="absolute right-2.5 bottom-[9px] size-3.5 opacity-70 transition-opacity group-hover/door:opacity-100 max-sm:right-1.5 max-sm:bottom-1.5 max-sm:size-3"
            />
          ) : (
            <ArrowUpRightIcon
              aria-hidden
              data-slot="advent-calendar-door-arrow"
              className={cn(
                "absolute top-2.5 right-2.5 size-3.5 transition-[opacity,translate] duration-200 max-sm:top-auto max-sm:right-1.5 max-sm:bottom-1.5 max-sm:size-3",
                eve && "top-4 right-4",
                today
                  ? "opacity-100"
                  : "-translate-x-[5px] translate-y-[5px] opacity-0 group-hover/door:translate-0 group-hover/door:opacity-100 group-focus-visible/door:translate-0 group-focus-visible/door:opacity-100"
              )}
            />
          )}
        </span>
      </button>
    </div>
  )
}

type AdventCalendarTriggerProps = Omit<Dialog.Trigger.Props, "ref"> & {
  /** A desk calendar with a caption (default), or a compact pill. */
  variant?: "desk" | "pill"
}

function AdventCalendarTrigger({
  variant = "desk",
  className,
  children,
  ...props
}: AdventCalendarTriggerProps) {
  const { triggerRef, today, year, label, locale } = useAdventContext()
  const status = dayStatus(today, year)

  const caption = (
    <span className="flex flex-col gap-0.5">
      <span className="text-sm leading-tight font-medium">{label}</span>
      {status ? (
        <span className="text-xs leading-tight text-muted-foreground">
          {status}
        </span>
      ) : null}
    </span>
  )

  return (
    <Dialog.Trigger
      ref={triggerRef}
      data-slot="advent-calendar-trigger"
      data-variant={variant}
      className={cn(
        // Hidden while open: the calendar flew out of it.
        "group/trigger outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-popup-open:opacity-0 data-popup-open:duration-100 motion-reduce:transition-none",
        variant === "desk"
          ? "inline-flex flex-col items-center gap-3 rounded-2xl p-3 text-center transition-opacity duration-300"
          : "inline-flex min-h-12 items-center gap-3 rounded-2xl border bg-card py-1.5 pr-4 pl-1.5 text-left text-card-foreground shadow-lg shadow-black/10 transition-[translate,scale,box-shadow,opacity] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xl active:scale-97",
        className
      )}
      {...props}
    >
      {children ??
        (variant === "desk" ? (
          <>
            <AdventDesk
              date={new Date(year ?? 2000, 11, shownDay(today))}
              locale={locale}
              className={cn(
                "transition-[translate,rotate,scale] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/trigger:-translate-y-1.5 group-hover/trigger:-rotate-3 group-active/trigger:scale-95 motion-reduce:transition-none",
                today === null && "invisible"
              )}
            />
            {caption}
          </>
        ) : (
          <>
            <span
              aria-hidden
              className="grid size-10 place-items-center rounded-xl bg-foreground text-background transition-transform duration-300 ease-out group-hover/trigger:-rotate-6"
            >
              <GiftIcon className="size-5" strokeWidth={1.75} />
            </span>
            {caption}
          </>
        ))}
    </Dialog.Trigger>
  )
}

export { AdventCalendar, AdventCalendarTrigger, AdventDesk }
export type { AdventCalendarProps, AdventCalendarTriggerProps }
export type { AdventEvent }
