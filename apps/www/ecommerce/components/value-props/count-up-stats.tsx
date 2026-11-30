"use client"

import * as React from "react"
import { animate, useInView, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { ease } from "@/ecommerce/lib/motion"

import { DemoPage } from "./demo-page"

const store = stores.tech

/* The rating is the real weighted average of the demo store's reviews. */
const reviewCount = store.products.reduce(
  (total, product) => total + product.rating.count,
  0
)
const averageRating =
  Math.round(
    (store.products.reduce(
      (total, product) => total + product.rating.average * product.rating.count,
      0
    ) /
      reviewCount) *
      10
  ) / 10

type Stat = {
  value: number
  decimals?: number
  suffix?: string
  label: string
}

const stats: Stat[] = [
  { value: 212480, label: "orders shipped since we opened in 2019" },
  {
    value: 96,
    suffix: "%",
    label: "of repairs back with their owner within ten working days",
  },
  {
    value: averageRating,
    decimals: 1,
    suffix: " / 5",
    label: `average rating from ${reviewCount.toLocaleString("en-US")} verified reviews`,
  },
  { value: 31, label: "countries we ship to, with duties paid upfront" },
]

const COUNT_SECONDS = 1.2

function format(value: number, decimals: number) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/*
 * Counts from zero to the figure once, the first time it is mostly in view.
 * The final figure is laid out invisibly underneath, so the counting digits
 * never change the width of anything, and it is what screen readers hear.
 */
function CountUp({ value, decimals = 0, suffix = "" }: Omit<Stat, "label">) {
  const ref = React.useRef<HTMLSpanElement | null>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reducedMotion = useReducedMotion()
  const [current, setCurrent] = React.useState(0)

  React.useEffect(() => {
    if (!inView || reducedMotion) return
    const controls = animate(0, value, {
      duration: COUNT_SECONDS,
      ease: ease.out,
      onUpdate: setCurrent,
    })
    return () => controls.stop()
  }, [inView, reducedMotion, value])

  // Reduced motion shows the final figure straight away.
  const shown = reducedMotion ? value : current
  const final = `${format(value, decimals)}${suffix}`

  return (
    <span
      ref={ref}
      data-slot="value-prop-figure"
      className="relative inline-block"
    >
      <span aria-hidden className="invisible">
        {final}
      </span>
      <span
        aria-hidden
        data-slot="value-prop-count"
        className="absolute inset-y-0 left-0 whitespace-nowrap"
      >
        {format(shown, decimals)}
        {suffix}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  )
}

function CountUpStatsValueProps() {
  return (
    <section
      data-slot="value-props"
      aria-labelledby="value-props-stats-title"
      className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:px-8 md:py-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16"
    >
      <div className="flex flex-col">
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          {store.name} in numbers
        </p>
        <h2
          id="value-props-stats-title"
          className="mt-2 text-2xl font-semibold tracking-tight text-balance md:text-3xl"
        >
          Built to last, and we keep count
        </h2>
        <p className="mt-3 max-w-sm text-sm text-muted-foreground md:text-base">
          Every order, repair and review is logged, so these are counts, not
          estimates.
        </p>
        {/* Where the figures come from, stated plainly next to them. */}
        <p className="mt-4 max-w-sm text-sm text-muted-foreground lg:mt-auto">
          Orders and repairs from our own records, January 2019 to October 2026.
          Ratings from verified buyers on this site.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-6 md:gap-x-10 md:gap-y-8">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-2 border-t pt-4">
            <dt className="order-2 max-w-60 text-sm text-muted-foreground">
              {stat.label}
            </dt>
            <dd className="order-1 text-3xl font-semibold tracking-tight tabular-nums md:text-5xl">
              <CountUp
                value={stat.value}
                decimals={stat.decimals}
                suffix={stat.suffix}
              />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="The figures count up once, when they first come into view."
    >
      <CountUpStatsValueProps />
    </DemoPage>
  )
}
