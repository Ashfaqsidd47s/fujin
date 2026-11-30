"use client"

import * as React from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react"

import { stores } from "@/ecommerce/data"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { DemoPage, SectionLink } from "./demo-page"

const store = stores.fashion
const shirt = store.products.find(
  (product) => product.handle === "marin-linen-shirt"
)!
// A loose linen shirt by the water, with open sky on the left for the crop.
const photograph = store.heroes[3]!

function OverlapCardImageWithText() {
  const sectionRef = React.useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  // The card rides slightly faster than the page while the section crosses
  // the viewport, so it reads as a separate sheet laid over the photograph.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })
  const drift = useTransform(scrollYProgress, [0, 1], [56, -56])
  // Under reduced motion the card is bound to a value that never changes.
  const still = useMotionValue(0)

  return (
    <section
      ref={sectionRef}
      data-slot="image-with-text"
      aria-labelledby="image-with-text-overlap-title"
      className="mx-auto w-full max-w-7xl px-0 py-10 md:px-10 md:py-20"
    >
      <div className="relative md:grid md:grid-cols-12 md:items-center">
        <div
          data-slot="image-with-text-media"
          className="overflow-hidden bg-muted md:col-span-9 md:col-start-1 md:row-start-1"
        >
          {/* Portrait on phones keeps the figure; landscape from md shows the bay. */}
          <StoreImage
            image={photograph}
            ratio={4 / 5}
            sizes="100vw"
            className="md:hidden"
          />
          <StoreImage
            image={photograph}
            ratio={4 / 3}
            sizes="(min-width: 1280px) 900px, 75vw"
            className="hidden md:block"
          />
        </div>

        <motion.div
          data-slot="image-with-text-card"
          style={{ y: reducedMotion ? still : drift }}
          className="relative z-10 mx-4 -mt-24 border bg-background p-7 shadow-sm sm:mx-8 md:col-span-6 md:col-start-7 md:row-start-1 md:mx-0 md:mt-0 md:p-10 lg:col-span-5 lg:col-start-8 lg:p-12"
        >
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Summer, made slowly
          </p>
          <h2
            id="image-with-text-overlap-title"
            className="mt-4 font-serif text-3xl leading-tight tracking-tight text-balance lg:text-4xl"
          >
            Linen, washed until it gives
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Flax grown in Normandy, woven in Northern Ireland and washed before
            it is cut, so the {shirt.title} arrives soft and keeps softening
            every summer you wear it.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t pt-5">
            <div className="text-sm">
              <p className="font-medium">{shirt.title}</p>
              <Price price={shirt.price} className="text-muted-foreground" />
            </div>
            <SectionLink>Shop the shirt</SectionLink>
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
      hint="Scroll slowly: the card glides over the photograph at its own pace. With reduced motion it stays put."
    >
      <OverlapCardImageWithText />
    </DemoPage>
  )
}
