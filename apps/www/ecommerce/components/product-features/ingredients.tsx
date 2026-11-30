"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/fujin/ui/tabs"

import {
  AutoAdvanceToggle,
  FeaturePage,
  stayOnPage,
  useAutoAdvance,
} from "./shared"

const store = stores.beauty
const product = store.products.find(
  (candidate) => candidate.id === "beauty-night-renewal-serum"
)

type Active = {
  name: string
  /** As it appears on the ingredient list. */
  inci: string
  concentration: string
  what: string
  why: string
  image: StoreImageData | undefined
}

/*
 * The serum's four actives, written to match its product copy (1% bakuchiol,
 * copper tripeptide, 4% niacinamide, nightly use from day one). Claims stay
 * cosmetic: how skin looks and feels, never what it treats.
 */
const actives: Active[] = [
  {
    name: "Bakuchiol",
    inci: "Bakuchiol",
    concentration: "1%",
    what: "A plant compound from the seeds of the babchi plant, Psoralea corylifolia, extracted without solvents.",
    why: "It gives the serum the evening role a retinoid would, smoothing the look of texture overnight, but gently enough to use every night from the first week.",
    image: product?.images[0],
  },
  {
    name: "Copper peptide",
    inci: "Copper tripeptide-1",
    concentration: "0.1%",
    what: "A three-amino-acid peptide bound to copper, made in the lab to match one that occurs in skin.",
    why: "It works alongside the bakuchiol for skin that looks firmer and bouncier by morning, and stays stable at the serum's pH.",
    image: product?.images[2],
  },
  {
    name: "Niacinamide",
    inci: "Niacinamide",
    concentration: "4%",
    what: "Vitamin B3 in its water-soluble form, the reason the serum feels like water rather than oil.",
    why: "It evens the look of tone and supports the skin's own barrier. We keep it at 4%, below the levels some people find flushes their skin.",
    image: product?.images[1],
  },
  {
    name: "Panthenol",
    inci: "Panthenol",
    concentration: "2%",
    what: "Provitamin B5, a humectant that draws water into the surface of the skin and holds it there.",
    why: "It keeps skin comfortable while it gets used to a new active, and lets the serum sit under a night cream without pilling.",
    image: store.lifestyle[1],
  },
]

const ADVANCE_MS = 5000
const RING_RADIUS = 21
const RING_LENGTH = 2 * Math.PI * RING_RADIUS
// The ring is the timer: it fills over the interval, then the step advances.
const ringKeyframes: Keyframe[] = [
  { strokeDashoffset: RING_LENGTH },
  { strokeDashoffset: 0 },
]

function IngredientsFeatures() {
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
  } = useAutoAdvance<SVGCircleElement>({
    count: actives.length,
    interval: ADVANCE_MS,
    keyframes: ringKeyframes,
    // Phones get no timer: the panel would change under the reader's thumb.
    autoplayWhen: "(min-width: 768px)",
  })
  const active = actives[index]

  return (
    <section
      ref={rootRef}
      data-slot="product-features"
      aria-labelledby="ingredients-title"
      className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:grid-rows-[auto_auto] md:gap-x-10 md:px-8 md:py-12 lg:gap-x-16"
      {...engageProps}
    >
      <div className="flex items-start justify-between gap-4 md:col-start-2 md:row-start-1 md:self-end">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
            Key actives
          </p>
          <h2
            id="ingredients-title"
            className="mt-2 font-serif text-3xl leading-tight md:text-4xl"
          >
            What is inside {product?.title ?? "the serum"}
          </h2>
        </div>
        {/*
         * Under reduced motion nothing advances, so there is nothing to
         * pause; the button keeps its space so the heading never reflows.
         */}
        <AutoAdvanceToggle
          paused={paused}
          onToggle={togglePaused}
          label="ingredient tour"
          className={cn("mt-1", !autoplay && "invisible")}
        />
      </div>

      <div
        data-slot="product-features-media"
        className="relative aspect-16/10 overflow-hidden rounded-xl bg-muted md:col-start-1 md:row-span-2 md:row-start-1 md:aspect-square md:self-center"
      >
        {/*
         * The photographs cross-fade in place: same box, same crop, so the
         * eye stays on the text while the picture changes behind it.
         */}
        <AnimatePresence initial={false}>
          {active?.image ? (
            <motion.div
              key={index}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: duration.slow, ease: ease.inOut }}
            >
              <StoreImage
                image={active.image}
                sizes="(min-width: 1152px) 460px, (min-width: 768px) 42vw, 100vw"
                maxWidth={1080}
                alt=""
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
        <span
          aria-hidden
          className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white tabular-nums"
        >
          {active?.inci} · {active?.concentration}
        </span>
      </div>

      <div className="flex min-w-0 flex-col gap-6 md:col-start-2 md:row-start-2">
        <Tabs
          value={index}
          onValueChange={(value) => select(Number(value))}
          className="gap-6"
        >
          <TabsList
            variant="line"
            aria-label="Key actives"
            className="grid w-full grid-cols-4 items-start gap-0 border-b-0"
          >
            {actives.map((item, position) => {
              const selected = position === index
              return (
                <TabsTrigger
                  key={item.name}
                  value={position}
                  data-slot="product-features-tab"
                  className="flex h-auto min-w-0 cursor-pointer flex-col items-center gap-2 rounded-lg px-1 py-2 text-center whitespace-normal after:hidden"
                >
                  <span
                    aria-hidden
                    className="relative grid size-12 place-items-center"
                  >
                    <svg
                      viewBox="0 0 48 48"
                      className="absolute inset-0 size-12 -rotate-90"
                    >
                      <circle
                        cx="24"
                        cy="24"
                        r={RING_RADIUS}
                        fill="none"
                        strokeWidth="1.5"
                        className="stroke-border"
                      />
                      {selected && autoplay ? (
                        <circle
                          ref={progressRef}
                          cx="24"
                          cy="24"
                          r={RING_RADIUS}
                          fill="none"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeDasharray={RING_LENGTH}
                          strokeDashoffset={RING_LENGTH}
                          className="stroke-foreground"
                        />
                      ) : null}
                    </svg>
                    <span
                      className={cn(
                        "grid size-9 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors duration-250",
                        selected
                          ? "bg-foreground text-background"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {String(position + 1).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="text-xs leading-tight font-medium sm:text-sm">
                    {item.name}
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {item.concentration}
                  </span>
                </TabsTrigger>
              )
            })}
          </TabsList>

          {actives.map((item, position) => (
            <TabsContent
              key={item.name}
              value={position}
              data-slot="product-features-panel"
              className="min-h-56 rounded-xl border p-5 md:p-6"
            >
              <motion.div
                // Only the text of a newly chosen active rises in; the first
                // one is there before any script runs.
                initial={stepped ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: duration.base, ease: ease.out }}
                className="flex flex-col gap-4"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-2xl">{item.name}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      INCI: {item.inci}
                    </p>
                  </div>
                  <p className="text-right">
                    <span className="block text-3xl font-semibold tracking-tight tabular-nums">
                      {item.concentration}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      of the formula
                    </span>
                  </p>
                </div>
                <dl className="grid gap-3 text-sm sm:grid-cols-2 sm:gap-5">
                  <div>
                    <dt className="font-medium">What it is</dt>
                    <dd className="mt-1 leading-relaxed text-muted-foreground">
                      {item.what}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium">Why it is in</dt>
                    <dd className="mt-1 leading-relaxed text-muted-foreground">
                      {item.why}
                    </dd>
                  </div>
                </dl>
              </motion.div>
            </TabsContent>
          ))}
        </Tabs>

        <a
          href="#"
          onClick={stayOnPage}
          className="inline-flex min-h-6 w-fit items-center rounded-sm text-sm font-medium underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring"
        >
          Full ingredient list
        </a>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <FeaturePage
      store={store}
      product={product?.title ?? "Serum"}
      hint="The ring fills, then the next active opens. Hover, focus or Pause holds it; choosing one stops the tour."
    >
      <IngredientsFeatures />
    </FeaturePage>
  )
}
