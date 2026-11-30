"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { cn } from "@/lib/utils"

import { ComparisonImage, SideLabel, type ComparisonSide } from "./compare"
import { DemoPage } from "./demo-page"

const store = stores.tech
const lamp = store.products.find(
  (product) => product.handle === "arm-desk-lamp"
)

type Finish = {
  id: "white" | "sage"
  name: string
  swatch: string
  side: ComparisonSide
  /** What the photograph shows besides the colour, said plainly. */
  caption: string
}

/*
 * Two finishes of one lamp, photographed separately and on different
 * mounts. The caption says so, because the second photo differs in more
 * than colour.
 */
const finishes: Finish[] = lamp
  ? lamp.options[0]!.values.flatMap((value): Finish[] => {
      const image = lamp.images[value.imageIndex ?? 0]
      if (!image) return []
      const id = value.label === "Sage" ? "sage" : "white"
      return [
        {
          id,
          name: value.label,
          swatch: value.color ?? "transparent",
          side: {
            image,
            label: value.label,
            focus: id === "white" ? "86% 50%" : "50% 72%",
          },
          caption:
            id === "white"
              ? "White, shown on the desk clamp."
              : "Sage, shown on the weighted base.",
        },
      ]
    })
  : []

function FinishToggle() {
  const reducedMotion = useReducedMotion()
  const [current, setCurrent] = React.useState<Finish["id"]>("white")
  // The caption is announced only after the shopper switches.
  const [switched, setSwitched] = React.useState(false)
  const [added, setAdded] = React.useState(0)

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(0), 2400)
    return () => window.clearTimeout(timer)
  }, [added])

  const active = finishes.find((finish) => finish.id === current)
  if (!lamp || !active || finishes.length < 2) return null

  return (
    <section
      data-slot="before-after-section"
      aria-labelledby="finishes-title"
      className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 md:items-center md:gap-14 md:px-8 md:py-8"
    >
      <figure className="flex w-full flex-col gap-3 md:max-w-[24rem] md:justify-self-end">
        <div
          data-slot="before-after"
          className="relative aspect-[4/5] overflow-hidden rounded-lg bg-muted"
        >
          {/* Both photographs stay mounted and cross-fade, so switching
              back and forth is instant once each has loaded. */}
          {finishes.map((finish) => (
            <div
              key={finish.id}
              aria-hidden={finish.id !== current}
              className={cn(
                "ease-in-out-cubic absolute inset-0 transition-opacity duration-400",
                finish.id === current ? "opacity-100" : "opacity-0"
              )}
            >
              <ComparisonImage
                side={finish.side}
                sizes="(min-width: 768px) 384px, 100vw"
                priority={finish.id === "white"}
              />
              <SideLabel align="start">{finish.name}</SideLabel>
            </div>
          ))}
        </div>
        <figcaption
          aria-live={switched ? "polite" : "off"}
          className="text-center text-xs text-muted-foreground"
        >
          {active.caption}
        </figcaption>
      </figure>

      <div className="max-w-md">
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          {lamp.title}
        </p>
        <h2
          id="finishes-title"
          className="mt-3 font-serif text-3xl tracking-tight text-balance md:text-4xl"
        >
          White or Sage
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Steel arms, tension springs and a cast-aluminium shade that stays cool
          to the touch, in either finish. Switch between them to compare.
        </p>

        {/* A two-state switch: one pill slides between the two finishes. */}
        <div
          role="group"
          aria-label="Finish"
          data-slot="before-after-toggle"
          className="relative mt-6 inline-grid grid-cols-2 rounded-full border bg-muted p-1"
        >
          {finishes.map((finish) => {
            const selected = finish.id === current
            return (
              <button
                key={finish.id}
                type="button"
                aria-pressed={selected}
                className={cn(
                  "relative inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
                onClick={() => {
                  setCurrent(finish.id)
                  setSwitched(true)
                }}
              >
                {selected ? (
                  <motion.span
                    layoutId="finish-thumb"
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-background shadow-sm ring-1 ring-border"
                    transition={reducedMotion ? { duration: 0 } : spring.snappy}
                  />
                ) : null}
                <span
                  aria-hidden
                  className="relative size-3.5 rounded-full ring-1 ring-black/15"
                  style={{ backgroundColor: finish.swatch }}
                />
                <span className="relative">{finish.name}</span>
              </button>
            )
          })}
        </div>

        <p className="mt-5 border-l-2 pl-3 text-xs leading-relaxed text-muted-foreground">
          Two finishes photographed separately, the white on its desk clamp and
          the sage on its weighted base. A finish comparison, not a
          before-and-after.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Price price={lamp.price} className="text-lg" />
          <button
            type="button"
            className="relative inline-flex h-10 min-w-44 cursor-pointer items-center justify-center overflow-hidden rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            onClick={() => setAdded((count) => count + 1)}
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={added ? "added" : active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: duration.fast, ease: ease.out }}
                className="inline-flex items-center gap-1.5"
              >
                {added ? (
                  <>
                    <CheckIcon aria-hidden className="size-4" /> Added
                  </>
                ) : (
                  `Add ${active.name} to bag`
                )}
              </motion.span>
            </AnimatePresence>
          </button>
          <p role="status" className="sr-only">
            {added ? `${lamp.title} in ${active.name} added to your bag.` : ""}
          </p>
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Audio", "Desk", "Lighting", "Power", "Journal"]}
      hint="Switch between White and Sage: the photographs cross-fade in place."
    >
      <FinishToggle />
    </DemoPage>
  )
}
