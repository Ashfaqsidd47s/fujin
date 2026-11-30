"use client"

import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage, heroHeightClassName } from "./demo-page"
import { HeroLink } from "./hero-link"
import { useImageLoaded } from "./use-image-loaded"

const store = stores.fashion
const image = store.heroes[5]!

const headingLines = ["Cut to be worn", "for a decade"]

/* Each line waits for the one above it, as if the text were being set. */
const LINE_STAGGER = 0.12
const LINE_DELAY = 0.15

function FullBleedHero() {
  const { loaded, catchCached, onLoad } = useImageLoaded()
  const afterHeading = LINE_DELAY + headingLines.length * LINE_STAGGER + 0.2

  return (
    <section
      data-slot="hero"
      aria-labelledby="hero-full-bleed-title"
      className={cn(
        "relative isolate flex overflow-hidden bg-neutral-900",
        heroHeightClassName
      )}
    >
      {/*
       * The photograph settles from a slight zoom once it has loaded, so the
       * movement is seen on the picture and not on its placeholder colour.
       * `MotionConfig` drops the scale under reduced motion.
       */}
      <motion.div
        data-slot="hero-media"
        className="absolute inset-0 -z-10"
        initial={{ scale: 1.06 }}
        animate={{ scale: loaded ? 1 : 1.06 }}
        transition={{ duration: 1.2, ease: ease.out }}
      >
        <StoreImage
          ref={catchCached}
          onLoad={onLoad}
          image={image}
          priority
          sizes="100vw"
          className="object-[72%_center] md:object-[center_35%]"
        />
      </motion.div>

      {/* A scrim only where the text sits, so the photo keeps its light. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/30 via-45% to-transparent md:bg-linear-to-tr md:from-black/70 md:via-black/20 md:via-40%"
      />

      <div
        data-slot="hero-content"
        className="mx-auto flex w-full max-w-7xl flex-col justify-end px-5 pb-10 text-white md:px-10 md:pb-16"
      >
        <motion.p
          className="mb-4 text-xs font-medium tracking-[0.2em] text-white/80 uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: duration.slow, ease: ease.out }}
        >
          Autumn–Winter 2026
        </motion.p>

        <h1
          id="hero-full-bleed-title"
          className="max-w-3xl font-serif text-[3.25rem] leading-[0.95] tracking-tight md:text-8xl"
        >
          {headingLines.map((line, index) => (
            // The outer span is the mask; the inner one rises out of it.
            <span
              key={line}
              className="-mb-[0.08em] block overflow-hidden pb-[0.08em]"
            >
              <motion.span
                className="block"
                initial={{ y: "110%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  y: {
                    duration: duration.slower,
                    ease: ease.out,
                    delay: LINE_DELAY + index * LINE_STAGGER,
                  },
                  opacity: {
                    duration: duration.slow,
                    ease: ease.out,
                    delay: LINE_DELAY + index * LINE_STAGGER,
                  },
                }}
              >
                {line}
              </motion.span>{" "}
            </span>
          ))}
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: duration.slower,
            ease: ease.out,
            delay: afterHeading,
          }}
        >
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/85 md:text-lg">
            Wool coats, mohair knits and trousers in undyed cream and camel,
            made in small runs in Porto.
          </p>
          {/* Full-width, stacked buttons on phones: easy to reach and hit. */}
          <div className="mt-7 grid gap-3 sm:flex sm:flex-wrap">
            <HeroLink variant="solid-on-image">Shop the collection</HeroLink>
            <HeroLink variant="outline-on-image">Read the lookbook</HeroLink>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["New in", "Outerwear", "Knitwear", "Footwear", "Journal"]}
    >
      <FullBleedHero />
    </DemoPage>
  )
}
