"use client"

import * as React from "react"

import { stores, type StoreImage as StoreImageData } from "@/ecommerce/data"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/fujin/ui/accordion"

import { DemoPage, SectionLink } from "./demo-page"

const store = stores.beauty

const items: {
  id: string
  title: string
  body: string
  link: string
  image: StoreImageData
}[] = [
  {
    id: "pressed",
    title: "Cold-pressed, never heated",
    body: "Our sea buckthorn and rosehip oils are pressed below 40 °C, which keeps the carotenoids that give Golden Hour Face Oil its colour. Nothing is added to tint it.",
    link: "Shop face oils",
    image: store.lifestyle[3]!,
  },
  {
    id: "glass",
    title: "Amber glass, for a reason",
    body: "Daylight breaks plant oils down within weeks. Amber glass filters most of it out, so the last drop is as fresh as the first, and every bottle can be refilled.",
    link: "How refills work",
    image: store.heroes[2]!,
  },
  {
    id: "texture",
    title: "Textures that do one thing well",
    body: "A whipped night cream, a satin-dry oil, a mist that settles in a second. Each one is tested on dry, oily and reactive skin before we make a batch.",
    link: "Shop moisturisers",
    image: store.lifestyle[0]!,
  },
  {
    id: "ritual",
    title: "Thirty seconds, morning and night",
    body: "Three drops warmed between the palms and pressed into the skin is the whole ritual. We would rather you used a little, often, than a lot once.",
    link: "Read the ritual",
    image: store.lifestyle[2]!,
  },
]

function AccordionSwapImageWithText() {
  const [open, setOpen] = React.useState<string[]>([items[0]!.id])
  // The photograph follows the open item. When every item is closed it
  // keeps the last one, so the column never empties.
  const [shown, setShown] = React.useState(0)

  return (
    <section
      data-slot="image-with-text"
      aria-labelledby="image-with-text-accordion-title"
      className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 py-12 md:grid-cols-2 md:gap-14 md:px-10 md:py-20 lg:gap-20"
    >
      {/*
       * Every photograph is stacked in one frame. The incoming one fades in
       * on top; the outgoing one waits underneath until it is covered, then
       * drops away, so the crossfade never dips through the background.
       * Decorative here: the words carry the meaning, and on phones each
       * panel shows its own photograph instead.
       */}
      <div
        data-slot="image-with-text-media"
        aria-hidden
        className="relative hidden aspect-4/5 overflow-hidden bg-muted md:block"
      >
        {items.map((item, index) => {
          const active = index === shown
          return (
            <div
              key={item.id}
              data-active={active ? "" : undefined}
              className={cn(
                "absolute inset-0",
                active
                  ? "ease-out-quint z-10 scale-100 opacity-100 transition-[opacity,scale] duration-400"
                  : "z-0 opacity-0 transition-[opacity,scale] delay-400 duration-0 motion-safe:scale-[1.04]"
              )}
            >
              <StoreImage
                image={item.image}
                ratio={4 / 5}
                alt=""
                sizes="(min-width: 1152px) 540px, 46vw"
              />
            </div>
          )
        })}
      </div>

      <div data-slot="image-with-text-content">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          How {store.name} is made
        </p>
        <h2
          id="image-with-text-accordion-title"
          className="mt-4 font-serif text-3xl leading-tight tracking-tight text-balance md:text-4xl"
        >
          What goes into the bottle
        </h2>

        <Accordion
          value={open}
          onValueChange={(next) => {
            const value = next as string[]
            setOpen(value)
            const index = items.findIndex((item) => item.id === value[0])
            if (index >= 0) setShown(index)
          }}
          className="mt-8 border-t"
        >
          {items.map((item, index) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger className="items-center py-5 text-base hover:no-underline md:text-lg [&>svg]:translate-y-0">
                <span className="flex items-baseline gap-4">
                  <span className="text-xs text-muted-foreground tabular-nums">
                    0{index + 1}
                  </span>
                  <span className="underline-offset-4 group-hover/accordion-trigger:underline">
                    {item.title}
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-6 pl-9">
                {/* Phones: the photograph travels with its own panel. */}
                <div className="mb-4 overflow-hidden bg-muted md:hidden">
                  <StoreImage image={item.image} ratio={4 / 3} sizes="90vw" />
                </div>
                <p className="max-w-md text-base leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
                <SectionLink className="mt-2">{item.link}</SectionLink>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="Open another item: the photograph crossfades to match. On phones each item carries its own photograph."
    >
      <AccordionSwapImageWithText />
    </DemoPage>
  )
}
