"use client"

import { motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { DemoPage } from "./demo-page"
import { HeroLink } from "./hero-link"
import { useImageLoaded } from "./use-image-loaded"

const store = stores.home
const image = store.lifestyle[2]!

/* The text arrives first; the picture opens a beat later beside it. */
const textItem = {
  hidden: { opacity: 0, y: 16 },
  visible: (order: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: duration.slower,
      ease: ease.out,
      delay: 0.1 + order * stagger * 2,
    },
  }),
}

function SplitHero() {
  const reducedMotion = useReducedMotion()
  const { loaded, catchCached, onLoad } = useImageLoaded()

  // `MotionConfig` only drops transforms; the clip-path is not a transform,
  // so reduced motion opens the image here, without any wipe.
  const clipClosed = "inset(100% 0% 0% 0%)"
  const clipOpen = "inset(0% 0% 0% 0%)"

  return (
    <section
      data-slot="hero"
      aria-labelledby="hero-split-title"
      // Stacked on phones (height follows content); the first screen from md.
      className="grid bg-muted md:h-[calc(100svh-3.5rem)] md:max-h-[56rem] md:min-h-[34rem] md:grid-cols-2"
    >
      <div
        data-slot="hero-content"
        className="flex flex-col justify-center px-5 py-10 md:px-10 md:py-16 lg:px-16 xl:px-24"
      >
        <motion.p
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={0}
          className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase"
        >
          The winter edit
        </motion.p>
        <motion.h1
          id="hero-split-title"
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={1}
          className="mt-4 max-w-md font-serif text-5xl leading-[1.02] tracking-tight text-balance lg:text-7xl"
        >
          Rooms that settle in slowly
        </motion.h1>
        <motion.p
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={2}
          className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground lg:text-lg"
        >
          Turned oak, undyed wool and soft bouclé, made to be sat on, leaned
          against and lived with for years.
        </motion.p>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={3}
          className="mt-8 grid gap-3 sm:flex sm:flex-wrap"
        >
          <HeroLink>Shop the edit</HeroLink>
          <HeroLink variant="outline">Book a showroom visit</HeroLink>
        </motion.div>
        <motion.p
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={4}
          className="mt-8 border-t pt-5 text-sm text-muted-foreground"
        >
          Free delivery and assembly on furniture over $500.
        </motion.p>
      </div>

      {/*
       * On phones the picture comes first, at a shorter crop, so the
       * headline is still on the first screen.
       */}
      <motion.div
        data-slot="hero-media"
        className="relative order-first aspect-[5/4] overflow-hidden bg-muted md:order-none md:aspect-auto"
        initial={{ clipPath: reducedMotion ? clipOpen : clipClosed }}
        animate={{ clipPath: loaded || reducedMotion ? clipOpen : clipClosed }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: duration.slower, ease: ease.inOut }
        }
      >
        {/* The photo eases down from a slight zoom as it is uncovered. */}
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.12 }}
          animate={{ scale: loaded ? 1 : 1.12 }}
          transition={{ duration: 1.2, ease: ease.out }}
        >
          <StoreImage
            ref={catchCached}
            onLoad={onLoad}
            // A failed image must not leave the panel closed for good.
            onError={onLoad}
            image={image}
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-[center_60%]"
          />
        </motion.div>
      </motion.div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Seating", "Lighting", "Ceramics", "Table", "Textiles"]}
    >
      <SplitHero />
    </DemoPage>
  )
}
