"use client"

import * as React from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionStyle,
} from "motion/react"

import { stores } from "@/ecommerce/data"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { DemoPage, SectionLink } from "./demo-page"

const store = stores.home
const sofa = store.products.find((product) => product.handle === "haven-sofa")!
// A sunlit living room with a linen sofa: calm enough to fill the screen.
const room = store.heroes[1]!

/*
 * The frame's inset is written once, in CSS, against two variables: the
 * resting inset for this breakpoint (`--inset-x`, `--inset-y`, set with
 * classes) and `--reveal`, which scroll drives from 0 to 1. So phones and
 * desktops get different insets without any resize handling in JS. The
 * vertical inset is in svh, not %, because the caption reuses it as
 * padding, where a percentage would be read against the width.
 */
const unclip = (variable: string) =>
  `calc(var(${variable}) * (1 - var(--reveal)))`
const frameClipPath = `inset(${unclip("--inset-y")} ${unclip("--inset-x")} round calc(1.25rem * (1 - var(--reveal))))`

function RevealedImageWithText() {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  // 0 when the track's top reaches the top of the viewport, 1 when its
  // bottom reaches the bottom: the pinned frame opens during that stretch.
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  })
  const reveal = useTransform(scrollYProgress, [0, 0.6], [0, 1])
  const zoom = useTransform(scrollYProgress, [0, 0.6], [1.15, 1])
  const captionOpacity = useTransform(scrollYProgress, [0.55, 0.75], [0, 1])
  const captionY = useTransform(scrollYProgress, [0.55, 0.8], [16, 0])
  // Reduced motion: the photograph is full bleed and the caption is there.
  const one = useMotionValue(1)
  const zero = useMotionValue(0)
  // Motion's style type has no slot for custom properties; it sets them fine.
  const revealVar = { "--reveal": reducedMotion ? one : reveal } as MotionStyle

  return (
    <section
      data-slot="image-with-text"
      aria-labelledby="image-with-text-revealed-title"
    >
      <div className="mx-auto max-w-2xl px-5 pt-12 pb-10 text-center md:pt-16 md:pb-14">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          The living room edit
        </p>
        <h2
          id="image-with-text-revealed-title"
          className="mt-4 font-serif text-4xl leading-tight tracking-tight text-balance md:text-5xl"
        >
          Rooms that take their time
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
          Low, deep seats, washed linen and oak that will outlast the
          floorboards. Furniture for staying in, chosen one piece at a time.
        </p>
      </div>

      {/*
       * The track is taller than the screen only when motion is welcome;
       * that extra length is what the pinned frame opens across. With
       * reduced motion it is one ordinary full-bleed photograph.
       */}
      <div
        ref={trackRef}
        data-slot="image-with-text-track"
        className="relative motion-safe:h-[240svh]"
      >
        <div className="top-0 h-[min(100svh,56rem)] min-h-[30rem] overflow-hidden [--inset-x:1.25rem] [--inset-y:10svh] motion-safe:sticky md:[--inset-x:22%] md:[--inset-y:12svh]">
          <motion.div
            data-slot="image-with-text-media"
            style={{ ...revealVar, clipPath: frameClipPath }}
            className="absolute inset-0 bg-muted motion-reduce:[clip-path:none]!"
          >
            <motion.div
              style={{ scale: reducedMotion ? one : zoom }}
              className="size-full"
            >
              {/*
               * The frame is a full screen and the photograph covers it, so
               * on a screen taller than 3:2 it renders wider than the
               * viewport: ask for its real width, or phones get a blur.
               */}
              <StoreImage
                image={room}
                sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
              />
            </motion.div>
            {/* A scrim under the caption only, so the room stays bright. */}
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/60 to-transparent"
            />
          </motion.div>

          {/*
           * The caption tracks the frame's lower-left corner, so even half
           * open it sits on the photograph. It fades in once the frame is
           * nearly full; a keyboard user who tabs to it sees it at once.
           */}
          <motion.div
            data-slot="image-with-text-caption"
            style={{
              ...revealVar,
              opacity: reducedMotion ? one : captionOpacity,
              y: reducedMotion ? zero : captionY,
              paddingLeft: `calc(${unclip("--inset-x")} + 1.5rem)`,
              paddingRight: `calc(${unclip("--inset-x")} + 1.5rem)`,
              paddingBottom: `calc(${unclip("--inset-y")} + 1.75rem)`,
            }}
            className="absolute inset-x-0 bottom-0 text-white focus-within:opacity-100! motion-reduce:opacity-100!"
          >
            <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-x-10 gap-y-3 md:px-6">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-white/80 uppercase">
                  In the room
                </p>
                <p className="mt-2 font-serif text-2xl leading-tight md:text-3xl">
                  {sofa.title} in washed linen
                </p>
                <Price
                  price={sofa.price}
                  className="mt-1 text-sm text-white/85"
                />
              </div>
              <SectionLink variant="on-image">Shop the room</SectionLink>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="Scroll through the section: the photograph pins and opens to full bleed. With reduced motion it is full bleed from the start."
    >
      <RevealedImageWithText />
    </DemoPage>
  )
}
