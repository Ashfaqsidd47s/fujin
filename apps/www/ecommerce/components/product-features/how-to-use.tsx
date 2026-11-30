"use client"

import * as React from "react"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { AutoAdvanceToggle, FeaturePage, useAutoAdvance } from "./shared"

const store = stores.food
const product = store.products.find(
  (candidate) => candidate.id === "food-ceramic-cone-dripper"
)
const title = product?.title ?? "Ceramic Cone Dripper 02"

type Step = {
  title: string
  /** Where the step sits on the brew clock. */
  time: string
  body: string
  image: StoreImageData | undefined
}

/*
 * Two cups on the 02: 22 g of coffee to 350 g of water. The steps follow
 * the product's own advice (pre-heat with the kettle, size 02 papers, one
 * large outlet that responds to how fast you pour).
 */
const steps: Step[] = [
  {
    title: "Rinse the paper",
    time: "Before you start",
    body: "Fold the seam of a size 02 paper and seat it in the cone. Pour hot water through to rinse out the paper taste and warm the porcelain, then tip that water away.",
    image: product?.images[0],
  },
  {
    title: "Let it bloom",
    time: "0:00 – 0:40",
    body: "Add 22 g of coffee, ground like coarse sand, and level the bed. Pour 50 g of water just off the boil and wait while it rises and settles.",
    image: product?.images[1],
  },
  {
    title: "Pour in stages",
    time: "0:40 – 2:15",
    body: "Pour in slow spirals to 200 g, pause, then on to 350 g. Pour slower to slow the flow; the single outlet follows your hand.",
    image: product?.images[2],
  },
  {
    title: "Serve",
    time: "By 3:00",
    body: "The bed should drain by about three minutes and finish flat. Give the server a swirl and pour while it is at its brightest.",
    image: store.lifestyle[0],
  },
]

const ADVANCE_MS = 6000
// The bar is the timer: it grows across the panel, then the next step opens.
const barKeyframes: Keyframe[] = [
  { transform: "scaleX(0)" },
  { transform: "scaleX(1)" },
]

function HowToUseFeatures() {
  const {
    index,
    stepped,
    select,
    paused,
    togglePaused,
    autoplay,
    rootRef,
    progressRef,
    engageProps,
  } = useAutoAdvance<HTMLDivElement>({
    count: steps.length,
    interval: ADVANCE_MS,
    keyframes: barKeyframes,
    // On a phone the steps stack and the open one pushes the rest down, so
    // only the shopper opens them there.
    autoplayWhen: "(min-width: 768px)",
  })

  // The open step takes most of the row; the others keep a readable sliver.
  const columns = steps
    .map((_, position) => (position === index ? "3.4fr" : "1fr"))
    .join(" ")

  return (
    <section
      ref={rootRef}
      data-slot="product-features"
      aria-labelledby="how-to-use-title"
      className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-12"
      {...engageProps}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
            How to use
          </p>
          <h2
            id="how-to-use-title"
            className="mt-2 font-serif text-3xl leading-tight md:text-4xl"
          >
            Two cups on the 02, in three minutes
          </h2>
        </div>
        {/* Keeps its space when there is no timer, so nothing reflows. */}
        <AutoAdvanceToggle
          paused={paused}
          onToggle={togglePaused}
          label="brew guide"
          className={cn(!autoplay && "invisible max-md:hidden")}
        />
      </div>

      <ol
        data-slot="how-to-use-steps"
        // Columns animate between fractions: a moving row inside a fixed
        // box, so nothing outside it shifts.
        style={{ gridTemplateColumns: columns }}
        className="ease-in-out-cubic mt-6 flex flex-col border-t motion-reduce:transition-none md:mt-8 md:grid md:h-[26rem] md:gap-3 md:border-t-0 md:transition-[grid-template-columns] md:duration-400"
      >
        {steps.map((step, position) => {
          const active = position === index
          const number = String(position + 1).padStart(2, "0")
          return (
            <li
              key={step.title}
              data-slot="how-to-use-step"
              data-active={active}
              className="group/step relative isolate flex min-w-0 flex-col border-b md:justify-end md:overflow-hidden md:rounded-xl md:border-b-0 md:bg-muted"
            >
              {step.image ? (
                <div
                  aria-hidden
                  className="absolute inset-0 -z-10 hidden md:block"
                >
                  <StoreImage
                    image={step.image}
                    sizes="(min-width: 1152px) 560px, 50vw"
                    maxWidth={1080}
                    alt=""
                  />
                  {/* A plain scrim so the white type reads on bright tiles. */}
                  <div className="absolute inset-0 bg-black/45 transition-colors duration-400 group-data-[active=true]/step:bg-black/15" />
                </div>
              ) : null}

              <div
                className={cn(
                  "flex flex-col gap-1 py-4 md:p-5 md:text-white",
                  // The open step's text sits on its own dark panel, so it
                  // reads at AA contrast on the palest photograph.
                  active &&
                    "md:m-4 md:self-start md:rounded-lg md:bg-black/60 md:p-4"
                )}
              >
                <p className="flex items-center gap-3 text-xs tabular-nums md:flex-col md:items-start md:gap-1 group-data-[active=true]/step:md:flex-row group-data-[active=true]/step:md:items-center group-data-[active=true]/step:md:gap-3">
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-full border text-[0.6875rem] font-semibold transition-colors duration-250 md:border-white/70",
                      active &&
                        "border-foreground bg-foreground text-background md:border-white md:bg-white md:text-black"
                    )}
                  >
                    {number}
                  </span>
                  <span className="text-muted-foreground md:text-white/80">
                    {step.time}
                  </span>
                </p>
                <h3 className="text-base font-medium md:text-lg">
                  <button
                    type="button"
                    id={`how-to-use-step-${position}`}
                    aria-expanded={active}
                    aria-controls={`how-to-use-panel-${position}`}
                    onClick={() => select(position)}
                    className={cn(
                      "min-h-6 cursor-pointer rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring md:focus-visible:ring-white",
                      // A closed step is one big target: the whole tile.
                      !active &&
                        "after:absolute after:inset-0 after:rounded-xl max-md:after:rounded-none",
                      // Grows wider than the label so the row is easy to hit.
                      "max-md:w-full"
                    )}
                  >
                    {/*
                     * The label turns on its side in a closed column. The
                     * rotation sits on this span: on the button it would
                     * trap the stretched ::after inside the button's box.
                     */}
                    <span
                      className={cn(
                        "block",
                        !active && "md:rotate-180 md:[writing-mode:vertical-rl]"
                      )}
                    >
                      {step.title}
                    </span>
                  </button>
                </h3>

                <div
                  id={`how-to-use-panel-${position}`}
                  role="region"
                  aria-labelledby={`how-to-use-step-${position}`}
                  hidden={!active}
                  className="md:w-80 md:max-w-full"
                >
                  <motion.div
                    // A newly opened step settles in once its column has
                    // mostly grown; the first is there from the start.
                    initial={stepped ? { opacity: 0, y: 8 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: duration.base,
                      ease: ease.out,
                      delay: stepped ? 0.18 : 0,
                    }}
                    className="flex flex-col gap-3 pt-1 pb-1"
                  >
                    {step.image ? (
                      <div className="overflow-hidden rounded-lg bg-muted md:hidden">
                        <StoreImage
                          image={step.image}
                          ratio={4 / 3}
                          sizes="100vw"
                          maxWidth={828}
                        />
                      </div>
                    ) : null}
                    <p className="text-sm leading-relaxed text-muted-foreground md:text-white/90">
                      {step.body}
                    </p>
                  </motion.div>
                  {active && autoplay ? (
                    <div
                      aria-hidden
                      className="mt-3 h-0.5 overflow-hidden rounded-full bg-white/30"
                    >
                      <div
                        ref={progressRef}
                        className="h-full origin-left bg-white"
                        style={{ transform: "scaleX(0)" }}
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default function Preview() {
  return (
    <FeaturePage
      store={store}
      product={title}
      hint="On a wide screen the steps open in turn; hover or Pause holds them. Choose any step to open it."
    >
      <HowToUseFeatures />
    </FeaturePage>
  )
}
