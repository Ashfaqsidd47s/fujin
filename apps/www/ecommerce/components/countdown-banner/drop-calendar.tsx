"use client"

import * as React from "react"
import { ArrowRightIcon, BellIcon, CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type {
  Product,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import {
  getCountdown,
  useNowInSeconds,
  type Countdown,
} from "@/ecommerce/lib/use-countdown"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"

import {
  DemoPage,
  formatEndDate,
  formatShortDate,
  nextSlot,
  RollingDigits,
  spokenCountdown,
} from "./shared"

const store = stores.tech

function product(id: string): Product {
  const found = store.products.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Missing demo product ${id}`)
  return found
}

type Release = {
  id: string
  product: Product
  image: StoreImageData
  title: string
  kind: string
  note: string
}

/* One release a week, in this order. */
const releases: Release[] = [
  {
    id: "w1-field-watch",
    product: product("tech-w1-watch"),
    image: product("tech-w1-watch").images[0]!,
    title: "W1 Field Watch",
    kind: "General release",
    note: "The titanium GPS watch leaves pre-order: a first run of 300, each with offline maps already loaded.",
  },
  {
    id: "h1-sage",
    product: product("tech-h1-headphones"),
    image: store.lifestyle[5]!,
    title: "H1 Wireless Headphones in Sage",
    kind: "New colour",
    note: "The same aluminium shell and 30-hour battery, anodised a soft grey-green.",
  },
  {
    id: "k65-silent",
    product: product("tech-k65-keyboard"),
    image: product("tech-k65-keyboard").images[0]!,
    title: "K65 Keyboard, silent linear",
    kind: "Restock",
    note: "The quiet switch option returns, in ANSI and ISO layouts.",
  },
  {
    id: "cell-oak",
    product: product("tech-cell-power-bank"),
    image: product("tech-cell-power-bank").images[0]!,
    title: "Cell 10K Power Bank in oak",
    kind: "Numbered run",
    note: "A second run of 500 oak-grain shells, each numbered on the end cap.",
  },
]

const WEEK = 7 * 24 * 3600
/* A release stays on the calendar as "On sale now" for two hours. */
const LIVE_FOR = 2 * 3600

/*
 * Demo schedule: every Thursday at 17:00 UTC (the Unix epoch was a
 * Thursday, so a 168-hour period lands on Thursdays). A store would list
 * fixed dates from its release metafields instead.
 */
function releaseTimes(now: number) {
  const first = nextSlot(now - LIVE_FOR, 168, 17)
  return releases.map((_, index) => first + index * WEEK)
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Reminders = {
  email: string | null
  ids: Set<string>
  set: (release: Release, email?: string) => void
  cancel: (release: Release) => void
}

/*
 * "Remind me" asks for an email the first time only; after that it sets or
 * cancels a reminder in one press. The trigger stays the same element in
 * every state, so focus never falls back to the page.
 */
function RemindButton({
  release,
  time,
  reminders,
  size = "default",
}: {
  release: Release
  time: number | null
  reminders: Reminders
  size?: "default" | "small"
}) {
  const [open, setOpen] = React.useState(false)
  const [value, setValue] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const isSet = reminders.ids.has(release.id)
  const inputId = React.useId()
  const errorId = React.useId()

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const email = value.trim()
    if (!EMAIL.test(email)) {
      setError(
        email
          ? "Enter an email address like name@example.com."
          : "Enter your email address."
      )
      return
    }
    setError(null)
    reminders.set(release, email)
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        // With an email on file, the button toggles the reminder directly.
        if (next && (isSet || reminders.email)) {
          if (isSet) reminders.cancel(release)
          else reminders.set(release)
          return
        }
        setOpen(next)
      }}
    >
      <PopoverTrigger
        data-slot="drop-calendar-remind"
        data-state={isSet ? "set" : "unset"}
        aria-label={
          isSet
            ? `Reminder set for ${release.title}. Press to cancel.`
            : `Remind me about ${release.title}`
        }
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-4",
          size === "default"
            ? "h-10 px-4 text-sm"
            : // Icon only on phones, so the title keeps the width it needs.
              "size-9 text-xs sm:h-8 sm:w-auto sm:px-3",
          isSet
            ? "border border-border bg-background text-foreground hover:bg-accent"
            : size === "default"
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "border border-border bg-background text-foreground hover:bg-accent"
        )}
      >
        <span aria-hidden className="relative size-4">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={isSet ? "set" : "unset"}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: duration.fast, ease: ease.out }}
              className="absolute inset-0"
            >
              {isSet ? <CheckIcon /> : <BellIcon />}
            </motion.span>
          </AnimatePresence>
        </span>
        <span
          aria-hidden
          className={size === "small" ? "hidden sm:inline" : undefined}
        >
          {isSet ? "Reminder set" : "Remind me"}
        </span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80" showClose>
        <form noValidate onSubmit={submit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1 pr-6">
            <PopoverTitle>Remind me about {release.title}</PopoverTitle>
            <PopoverDescription>
              One email, fifteen minutes before it goes live
              {time === null ? "" : ` on ${formatShortDate(time)}`}. Nothing
              else.
            </PopoverDescription>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={inputId} className="text-sm font-medium">
              Email
            </label>
            <input
              id={inputId}
              type="email"
              autoComplete="email"
              inputMode="email"
              value={value}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => {
                setValue(event.target.value)
                if (error) setError(null)
              }}
              placeholder="name@example.com"
              className="h-10 w-full rounded-md border border-input bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive md:text-sm dark:bg-input/30"
            />
            {error ? (
              <p id={errorId} className="text-xs text-destructive">
                {error}
              </p>
            ) : null}
          </div>
          <button
            type="submit"
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
          >
            Set reminder
          </button>
        </form>
      </PopoverContent>
    </Popover>
  )
}

function ShopReleaseLink({ release }: { release: Release }) {
  return (
    <a
      href="#"
      data-slot="drop-calendar-shop"
      aria-label={`Shop the release: ${release.title}`}
      className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      onClick={(event) => event.preventDefault()}
    >
      Shop the release
      <ArrowRightIcon aria-hidden className="size-4" />
    </a>
  )
}

/* "2d 14h 09m 33s" in fixed-width cells. */
function CompactTimer({
  countdown,
  time,
}: {
  countdown: Countdown | null
  time: number | null
}) {
  const units = [
    { label: "d", value: countdown?.days ?? null },
    { label: "h", value: countdown?.hours ?? null },
    { label: "m", value: countdown?.minutes ?? null },
    { label: "s", value: countdown?.seconds ?? null },
  ]
  return (
    <div
      role="timer"
      data-slot="drop-calendar-timer"
      aria-label={
        time === null
          ? "Time until release"
          : `Goes live ${formatEndDate(time)}`
      }
      className="flex items-baseline gap-3 text-white"
    >
      <span className="sr-only">{spokenCountdown(countdown)}</span>
      {units.map((unit) => (
        <span key={unit.label} className="flex items-baseline gap-0.5">
          <RollingDigits
            value={unit.value}
            className="text-3xl font-light tracking-tight md:text-4xl"
          />
          <span aria-hidden className="text-sm text-white/75">
            {unit.label}
          </span>
        </span>
      ))}
    </div>
  )
}

function NextRelease({
  release,
  time,
  now,
  reminders,
}: {
  release: Release
  time: number | null
  now: number | null
  reminders: Reminders
}) {
  const countdown =
    time === null || now === null ? null : getCountdown(time, now)
  const live = countdown?.total === 0

  return (
    <article
      data-slot="drop-calendar-next"
      data-state={live ? "live" : "upcoming"}
      aria-labelledby={`release-${release.id}`}
      className="flex flex-col"
    >
      <div className="relative overflow-hidden rounded-lg bg-muted">
        <StoreImage
          image={release.image}
          ratio={3 / 2}
          sizes="(min-width: 1024px) 40vw, 100vw"
          maxWidth={1080}
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black/70 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 flex min-h-20 items-end p-4 md:p-5">
          <AnimatePresence mode="wait" initial={false}>
            {live ? (
              <motion.p
                key="live"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.slow, ease: ease.out }}
                className="flex items-center gap-2 text-2xl font-light text-white md:text-3xl"
              >
                <span aria-hidden className="size-2.5 rounded-full bg-white" />
                On sale now
              </motion.p>
            ) : (
              <motion.div
                key="upcoming"
                exit={{ opacity: 0 }}
                transition={{ duration: duration.fast, ease: ease.in }}
                className="flex flex-col gap-1"
              >
                <span className="text-xs font-medium tracking-[0.16em] text-white/80 uppercase">
                  Next release in
                </span>
                <CompactTimer countdown={countdown} time={time} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <p className="h-5 text-sm text-muted-foreground tabular-nums">
            {time === null ? null : formatShortDate(time)}
          </p>
          <h3
            id={`release-${release.id}`}
            className="mt-1 text-xl font-semibold tracking-tight"
          >
            {release.title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {release.kind} ·{" "}
            <Price price={release.product.price} className="text-foreground" />
          </p>
        </div>
        {live ? (
          <ShopReleaseLink release={release} />
        ) : (
          <RemindButton release={release} time={time} reminders={reminders} />
        )}
      </div>
      <p className="mt-3 max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground">
        {release.note}
      </p>
    </article>
  )
}

const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "2-digit" })
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short" })
const weekdayTimeFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
})

function LaterRelease({
  release,
  time,
  reminders,
}: {
  release: Release
  time: number | null
  reminders: Reminders
}) {
  const date = time === null ? null : new Date(time * 1000)
  return (
    <li
      data-slot="drop-calendar-item"
      className="flex items-center gap-4 border-t py-4 first:border-t-0 first:pt-0 md:gap-5"
    >
      {/* The date block is decoration; the full date is in the time element. */}
      <div aria-hidden className="flex w-12 shrink-0 flex-col items-center">
        <span className="text-2xl leading-none font-semibold tabular-nums">
          {date ? dayFormat.format(date) : "–"}
        </span>
        <span className="mt-1 text-xs text-muted-foreground uppercase">
          {date ? monthFormat.format(date) : "–"}
        </span>
      </div>
      <div className="size-16 shrink-0 overflow-hidden rounded-md bg-muted">
        <StoreImage
          image={release.image}
          ratio={1}
          sizes="64px"
          maxWidth={320}
          alt=""
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">
          {release.kind}
          {date && time !== null ? (
            <>
              {" · "}
              <time dateTime={date.toISOString()}>
                <span className="sr-only">{formatEndDate(time)}</span>
                <span aria-hidden>{weekdayTimeFormat.format(date)}</span>
              </time>
            </>
          ) : null}
        </p>
        <h4 className="mt-0.5 text-sm font-medium text-pretty md:text-base">
          {release.title}
        </h4>
        <p className="mt-0.5 hidden text-sm text-muted-foreground sm:block">
          <Price price={release.product.price} />
        </p>
      </div>
      <RemindButton
        release={release}
        time={time}
        reminders={reminders}
        size="small"
      />
    </li>
  )
}

function DropCalendar() {
  const now = useNowInSeconds()
  const times = now === null ? null : releaseTimes(now)
  const [email, setEmail] = React.useState<string | null>(null)
  const [ids, setIds] = React.useState<Set<string>>(() => new Set())
  const [announcement, setAnnouncement] = React.useState("")

  const reminders: Reminders = {
    email,
    ids,
    set: (release, newEmail) => {
      const address = newEmail ?? email
      if (newEmail) setEmail(newEmail)
      setIds((current) => new Set(current).add(release.id))
      setAnnouncement(
        `Reminder set. We will email ${address} fifteen minutes before ${release.title} goes live.`
      )
    },
    cancel: (release) => {
      setIds((current) => {
        const next = new Set(current)
        next.delete(release.id)
        return next
      })
      setAnnouncement(`Reminder for ${release.title} cancelled.`)
    },
  }

  const [next, ...later] = releases

  return (
    <section
      data-slot="drop-calendar"
      aria-labelledby="drop-calendar-title"
      className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Release calendar
          </p>
          <h2
            id="drop-calendar-title"
            className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl"
          >
            Coming to Halvard
          </h2>
        </div>
        <p className="max-w-sm text-sm text-pretty text-muted-foreground">
          A new release every Thursday, in small runs. Times are shown in your
          time zone.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
        <NextRelease
          release={next!}
          time={times?.[0] ?? null}
          now={now}
          reminders={reminders}
        />
        <div>
          <h3 className="text-sm font-medium">Coming up</h3>
          <ol className="mt-4 border-t pt-4">
            {later.map((release, index) => (
              <LaterRelease
                key={release.id}
                release={release}
                time={times?.[index + 1] ?? null}
                reminders={reminders}
              />
            ))}
          </ol>
        </div>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Headphones", "Earbuds & Speakers", "Keyboards", "Releases"]}
      below={
        <PreviewHint>
          Press Remind me: the first time asks for an email, after that it sets
          and cancels in one press.
        </PreviewHint>
      }
    >
      <DropCalendar />
    </DemoPage>
  )
}
