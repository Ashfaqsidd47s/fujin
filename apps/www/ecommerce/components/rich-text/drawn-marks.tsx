"use client"

import * as React from "react"
import { motion, useInView, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

import { DemoPage, SectionLink } from "./demo-page"

const store = stores.tech

/** Seconds between one mark starting and the next. */
const MARK_STAGGER = 0.35

type MarkKind = "underline" | "circle" | "marker"

/*
 * Each mark is one hand-drawn path, stretched over its word
 * (`preserveAspectRatio="none"`). Underline and circle keep a constant pen
 * width with `vector-effect: non-scaling-stroke`; the marker is a broad
 * stroke that scales with the type, like a real highlighter.
 */
const marks: Record<
  MarkKind,
  { viewBox: string; d: string; className: string; strokeWidth: number }
> = {
  underline: {
    viewBox: "0 0 200 20",
    d: "M3 13 C 42 7, 92 15, 134 9 S 186 8, 197 12",
    className: "-inset-x-[0.04em] -bottom-[0.2em] h-[0.32em]",
    strokeWidth: 3,
  },
  circle: {
    viewBox: "0 0 200 80",
    d: "M56 9 C 100 3, 170 6, 189 28 C 206 50, 158 75, 98 76 C 40 77, 5 63, 8 41 C 11 22, 46 9, 112 7",
    className: "-inset-x-[0.28em] -inset-y-[0.04em]",
    strokeWidth: 2.5,
  },
  marker: {
    viewBox: "0 0 200 20",
    d: "M2 11 C 60 9, 140 12, 198 9",
    className:
      "-inset-x-[0.06em] bottom-[0.02em] h-[0.5em] -z-10 opacity-45 dark:opacity-55",
    strokeWidth: 15,
  },
}

function Mark({
  kind,
  order,
  drawn,
  children,
}: {
  kind: MarkKind
  order: number
  drawn: boolean
  children: React.ReactNode
}) {
  const reducedMotion = useReducedMotion()
  const mark = marks[kind]

  return (
    <span
      data-slot="rich-text-mark"
      data-mark={kind}
      className="relative isolate inline-block whitespace-nowrap"
    >
      {children}
      {/*
       * The box is a span, not the svg itself: an absolutely positioned svg
       * is a replaced element and ignores left + right, keeping its default
       * 300px width instead of stretching over the word.
       */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute text-warning",
          mark.className
        )}
      >
        <svg
          viewBox={mark.viewBox}
          preserveAspectRatio="none"
          fill="none"
          className="block size-full overflow-visible"
        >
          <motion.path
            d={mark.d}
            stroke="currentColor"
            strokeWidth={mark.strokeWidth}
            strokeLinecap="round"
            vectorEffect={kind === "marker" ? undefined : "non-scaling-stroke"}
            // Drawn in place from the first paint under reduced motion;
            // otherwise drawn once, in turn, when the headline is in view.
            initial={{ pathLength: 0 }}
            animate={{ pathLength: drawn || reducedMotion ? 1 : 0 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    duration: duration.slower,
                    ease: ease.inOut,
                    delay: order * MARK_STAGGER,
                  }
            }
          />
        </svg>
      </span>
    </span>
  )
}

function DrawnMarksRichText() {
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const drawn = useInView(headingRef, { once: true, amount: 0.8 })

  return (
    <section
      data-slot="rich-text"
      aria-labelledby="rich-text-marks-title"
      className="mx-auto w-full max-w-5xl px-5 py-16 md:px-10 md:py-24"
    >
      <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
        {store.name} H1
      </p>
      <h2
        ref={headingRef}
        id="rich-text-marks-title"
        className="mt-6 font-serif text-[2.5rem] leading-[1.25] tracking-tight text-balance md:text-6xl md:leading-[1.2]"
      >
        Headphones that are{" "}
        <Mark kind="underline" order={0} drawn={drawn}>
          quiet
        </Mark>{" "}
        by default,{" "}
        <Mark kind="circle" order={1} drawn={drawn}>
          repairable
        </Mark>{" "}
        by design and built to{" "}
        <Mark kind="marker" order={2} drawn={drawn}>
          disappear
        </Mark>{" "}
        into the work.
      </h2>
      <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
        <p className="max-w-md text-base leading-relaxed text-muted-foreground">
          Thirty hours of adaptive noise cancelling, magnetic cushions that
          click off when they wear, and an aluminium shell you stop noticing
          after the first hour.
        </p>
        <SectionLink>Shop the H1</SectionLink>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="The three marks draw themselves in turn once the headline is in view, once only. With reduced motion they are already drawn."
    >
      <DrawnMarksRichText />
    </DemoPage>
  )
}
