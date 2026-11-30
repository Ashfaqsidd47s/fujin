"use client"

import * as React from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"

import { stores, type StoreImage as StoreImageData } from "@/ecommerce/data"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage, StoryLink } from "./demo-page"

const store = stores.fashion

const chapters: {
  label: string
  title: string
  body: string
  left: StoreImageData
  right: StoreImageData
}[] = [
  {
    label: "The cloth",
    title: "One mill, one cloth, for twelve years",
    body: "Our coat wool comes from a single family mill in Biella, woven double-faced so it needs no lining. We buy the whole run each spring and cut nothing else from it.",
    left: store.lifestyle[0]!,
    right: store.lifestyle[2]!,
  },
  {
    label: "The cut",
    title: "Drafted and cut by hand in Porto",
    body: "Patterns are drawn on paper, not screens, and every panel is cut by one of six cutters, matched across the seams so the weave runs unbroken from collar to hem.",
    left: store.lifestyle[7]!,
    right: store.lifestyle[4]!,
  },
  {
    label: "The finish",
    title: "Three days at the finishing table",
    body: "Edges are felled and buttonholes sewn by hand, which is why a coat takes three days to finish and why it will take a decade to wear out.",
    left: store.lifestyle[6]!,
    right: store.lifestyle[5]!,
  },
]

const count = chapters.length

/*
 * Where a strip of `count` stacked photographs sits for a scroll progress:
 * it holds still while a chapter is being read and slides one frame on
 * between chapters. `reverse` runs the strip the other way.
 */
function useStripOffset(progress: MotionValue<number>, reverse: boolean) {
  const stops: number[] = []
  const frames: string[] = []
  for (let index = 0; index < count; index++) {
    const centre = index / (count - 1)
    const hold = 0.12
    const offset = `${(-100 * (reverse ? count - 1 - index : index)) / count}%`
    stops.push(Math.max(0, centre - hold), Math.min(1, centre + hold))
    frames.push(offset, offset)
  }
  return useTransform(progress, stops, frames)
}

function PinnedStrip({
  side,
  y,
}: {
  side: "left" | "right"
  y: MotionValue<string>
}) {
  // The right-hand strip is stacked in reverse so it can run downwards and
  // still show chapter one first.
  const images = chapters.map((chapter) => chapter[side])
  const ordered = side === "right" ? [...images].reverse() : images

  return (
    <div
      data-slot="sticky-scroll-media"
      aria-hidden
      className="hidden md:motion-safe:block"
    >
      <div
        className={cn(
          "sticky top-0 flex h-svh items-center",
          // Offset the two windows vertically, so they read as a spread.
          side === "left" ? "pb-[12svh]" : "pt-[12svh]"
        )}
      >
        <div className="relative aspect-3/4 w-full overflow-hidden bg-muted">
          <motion.div style={{ y }} className="flex flex-col">
            {ordered.map((image) => (
              <div key={image.src} className="aspect-3/4 w-full">
                <StoreImage
                  image={image}
                  ratio={3 / 4}
                  alt=""
                  sizes="(min-width: 1280px) 300px, 24vw"
                />
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  )
}

function TwoColumnImagesStickyScroll() {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  })
  const leftY = useStripOffset(scrollYProgress, false)
  const rightY = useStripOffset(scrollYProgress, true)
  const still = useMotionValue("0%")

  return (
    <section
      data-slot="sticky-scroll"
      aria-labelledby="sticky-scroll-columns-title"
      className="w-full py-12 md:py-20"
    >
      <div className="mx-auto max-w-xl px-5 text-center">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          {store.name} outerwear
        </p>
        <h2
          id="sticky-scroll-columns-title"
          className="mt-4 font-serif text-4xl leading-tight tracking-tight text-balance md:text-5xl"
        >
          How a coat is made
        </h2>
      </div>

      {/*
       * From md, when motion is welcome: two photograph windows pinned at
       * the sides while the chapters scroll up between them. Each window
       * holds a strip of photographs that steps on one frame per chapter,
       * the left strip upwards and the right one down. On phones and with
       * reduced motion each chapter is followed by its own pair instead.
       */}
      <div
        ref={trackRef}
        className="mx-auto mt-10 max-w-7xl px-5 md:px-8 md:motion-safe:mt-0 md:motion-safe:grid md:motion-safe:grid-cols-[1fr_minmax(0,1.35fr)_1fr] md:motion-safe:gap-10 lg:motion-safe:gap-16"
      >
        <PinnedStrip side="left" y={reducedMotion ? still : leftY} />

        <ol className="flex flex-col gap-16 md:motion-safe:gap-0">
          {chapters.map((chapter, index) => (
            <li
              key={chapter.label}
              data-slot="sticky-scroll-chapter"
              className="md:motion-safe:flex md:motion-safe:h-svh md:motion-safe:flex-col md:motion-safe:justify-center"
            >
              <div className="mx-auto max-w-md text-center">
                <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  <span className="tabular-nums">0{index + 1}</span>
                  <span aria-hidden className="mx-2">
                    ·
                  </span>
                  {chapter.label}
                </p>
                <h3 className="mt-4 font-serif text-3xl leading-tight tracking-tight text-balance lg:text-4xl">
                  {chapter.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                  {chapter.body}
                </p>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3 md:mx-auto md:max-w-2xl md:gap-5 md:motion-safe:hidden">
                <div className="overflow-hidden bg-muted">
                  <StoreImage
                    image={chapter.left}
                    ratio={3 / 4}
                    sizes="(min-width: 768px) 320px, 48vw"
                  />
                </div>
                <div className="mt-8 overflow-hidden bg-muted">
                  <StoreImage
                    image={chapter.right}
                    ratio={3 / 4}
                    sizes="(min-width: 768px) 320px, 48vw"
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>

        <PinnedStrip side="right" y={reducedMotion ? still : rightY} />
      </div>

      <div className="mt-12 flex justify-center md:mt-6">
        <StoryLink>Shop outerwear</StoryLink>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="Scroll through the three chapters: the two photographs stay pinned and step on, one upwards, one down. On phones and with reduced motion each chapter shows its pair."
    >
      <TwoColumnImagesStickyScroll />
    </DemoPage>
  )
}
