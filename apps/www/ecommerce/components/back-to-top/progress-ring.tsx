"use client"

import { ArrowUpIcon } from "lucide-react"
import { motion, useScroll } from "motion/react"

import { stores } from "@/ecommerce/data"
import { cn } from "@/lib/utils"

import { CollectionPage, scrollToTop, useScrolledPast } from "./demo-page"

const store = stores.home

/* Drawn in a 52px box; the ring sits on the button's own edge. */
const SIZE = 52
const STROKE = 2
const RADIUS = (SIZE - STROKE) / 2

function ProgressRingBackToTop() {
  const visible = useScrolledPast()
  // 0 at the top of the page, 1 at the end. Driven by the scroll itself, so
  // it is not an animation: it tracks the shopper's own movement.
  const { scrollYProgress } = useScroll()

  return (
    <button
      type="button"
      data-slot="back-to-top"
      data-visible={visible}
      inert={!visible}
      onClick={scrollToTop}
      className={cn(
        "group fixed right-4 bottom-4 z-40 inline-flex size-13 cursor-pointer items-center justify-center rounded-full bg-background text-foreground shadow-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:right-8 md:bottom-8",
        "ease-out-quint transition-[opacity,translate] duration-250",
        "data-[visible=false]:ease-in-quart data-[visible=false]:translate-y-3 data-[visible=false]:opacity-0 data-[visible=false]:duration-150",
        "motion-reduce:transition-opacity motion-reduce:data-[visible=false]:translate-y-0"
      )}
    >
      <svg
        aria-hidden
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0 size-full -rotate-90"
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          className="stroke-border"
        />
        <motion.circle
          data-slot="back-to-top-progress"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          strokeLinecap="round"
          className="stroke-foreground"
          style={{ pathLength: scrollYProgress }}
        />
      </svg>
      <ArrowUpIcon
        aria-hidden
        className="size-5 transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transition-none"
      />
      <span className="sr-only">Back to top</span>
    </button>
  )
}

export default function Preview() {
  return (
    <CollectionPage
      store={store}
      hint="Scroll down: the button appears after one screen, and its ring fills as you near the end of the page."
    >
      <ProgressRingBackToTop />
    </CollectionPage>
  )
}
