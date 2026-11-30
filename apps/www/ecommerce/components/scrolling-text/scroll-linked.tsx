"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"
import { motion, useScroll, useTransform } from "motion/react"

import { stores } from "@/ecommerce/data"
import { cn } from "@/lib/utils"

import { DemoPage } from "./demo-page"

const store = stores.tech

const line = "Built to disappear into the work"

function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

/*
 * The line is tied to the page's scroll position, not to a clock: it slides
 * left as the band travels up the screen and right again when the shopper
 * scrolls back, and it stops the moment they stop. Nothing moves on its own,
 * so it needs no pause button. Under reduced motion it is an ordinary,
 * wrapped heading.
 */
function ScrollLinkedText() {
  const sectionRef = React.useRef<HTMLElement>(null)
  const headingId = React.useId()

  // 0 when the band's top meets the bottom of the screen, 1 when its bottom
  // leaves the top, so the whole journey happens while it is in view.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })
  // The track holds the line twice. It enters from the right and travels a
  // little over half a copy, so the start of the sentence is on screen when
  // the band first sits in the middle of the viewport.
  const x = useTransform(scrollYProgress, [0, 1], ["20%", "-30%"])

  return (
    <section
      ref={sectionRef}
      data-slot="scrolling-text"
      aria-labelledby={headingId}
      className="overflow-hidden bg-primary py-10 text-primary-foreground md:py-14"
    >
      <motion.div
        data-slot="scrolling-text-track"
        // Reduced motion is handled in CSS (an important `transform: none`
        // beats the inline transform), so server and client render the same
        // markup and the line never moves for those who asked it not to.
        style={{ x }}
        className={cn(
          "flex w-max text-[clamp(3.5rem,11vw,9.5rem)] leading-none font-semibold tracking-tighter motion-reduce:transform-none!",
          "motion-reduce:w-auto motion-reduce:px-4 motion-reduce:text-[clamp(2.5rem,7vw,5.5rem)] md:motion-reduce:px-8"
        )}
      >
        <h2
          id={headingId}
          className="shrink-0 pr-[0.5em] whitespace-nowrap motion-reduce:shrink motion-reduce:pr-0 motion-reduce:text-balance motion-reduce:whitespace-normal"
        >
          {line}
        </h2>
        <span
          aria-hidden
          className="shrink-0 pr-[0.5em] whitespace-nowrap text-primary-foreground/35 motion-reduce:hidden"
        >
          {line}
        </span>
      </motion.div>

      <div className="mt-8 flex flex-col gap-4 px-4 text-sm md:mt-10 md:flex-row md:items-center md:justify-between md:px-8">
        <p className="max-w-md text-primary-foreground/70">
          Headphones, keyboards and lamps with nothing to configure and nothing
          to look at but the work.
        </p>
        <a
          href="#"
          onClick={stayOnPage}
          className="group/link inline-flex min-h-10 w-fit items-center gap-2 rounded-full border border-primary-foreground/30 px-4 font-medium transition-colors duration-150 outline-none hover:border-primary-foreground focus-visible:ring-2 focus-visible:ring-primary-foreground"
        >
          Shop the desk collection
          <ArrowRightIcon
            aria-hidden
            className="ease-out-quint size-4 transition-transform duration-200 group-hover/link:translate-x-0.5 motion-reduce:transition-none"
          />
        </a>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Headphones", "Speakers", "Keyboards", "Lighting", "Power"]}
      hint="Scroll the page: the line moves only while you scroll, and back again when you scroll up."
      rowsAfter={3}
    >
      <ScrollLinkedText />
    </DemoPage>
  )
}
