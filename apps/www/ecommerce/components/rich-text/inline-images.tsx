"use client"

import * as React from "react"
import { motion } from "motion/react"

import { stores, type StoreImage as StoreImageData } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { DemoPage, SectionLink } from "./demo-page"

const store = stores.food

/*
 * A pill-shaped photograph set into the line of type. It is sized in `em`,
 * so it scales with the headline at every breakpoint, and its box is always
 * reserved, so the line never reflows while it appears. The words carry
 * the meaning; the photographs are decoration.
 */
function InlineImage({
  image,
  order,
}: {
  image: StoreImageData
  order: number
}) {
  return (
    <motion.span
      data-slot="rich-text-inline-image"
      aria-hidden
      initial={{ opacity: 0, scale: 0.6 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{
        duration: duration.slower,
        ease: ease.out,
        delay: 0.15 + order * 0.12,
      }}
      className="mx-[0.12em] inline-block h-[0.8em] w-[1.7em] translate-y-[0.06em] overflow-hidden rounded-full bg-muted align-baseline"
    >
      <StoreImage image={image} ratio={2} alt="" sizes="160px" maxWidth={480} />
    </motion.span>
  )
}

function InlineImagesRichText() {
  return (
    <section
      data-slot="rich-text"
      aria-labelledby="rich-text-inline-title"
      className="mx-auto w-full max-w-5xl px-5 py-16 text-center md:px-10 md:py-24"
    >
      <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
        {store.name} Roastery
      </p>
      <h2
        id="rich-text-inline-title"
        className="mt-6 font-serif text-[2.5rem] leading-[1.12] tracking-tight text-balance md:text-6xl lg:text-7xl"
      >
        Coffee <InlineImage image={store.lifestyle[2]!} order={0} /> grown by
        families we know, roasted{" "}
        <InlineImage image={store.heroes[3]!} order={1} /> twice a week and
        poured <InlineImage image={store.lifestyle[5]!} order={2} /> slowly, at
        home.
      </h2>
      <p className="mx-auto mt-8 max-w-lg text-base leading-relaxed text-muted-foreground">
        Every bag names the farm it came from and the day we roasted it, which
        is never more than four days before it reaches you.
      </p>
      <SectionLink className="mt-6">Shop this week&apos;s coffee</SectionLink>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="The photographs open into the headline once it is in view. They are sized in em, so the line never reflows."
    >
      <InlineImagesRichText />
    </DemoPage>
  )
}
