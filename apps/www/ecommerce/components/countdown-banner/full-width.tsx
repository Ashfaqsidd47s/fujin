"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import {
  getCountdown,
  rollingDeadline,
  useNowInSeconds,
} from "@/ecommerce/lib/use-countdown"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  DemoPage,
  formatEndDate,
  RollingDigits,
  spokenCountdown,
} from "./shared"

const store = stores.fashion
const image = store.heroes[2]!

/* Calls to action would leave the preview, so they stay on the page. */
function BannerLink({
  variant = "solid",
  className,
  ...props
}: React.ComponentProps<"a"> & { variant?: "solid" | "outline" }) {
  return (
    <a
      data-slot="countdown-banner-action"
      href="#"
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-md px-6 text-sm font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950",
        variant === "solid"
          ? "bg-white text-neutral-950 hover:bg-white/85"
          : "border border-white/70 text-white hover:border-white hover:bg-white/10",
        className
      )}
      onClick={(event) => event.preventDefault()}
      {...props}
    />
  )
}

const stateMotion = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.slow, ease: ease.out },
  },
  exit: {
    opacity: 0,
    transition: { duration: duration.fast, ease: ease.in },
  },
}

function FullWidthCountdownBanner({
  deadlineOverride,
}: {
  /** Preview only: an earlier deadline, to show what happens at zero. */
  deadlineOverride: number | null
}) {
  const now = useNowInSeconds()
  // Demo deadline: the end of the current 72-hour window. A store passes the
  // campaign's fixed end date, the same for every visitor; a timer that
  // restarts per visit is a fake deadline.
  const deadline =
    deadlineOverride ?? (now === null ? null : rollingDeadline(now, 72))
  const countdown =
    now === null || deadline === null ? null : getCountdown(deadline, now)
  const ended = countdown?.total === 0

  const units = [
    { label: "Days", value: countdown?.days ?? null },
    { label: "Hours", value: countdown?.hours ?? null },
    { label: "Minutes", value: countdown?.minutes ?? null },
    { label: "Seconds", value: countdown?.seconds ?? null },
  ]

  return (
    <section
      data-slot="countdown-banner"
      data-state={ended ? "ended" : "running"}
      aria-labelledby="countdown-banner-title"
      className="relative isolate flex h-[34rem] overflow-hidden bg-neutral-900 text-white md:h-[30rem]"
    >
      <StoreImage
        image={image}
        alt=""
        sizes="100vw"
        className="absolute inset-0 -z-10 object-[50%_30%]"
      />
      {/* An even wash: the timer sits mid-image, where the light varies. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-black/45" />

      <div
        data-slot="countdown-banner-content"
        className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center px-5 text-center"
      >
        <AnimatePresence mode="wait" initial={false}>
          {ended ? (
            <motion.div
              key="ended"
              {...stateMotion}
              className="flex flex-col items-center"
            >
              <p className="text-xs font-medium tracking-[0.2em] text-white/80 uppercase">
                Archive sale · Closed
              </p>
              <h2
                id="countdown-banner-title"
                className="mt-4 font-serif text-4xl leading-[1.05] tracking-tight text-balance md:text-6xl"
              >
                The archive sale has ended
              </h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-pretty text-white/85">
                Thank you to everyone who came. New pieces arrive every
                Thursday, and members hear about the next sale a day early.
              </p>
              <div className="mt-8 grid w-full gap-3 sm:flex sm:w-auto">
                <BannerLink>Shop new arrivals</BannerLink>
                <BannerLink variant="outline">Become a member</BannerLink>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="running"
              {...stateMotion}
              className="flex w-full flex-col items-center"
            >
              <p className="text-xs font-medium tracking-[0.2em] text-white/80 uppercase">
                Archive sale · Final days
              </p>
              <h2
                id="countdown-banner-title"
                className="mt-4 font-serif text-4xl leading-[1.05] tracking-tight text-balance md:text-6xl"
              >
                Up to 40% off past seasons
              </h2>

              {/*
               * role="timer" is a live region that is off by default: the
               * time is read when the shopper reaches it, never pushed at
               * them every second. The name carries the real end date.
               */}
              <div
                role="timer"
                data-slot="countdown-banner-timer"
                aria-label={
                  deadline === null
                    ? "Time left in the sale"
                    : `Sale ends ${formatEndDate(deadline)}`
                }
                className="mt-8 flex items-start justify-center gap-4 sm:gap-3 md:mt-10"
              >
                <span className="sr-only">{spokenCountdown(countdown)}</span>
                {units.map((unit, index) => (
                  <React.Fragment key={unit.label}>
                    {index > 0 ? (
                      <span
                        aria-hidden
                        className="hidden text-5xl leading-[1.1] font-light text-white/40 sm:block md:text-7xl"
                      >
                        :
                      </span>
                    ) : null}
                    <span className="flex min-w-[4.25rem] flex-col items-center md:min-w-[6rem]">
                      <RollingDigits
                        value={unit.value}
                        className="text-[2.75rem] font-light tracking-tight md:text-7xl"
                      />
                      <span
                        aria-hidden
                        className="mt-2 text-[0.6875rem] tracking-[0.18em] text-white/75 uppercase"
                      >
                        {unit.label}
                      </span>
                    </span>
                  </React.Fragment>
                ))}
              </div>

              <div className="mt-9 grid w-full gap-3 sm:flex sm:w-auto">
                <BannerLink>Shop the sale</BannerLink>
              </div>
              <p className="mt-4 h-5 text-sm text-white/75">
                {deadline === null ? null : `Ends ${formatEndDate(deadline)}`}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Announced once, when the sale closes while the page is open. */}
      <p role="status" className="sr-only">
        {ended ? "The archive sale has ended." : null}
      </p>
    </section>
  )
}

export default function Preview() {
  const [deadlineOverride, setDeadlineOverride] = React.useState<number | null>(
    null
  )

  return (
    <DemoPage
      store={store}
      links={["New in", "Outerwear", "Knitwear", "Archive sale", "Journal"]}
      below={
        <div className="mx-auto mt-6 flex max-w-7xl flex-wrap items-center justify-center gap-3 px-4">
          <PreviewHint className="mx-0">
            Preview control: jump to the final seconds to see the end state.
          </PreviewHint>
          <button
            type="button"
            data-slot="countdown-banner-simulate"
            className="inline-flex h-8 cursor-pointer items-center rounded-full border px-3.5 text-xs font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() =>
              setDeadlineOverride((current) =>
                current === null ? Math.floor(Date.now() / 1000) + 5 : null
              )
            }
          >
            {deadlineOverride === null
              ? "Skip to the last 5 seconds"
              : "Restart the sale"}
          </button>
        </div>
      }
    >
      <FullWidthCountdownBanner deadlineOverride={deadlineOverride} />
    </DemoPage>
  )
}
