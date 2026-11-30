"use client"

import type * as React from "react"
import {
  HammerIcon,
  RotateCcwIcon,
  TreesIcon,
  TruckIcon,
  type LucideIcon,
} from "lucide-react"

import { stores } from "@/ecommerce/data"
import { stagger } from "@/ecommerce/lib/motion"
import { Reveal } from "@/ecommerce/ui/reveal"

import { DemoPage } from "./demo-page"

const store = stores.home

const promises: { icon: LucideIcon; title: string; detail: string }[] = [
  {
    icon: TruckIcon,
    title: "Delivered and assembled",
    detail: "Free on furniture over $500, in a two-hour window you choose.",
  },
  {
    icon: RotateCcwIcon,
    title: "Thirty days to live with it",
    detail: "If it is wrong for the room, we collect it from your door.",
  },
  {
    icon: TreesIcon,
    title: "Solid timber, natural fibre",
    detail: "Oak and reclaimed elm frames; linen, wool and jute on top.",
  },
  {
    icon: HammerIcon,
    title: "Made to be mended",
    detail: "Loose covers, spare legs and parts kept for ten years.",
  },
]

function IconRowValueProps() {
  return (
    <section
      data-slot="value-props"
      aria-label="Our promises"
      className="border-b bg-muted/40"
    >
      {/*
       * Four columns on desktop, two by two on tablets, and a single list on
       * phones with the icon beside the text, so each promise reads as one
       * line of thought.
       */}
      {/*
       * The list's own padding shrinks as the items' grows, so the first
       * promise's text lines up with the page margin at every width.
       */}
      <ul className="mx-auto grid max-w-7xl px-4 md:grid-cols-2 md:px-2 lg:grid-cols-4 lg:px-0">
        {promises.map((promise, index) => (
          <li
            key={promise.title}
            data-slot="value-prop"
            className="border-b last:border-b-0 md:border-b-0 md:nth-[-n+2]:border-b lg:not-first:border-l lg:nth-[-n+2]:border-b-0"
          >
            <Reveal
              delay={index * stagger}
              className="flex items-start gap-4 py-5 md:flex-col md:gap-4 md:px-6 md:py-8 lg:px-8"
            >
              <PromiseIcon icon={promise.icon} />
              <div>
                <h3 className="text-sm font-semibold md:text-base">
                  {promise.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {promise.detail}
                </p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PromiseIcon({ icon: Icon }: { icon: LucideIcon }): React.ReactNode {
  return (
    <span
      aria-hidden
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border bg-background"
    >
      <Icon className="size-5" strokeWidth={1.5} />
    </span>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="The promises rise in once, the first time they come into view."
    >
      <IconRowValueProps />
    </DemoPage>
  )
}
