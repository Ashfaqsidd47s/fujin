"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"
import { rollingDeadline, useCountdown } from "@/ecommerce/lib/use-countdown"

import { DemoPage } from "./demo-page"

const CODE = "AUTUMN20"

/* One two-digit unit. Each digit rolls up when it changes. */
function CountdownUnit({
  value,
  label,
}: {
  value: number | null
  label: string
}) {
  const digits =
    value === null ? ["–", "–"] : [...String(value).padStart(2, "0")]

  return (
    <span className="flex items-baseline gap-0.5">
      <span aria-hidden className="flex font-medium tabular-nums">
        {digits.map((digit, position) => (
          <span
            key={position}
            className="relative inline-block h-[1.25em] w-[1ch] overflow-hidden"
          >
            <AnimatePresence initial={false}>
              <motion.span
                key={digit}
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "-100%" }}
                transition={{ duration: duration.slow, ease: ease.out }}
                className="absolute inset-0 text-center leading-[1.25]"
              >
                {digit}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </span>
      <span aria-hidden className="text-xs text-primary-foreground/70">
        {label}
      </span>
    </span>
  )
}

function CopyCodeButton() {
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  return (
    <button
      type="button"
      className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-primary-foreground/50 px-3 font-mono text-xs transition-colors outline-none hover:border-primary-foreground hover:bg-primary-foreground/10 focus-visible:ring-2 focus-visible:ring-primary-foreground"
      onClick={() => {
        // The clipboard can be blocked (permissions, insecure origin). The
        // code is printed on the button either way, so failing is harmless.
        void navigator.clipboard?.writeText(CODE).catch(() => undefined)
        setCopied(true)
      }}
    >
      <span className="sr-only">Copy discount code </span>
      {CODE}
      <span aria-hidden className="relative size-3.5">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={copied ? "copied" : "copy"}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ duration: duration.fast, ease: ease.out }}
            className="absolute inset-0"
          >
            {copied ? (
              <CheckIcon className="size-3.5" />
            ) : (
              <CopyIcon className="size-3.5" />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
      <span role="status" className="sr-only">
        {copied ? "Code copied" : null}
      </span>
    </button>
  )
}

function CountdownAnnouncementBar({ onDismiss }: { onDismiss: () => void }) {
  // Demo deadline: the end of the current 72-hour window, so it never hits
  // zero. A store passes its campaign's real end date.
  const countdown = useCountdown((now) => rollingDeadline(now, 72))

  return (
    <section
      data-slot="announcement-bar"
      aria-label="Sale announcement"
      className="bg-primary text-primary-foreground"
    >
      <div className="relative mx-auto flex min-h-11 max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-1.5 px-12 py-2 text-sm">
        <p className="font-medium">The autumn sale ends in</p>
        {/*
         * One readable sentence for screen readers, with no live region:
         * announcing every second would be unusable.
         */}
        <p className="sr-only">
          {countdown
            ? `${countdown.days} days, ${countdown.hours} hours and ${countdown.minutes} minutes`
            : null}
        </p>
        <div className="flex items-baseline gap-3">
          <CountdownUnit value={countdown?.days ?? null} label="d" />
          <CountdownUnit value={countdown?.hours ?? null} label="h" />
          <CountdownUnit value={countdown?.minutes ?? null} label="m" />
          <CountdownUnit value={countdown?.seconds ?? null} label="s" />
        </div>
        <CopyCodeButton />
        <button
          type="button"
          aria-label="Dismiss announcement"
          className="absolute top-1.5 right-2 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-primary-foreground/70 transition-colors outline-none hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary-foreground"
          onClick={onDismiss}
        >
          <XIcon aria-hidden className="size-4" />
        </button>
      </div>
    </section>
  )
}

export default function Preview() {
  const [open, setOpen] = React.useState(true)

  return (
    <DemoPage hint="Copy the code, then dismiss the bar: the page closes up smoothly instead of jumping.">
      {/* Collapsing the height moves the page up gradually when dismissed. */}
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="bar"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: duration.slow, ease: ease.inOut }}
            className="overflow-hidden"
          >
            <CountdownAnnouncementBar onDismiss={() => setOpen(false)} />
          </motion.div>
        ) : null}
      </AnimatePresence>
      {open ? null : (
        <button
          type="button"
          className="mx-auto mt-4 block cursor-pointer rounded-md border px-3 py-1.5 text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => setOpen(true)}
        >
          Show the bar again
        </button>
      )}
    </DemoPage>
  )
}
