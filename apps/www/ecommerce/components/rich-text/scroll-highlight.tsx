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

import { stores } from "@/ecommerce/data"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { DemoPage, SectionLink } from "./demo-page"

const store = stores.beauty

const statement =
  "We make a small number of things for the slow hours: oils pressed cold, creams whipped by hand, and amber glass you can bring back to be filled again. Nothing made in a hurry, and nothing you will not finish."

const words = statement.split(" ")

// Unread words keep enough ink to be seen as text waiting to be read.
const UNREAD_OPACITY = 0.2

function Word({
  word,
  index,
  progress,
}: {
  word: string
  index: number
  progress: MotionValue<number>
}) {
  // Each word owns an equal slice of the scroll and fills across it, with
  // the slices overlapping so the colour flows rather than ticks.
  const start = index / words.length
  const end = Math.min(1, start + 3 / words.length)
  const opacity = useTransform(progress, [start, end], [UNREAD_OPACITY, 1])

  return (
    <>
      <motion.span style={{ opacity }} className="motion-reduce:opacity-100!">
        {word}
      </motion.span>{" "}
    </>
  )
}

function ScrollHighlightRichText() {
  const textRef = React.useRef<HTMLParagraphElement>(null)
  const reducedMotion = useReducedMotion()

  // Starts as the statement rises into the lower part of the screen and is
  // complete by the time its last line reaches the middle, so it is fully
  // dark while it is still comfortable to read.
  const { scrollYProgress } = useScroll({
    target: textRef,
    offset: ["start 0.85", "end 0.5"],
  })
  const read = useMotionValue(1)
  const progress = reducedMotion ? read : scrollYProgress

  return (
    <section
      data-slot="rich-text"
      aria-labelledby="rich-text-highlight-title"
      className="mx-auto w-full max-w-4xl px-5 pt-14 pb-20 md:px-10 md:pt-16 md:pb-28"
    >
      <h2
        id="rich-text-highlight-title"
        className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase"
      >
        What {store.name} stands for
      </h2>
      <p
        ref={textRef}
        className="mt-6 font-serif text-3xl leading-[1.2] tracking-tight text-foreground md:text-5xl md:leading-[1.15]"
      >
        {/* Read as one sentence, not word by word. */}
        <span className="sr-only">{statement}</span>
        <span aria-hidden>
          {words.map((word, index) => (
            <Word key={index} word={word} index={index} progress={progress} />
          ))}
        </span>
      </p>
      <SectionLink className="mt-8">How we make it</SectionLink>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="Scroll down: the statement darkens word by word as you read it. With reduced motion it is fully dark from the start."
    >
      {/*
       * Scaffolding: a banner standing in for the section above, so the
       * statement starts near the bottom of the first screen and fills as
       * it is scrolled up.
       */}
      <div
        aria-hidden
        className="mx-auto mt-6 h-[clamp(13rem,42svh,26rem)] w-full max-w-7xl px-4 md:px-8"
      >
        <StoreImage
          image={store.heroes[0]!}
          alt=""
          sizes="(min-width: 1280px) 1216px, 100vw"
          className="rounded-lg"
        />
      </div>
      <ScrollHighlightRichText />
    </DemoPage>
  )
}
