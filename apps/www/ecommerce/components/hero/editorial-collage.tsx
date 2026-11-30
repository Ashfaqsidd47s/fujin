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
import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage } from "./demo-page"
import { HeroLink } from "./hero-link"

const store = stores.fashion
// The atelier: a coat on the street, the cutting table, the hand finish.
const [coat, cutting, stitching] = [
  store.lifestyle[2]!,
  store.lifestyle[7]!,
  store.lifestyle[6]!,
]

/*
 * One photograph in the collage. The outer box fades in on load (opacity
 * only, so it never fights the parallax); the inner box carries the
 * scroll-linked drift.
 */
function CollageImage({
  image,
  y,
  order,
  ratio,
  sizes,
  className,
  frameClassName,
  priority = false,
}: {
  image: StoreImageData
  y: MotionValue<number>
  order: number
  ratio: number
  sizes: string
  className?: string
  /** Classes for the drifting box itself (borders must move with it). */
  frameClassName?: string
  priority?: boolean
}) {
  return (
    <motion.div
      data-slot="hero-collage-image"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: duration.slower,
        ease: ease.out,
        delay: 0.2 + order * stagger * 3,
      }}
      className={cn("absolute", className)}
    >
      <motion.div
        style={{ y }}
        className={cn("overflow-hidden bg-muted", frameClassName)}
      >
        <StoreImage
          image={image}
          ratio={ratio}
          sizes={sizes}
          priority={priority}
        />
      </motion.div>
    </motion.div>
  )
}

function EditorialCollageHero() {
  const sectionRef = React.useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  // Progress runs 0 -> 1 while the section crosses the viewport. Each image
  // drifts at its own rate, so the layers separate as the page moves.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })
  const slow = useTransform(scrollYProgress, [0, 1], [40, -40])
  const fast = useTransform(scrollYProgress, [0, 1], [110, -110])
  const against = useTransform(scrollYProgress, [0, 1], [-50, 50])
  // Parallax is decorative and a known vestibular trigger: under reduced
  // motion every image is bound to a value that never changes. (Passing
  // nothing would leave whatever offset was first rendered in place.)
  const still = useMotionValue(0)
  const drift = (value: MotionValue<number>) => (reducedMotion ? still : value)

  return (
    <section
      ref={sectionRef}
      data-slot="hero"
      aria-labelledby="hero-collage-title"
      className="overflow-hidden bg-background py-10 md:py-12"
    >
      <div className="relative mx-auto max-w-7xl px-5 md:px-10">
        {/* The stage: headline and photographs, placed like a layout board. */}
        <div className="relative h-[33rem] md:h-[37.5rem]">
          <motion.h1
            id="hero-collage-title"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: duration.slower, ease: ease.out }}
            className="relative z-20 font-serif text-[3.5rem] leading-[0.92] tracking-tight md:text-[5.5rem] lg:text-[7rem]"
          >
            Made slowly,
            <br /> by hand,
            <br /> in Porto
          </motion.h1>

          <CollageImage
            image={coat}
            y={drift(slow)}
            order={0}
            ratio={4 / 5}
            priority
            sizes="(min-width: 768px) 30vw, 64vw"
            className="top-44 left-0 w-[64%] md:top-[14%] md:left-[40%] md:w-[36%] lg:w-[30%]"
          />
          <CollageImage
            image={cutting}
            y={drift(fast)}
            order={1}
            ratio={3 / 4}
            sizes="(min-width: 768px) 22vw, 48vw"
            className="top-[17rem] right-0 z-10 w-[48%] md:top-[38%] md:right-auto md:left-[66%] md:w-[30%] lg:left-[63%] lg:w-[22%]"
            // A band of page colour makes the overlap read as stacked prints.
            frameClassName="ring-[6px] ring-background"
          />
          <CollageImage
            image={stitching}
            y={drift(against)}
            order={2}
            ratio={4 / 5}
            sizes="14vw"
            className="hidden md:top-[2%] md:right-0 md:block md:w-[13%]"
          />
        </div>

        {/* Below the stage on phones; tucked into its lower-left from md. */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: duration.slower,
            ease: ease.out,
            delay: 0.5,
          }}
          className="relative z-20 mt-8 md:absolute md:bottom-0 md:left-10 md:mt-0 md:w-[34%] lg:w-[28%]"
        >
          <p className="max-w-sm text-base leading-relaxed text-muted-foreground">
            Every coat is cut by one of six tailors in our Porto workroom and
            finished by hand. It takes three days, and it shows.
          </p>
          <div className="mt-6 grid gap-3 lg:flex lg:flex-wrap">
            <HeroLink>Shop tailoring</HeroLink>
            <HeroLink variant="outline">Meet the workroom</HeroLink>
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
      hint="Scroll slowly: each photograph drifts at its own pace. With reduced motion they stay put."
    >
      <EditorialCollageHero />
    </DemoPage>
  )
}
