"use client"

import * as React from "react"
import { CalendarIcon, CheckIcon, CopyIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { useNowInSeconds } from "@/ecommerce/lib/use-countdown"
import { PreviewHint } from "@/ecommerce/ui/preview"

import { DemoPage, stayOnPage } from "./shared"

const store = stores.food

type Offer = {
  code: string
  amount: string
  unit: string
  title: string
  terms: string
  /** Months after this one in which the offer ends (on its last day). */
  endsInMonth: number
}

const offers: Offer[] = [
  {
    code: "FIRSTBREW",
    amount: "15%",
    unit: "off",
    title: "Your first coffee subscription",
    terms: "Any bean, any grind, every two or four weeks. First delivery only.",
    endsInMonth: 0,
  },
  {
    code: "POUROVER",
    amount: "Free",
    unit: "dripper",
    title: "A Cone Dripper 02 with any 1 kg bag",
    terms: "Porcelain white, while stock lasts. One per order.",
    endsInMonth: 1,
  },
  {
    code: "PANTRY10",
    amount: "$10",
    unit: "off",
    title: "Pantry orders over $60",
    terms: "Oil, honey, granola and chocolate. Excludes coffee and gift cards.",
    endsInMonth: 2,
  },
]

const endDateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
})

/*
 * Demo expiry: the last day of this month or a later one, so the dates
 * always read as current. A store prints each code's real end date.
 */
function lastDayOfMonth(nowInSeconds: number, monthsAhead: number) {
  const now = new Date(nowInSeconds * 1000)
  return new Date(now.getFullYear(), now.getMonth() + monthsAhead + 1, 0)
}

function CopyCodeButton({
  code,
  onCopied,
}: {
  code: string
  onCopied: (code: string) => void
}) {
  const [copied, setCopied] = React.useState(false)
  const [token, setToken] = React.useState(0)

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied, token])

  return (
    <button
      type="button"
      data-slot="coupon-copy"
      data-copied={copied || undefined}
      aria-label={`Copy code ${code}`}
      className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors duration-150 outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      onClick={() => {
        // The clipboard can be refused (permissions, insecure origin). The
        // code stays printed and selectable beside the button either way.
        void navigator.clipboard?.writeText(code).catch(() => undefined)
        setCopied(true)
        setToken((current) => current + 1)
        onCopied(code)
      }}
    >
      <span aria-hidden className="relative size-4">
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
              <CheckIcon className="size-4" />
            ) : (
              <CopyIcon className="size-4" />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
      {/* Both labels share one cell, so the button never changes width. */}
      <span aria-hidden className="grid">
        <span
          className={
            copied ? "invisible [grid-area:1/1]" : "visible [grid-area:1/1]"
          }
        >
          Copy
        </span>
        <span
          className={
            copied ? "visible [grid-area:1/1]" : "invisible [grid-area:1/1]"
          }
        >
          Copied
        </span>
      </span>
    </button>
  )
}

function CouponCard({
  offer,
  now,
  onCopied,
}: {
  offer: Offer
  now: number | null
  onCopied: (code: string) => void
}) {
  const ends = now === null ? null : lastDayOfMonth(now, offer.endsInMonth)

  return (
    <li
      data-slot="coupon-card"
      className="relative flex min-h-48 overflow-hidden rounded-lg bg-background shadow-xs"
    >
      <div
        data-slot="coupon-card-stub"
        className="flex w-24 shrink-0 flex-col items-center justify-center bg-primary px-2 text-center text-primary-foreground sm:w-28"
      >
        <span className="font-serif text-4xl leading-none tracking-tight">
          {offer.amount}
        </span>
        <span className="mt-1.5 text-xs font-medium tracking-[0.16em] text-primary-foreground/75 uppercase">
          {offer.unit}
        </span>
      </div>
      {/* Ticket notches, cut in the section's own colour. */}
      <span
        aria-hidden
        className="absolute -top-2.5 left-24 size-5 -translate-x-1/2 rounded-full bg-muted sm:left-28"
      />
      <span
        aria-hidden
        className="absolute -bottom-2.5 left-24 size-5 -translate-x-1/2 rounded-full bg-muted sm:left-28"
      />

      <div className="flex min-w-0 flex-1 flex-col p-4 md:p-5">
        <h3 className="text-base leading-snug font-medium text-balance">
          <span className="sr-only">
            {offer.amount} {offer.unit}:{" "}
          </span>
          {offer.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-pretty text-muted-foreground">
          {offer.terms}
        </p>
        <div className="mt-auto flex items-center gap-2 pt-4">
          <code
            data-slot="coupon-code"
            className="flex h-10 min-w-0 flex-1 items-center rounded-md border border-dashed border-foreground/30 px-3 font-mono text-sm tracking-wider select-all"
          >
            {offer.code}
          </code>
          <CopyCodeButton code={offer.code} onCopied={onCopied} />
        </div>
        <p className="mt-2.5 flex h-4 items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarIcon aria-hidden className="size-3.5" />
          {ends ? (
            <time dateTime={ends.toISOString().slice(0, 10)}>
              Valid until {endDateFormat.format(ends)}
            </time>
          ) : null}
        </p>
      </div>
    </li>
  )
}

function CouponCards() {
  const now = useNowInSeconds()
  const [announcement, setAnnouncement] = React.useState("")

  return (
    <section
      data-slot="promo-tiles"
      aria-labelledby="coupon-cards-title"
      className="bg-muted"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-12">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <h2
            id="coupon-cards-title"
            className="font-serif text-3xl tracking-tight md:text-4xl"
          >
            Offers this season
          </h2>
          <p className="text-sm text-muted-foreground">
            Enter a code at checkout. One code per order.{" "}
            <a
              href="#"
              className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={stayOnPage}
            >
              Full terms
            </a>
          </p>
        </div>
        <ul className="mt-6 grid grid-cols-1 gap-4 md:mt-8 lg:grid-cols-3 lg:gap-5">
          {offers.map((offer) => (
            <CouponCard
              key={offer.code}
              offer={offer}
              now={now}
              onCopied={(code) =>
                setAnnouncement(`Code ${code} copied. Paste it at checkout.`)
              }
            />
          ))}
        </ul>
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
      links={["Coffee", "Tea & Matcha", "Brew Gear", "Pantry"]}
      below={
        <PreviewHint className="mt-6">
          Copy a code: the button confirms for two seconds and the code stays
          selectable if the clipboard is blocked.
        </PreviewHint>
      }
    >
      <CouponCards />
    </DemoPage>
  )
}
