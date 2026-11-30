"use client"

import * as React from "react"
import { stagger, useAnimate, useInView, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { findProduct, stayOnPage } from "./shared"

const store = stores.fashion
const product = findProduct(store, "lo-hale-wrap-coat")

/*
 * Each line is a fact about this coat that the product copy already states
 * (Biella cloth, unlined double-faced construction, hand-felled seams) or a
 * store service with its terms in the line itself. No line claims more than
 * the product page can back up.
 */
const checks = [
  {
    title: "Cloth woven in Biella, Italy",
    detail: "80% virgin wool, 20% cashmere",
  },
  {
    title: "Unlined, double-faced construction",
    detail: "No lining to wear through or bag out",
  },
  {
    title: "Every seam felled by hand",
    detail: "Finished inside as neatly as out",
  },
  {
    title: "Free repairs for two years",
    detail: "Seams, buttons and belt loops",
  },
  {
    title: "Packed without plastic",
    detail: "Recycled card and a cotton garment bag",
  },
]

/*
 * The ticks draw themselves, one after another, the first time the list is
 * well into view: each stroke takes 350ms (ease-out) and starts 120ms after
 * the last, so five finish in under a second. The server renders them drawn,
 * so the list is complete without script, and under reduced motion nothing
 * is redrawn.
 */
function useDrawnTicks() {
  const [scope, animate] = useAnimate<HTMLUListElement>()
  const inView = useInView(scope, { once: true, amount: 0.6 })
  const reducedMotion = useReducedMotion()

  React.useEffect(() => {
    if (!inView || reducedMotion !== false) return
    animate(
      "[data-tick]",
      { pathLength: [0, 1], opacity: [0, 1] },
      {
        duration: duration.slow - 0.05,
        ease: ease.out,
        delay: stagger(0.12),
      }
    )
  }, [inView, reducedMotion, animate])

  return scope
}

function ChecklistTrustBadges() {
  const scope = useDrawnTicks()

  return (
    <section
      data-slot="trust-badges"
      aria-labelledby="checklist-title"
      className="flex flex-col gap-4"
    >
      <div>
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          {product.title}
        </p>
        <h2
          id="checklist-title"
          className="mt-1.5 font-serif text-2xl leading-tight md:text-3xl"
        >
          Made to be worn for a decade
        </h2>
      </div>
      <ul ref={scope} className="flex flex-col">
        {checks.map((item) => (
          <li
            key={item.title}
            data-slot="trust-badges-check"
            className="flex items-start gap-3 border-t py-2 first:border-t-0 first:pt-0"
          >
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-background">
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-3.5"
              >
                <path data-tick d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-medium">{item.title}</span>
              <span className="text-xs text-muted-foreground">
                {item.detail}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <a
        href="#"
        onClick={stayOnPage}
        className="inline-flex min-h-6 w-fit items-center rounded-sm text-sm font-medium underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring"
      >
        Care and repairs
      </a>
    </section>
  )
}

export default function Preview() {
  const image = product.images[1] ?? product.images[0]
  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4 py-8 md:px-8">
      <div className="grid w-full max-w-3xl items-center gap-8 md:grid-cols-[17rem_minmax(0,1fr)] md:gap-12">
        {image ? (
          <div className="hidden overflow-hidden rounded-xl bg-muted md:block">
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="272px"
              maxWidth={640}
            />
          </div>
        ) : null}
        <ChecklistTrustBadges />
      </div>
    </div>
  )
}
