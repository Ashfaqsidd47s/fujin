"use client"

import * as React from "react"

import { stores, type StoreImage as StoreImageData } from "@/ecommerce/data"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage, StoryLink } from "./demo-page"

const store = stores.tech
const headphones = store.products.find(
  (product) => product.handle === "h1-wireless-headphones"
)!

const steps: { title: string; body: string; image: StoreImageData }[] = [
  {
    title: "Quiet that adjusts to the room",
    body: "Eight microphones listen to the space around you and retune the noise cancelling every few seconds, so a train carriage and a quiet office each get what they need.",
    image: store.lifestyle[0]!,
  },
  {
    title: "Thirty hours on one charge",
    body: "A full week of commuting with noise cancelling switched on. Forgot to charge them? Five minutes on the cable gives you two more hours.",
    image: headphones.images[0]!,
  },
  {
    title: "Weight spread, not clamped",
    body: "A mesh canopy carries the load across the top of your head, and memory foam in a breathable knit keeps the cushions cool through a long afternoon.",
    image: headphones.images[1]!,
  },
  {
    title: "Cushions you can replace",
    body: "The ear cushions are held on by magnets. When they wear, a new pair clicks into place in seconds, and the headphones carry on.",
    image: store.lifestyle[1]!,
  },
]

/*
 * Which step is current: the one crossing the middle of the viewport. One
 * IntersectionObserver with a zero-height band at the centre reports only
 * when a step enters or leaves it, so state changes four times on a full
 * pass instead of on every scroll frame.
 */
function useActiveStep(count: number) {
  const refs = React.useRef<(HTMLElement | null)[]>([])
  const [active, setActive] = React.useState(0)

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = refs.current.indexOf(entry.target as HTMLElement)
          if (index >= 0) setActive(index)
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    )
    for (const element of refs.current) if (element) observer.observe(element)
    return () => observer.disconnect()
  }, [count])

  const register = (index: number) => (element: HTMLElement | null) => {
    refs.current[index] = element
  }

  return { active, register }
}

function PinnedMediaStickyScroll() {
  const { active, register } = useActiveStep(steps.length)

  return (
    <section
      data-slot="sticky-scroll"
      aria-labelledby="sticky-scroll-pinned-title"
      className="mx-auto w-full max-w-6xl px-5 py-12 md:px-10 md:py-20"
    >
      <div className="max-w-xl">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          {headphones.title}
        </p>
        <h2
          id="sticky-scroll-pinned-title"
          className="mt-4 font-serif text-4xl leading-tight tracking-tight text-balance md:text-5xl"
        >
          Built for a long day of listening
        </h2>
      </div>

      {/*
       * Two columns only from md and only when motion is welcome: steps on
       * the left, the pinned photograph on the right. On phones, and with
       * reduced motion, each step carries its own photograph and nothing
       * pins or swaps.
       */}
      <div className="mt-10 md:motion-safe:mt-0 md:motion-safe:grid md:motion-safe:grid-cols-2 md:motion-safe:gap-16 lg:motion-safe:gap-24">
        <ol className="flex flex-col gap-14 md:motion-safe:gap-0 md:motion-safe:pb-[12svh] md:motion-reduce:gap-20">
          {steps.map((step, index) => {
            const current = index === active
            return (
              <li
                key={step.title}
                ref={register(index)}
                data-slot="sticky-scroll-step"
                data-current={current ? "" : undefined}
                className="group/step md:motion-safe:flex md:motion-safe:min-h-[80svh] md:motion-safe:items-center md:motion-reduce:grid md:motion-reduce:grid-cols-2 md:motion-reduce:items-center md:motion-reduce:gap-16"
              >
                <div className="mb-6 overflow-hidden bg-muted md:motion-safe:hidden md:motion-reduce:mb-0">
                  <StoreImage
                    image={step.image}
                    ratio={4 / 5}
                    sizes="(min-width: 768px) 45vw, 100vw"
                  />
                </div>
                <div>
                  {/* The number fills in for the current step, desktop only. */}
                  <span
                    aria-hidden
                    className="inline-flex size-9 items-center justify-center rounded-full border text-xs font-medium tabular-nums transition-colors duration-250 md:motion-safe:group-data-current/step:border-foreground md:motion-safe:group-data-current/step:bg-foreground md:motion-safe:group-data-current/step:text-background"
                  >
                    0{index + 1}
                  </span>
                  <h3 className="mt-5 font-serif text-2xl leading-tight tracking-tight md:text-3xl">
                    <span className="sr-only">Step {index + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>

        <div
          data-slot="sticky-scroll-media"
          aria-hidden
          className="hidden md:motion-safe:block"
        >
          <div className="sticky top-0 flex h-svh items-center">
            <div className="relative aspect-4/5 max-h-[82svh] w-full overflow-hidden bg-muted">
              {/*
               * The incoming photograph fades in over the outgoing one,
               * which waits underneath until covered, so the swap never
               * dips through the background.
               */}
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  data-active={index === active ? "" : undefined}
                  className={cn(
                    "absolute inset-0",
                    index === active
                      ? "ease-out-quint z-10 scale-100 opacity-100 transition-[opacity,scale] duration-400"
                      : "z-0 scale-[1.04] opacity-0 transition-[opacity,scale] delay-400 duration-0"
                  )}
                >
                  <StoreImage
                    image={step.image}
                    ratio={4 / 5}
                    alt=""
                    sizes="(min-width: 1152px) 500px, 42vw"
                  />
                </div>
              ))}
              {/* A solid pill, so the counter reads on pale photographs too. */}
              <div className="absolute inset-x-4 bottom-4 z-20 flex items-center gap-3 rounded-full bg-black/60 px-4 py-2 text-xs font-medium text-white tabular-nums">
                <span>
                  0{active + 1} / 0{steps.length}
                </span>
                <span className="flex flex-1 gap-1.5">
                  {steps.map((step, index) => (
                    <span
                      key={step.title}
                      className={cn(
                        "h-0.5 flex-1 rounded-full transition-colors duration-250",
                        index <= active ? "bg-white" : "bg-white/35"
                      )}
                    />
                  ))}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t pt-6 md:mt-10">
        <p className="text-sm">
          <span className="font-medium">{headphones.title}</span>
          <span aria-hidden className="mx-2 text-muted-foreground">
            ·
          </span>
          <Price price={headphones.price} />
        </p>
        <StoryLink>Shop the H1</StoryLink>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      hint="Scroll through the steps: the photograph stays pinned and changes with each one. On phones and with reduced motion each step has its own photograph."
    >
      <PinnedMediaStickyScroll />
    </DemoPage>
  )
}
