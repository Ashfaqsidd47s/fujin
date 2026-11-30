"use client"

import * as React from "react"
import { useInView } from "motion/react"

import { stores, type StoreImage as StoreImageData } from "@/ecommerce/data"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage, SectionLink } from "./demo-page"

const store = stores.home

const rows: {
  eyebrow: string
  title: string
  body: string
  link: string
  image: StoreImageData
}[] = [
  {
    eyebrow: "Table",
    title: "Oak that has had time to settle",
    body: "Our tables are cut from reclaimed elm and oak that has air-dried for two years before a single joint is made. It is why they stay flat through a damp winter and a dry summer.",
    link: "Shop dining tables",
    image: store.lifestyle[1]!,
  },
  {
    eyebrow: "Seating",
    title: "Wool you will want to sink into",
    body: "Bouclé and merino from a family mill in West Yorkshire, woven tight enough to shrug off a cat and soft enough to fall asleep on.",
    link: "Shop sofas and chairs",
    image: store.lifestyle[2]!,
  },
  {
    eyebrow: "Ceramics",
    title: "Thrown one at a time",
    body: "Every vessel comes off the wheel a little different from the last, and is glazed by the person who threw it. We think that is the point.",
    link: "Shop ceramics",
    image: store.lifestyle[5]!,
  },
]

/*
 * The photograph opens from an inset frame to its full size the first time
 * a third of it is on screen, while the image inside settles from a slight
 * zoom, so the two read as one movement. All of it lives behind
 * `motion-safe:`: with reduced motion the photograph is simply there, and
 * before JavaScript runs it is visible, only inset.
 */
function UnclipImage({
  image,
  className,
}: {
  image: StoreImageData
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.35 })

  return (
    <div
      ref={ref}
      data-slot="image-with-text-media"
      data-revealed={inView ? "" : undefined}
      className={cn(
        "group/media overflow-hidden bg-muted",
        "motion-safe:ease-out-quint motion-safe:transition-[clip-path] motion-safe:duration-700",
        "motion-safe:[clip-path:inset(9%_9%_9%_9%)] motion-safe:data-revealed:[clip-path:inset(0%_0%_0%_0%)]",
        className
      )}
    >
      <StoreImage
        image={image}
        ratio={1}
        sizes="(min-width: 1152px) 600px, (min-width: 768px) 55vw, 100vw"
        className="motion-safe:ease-out-quint motion-safe:scale-[1.12] motion-safe:transition-[scale] motion-safe:duration-700 motion-safe:group-data-revealed/media:scale-100"
      />
    </div>
  )
}

function AlternatingImageWithText() {
  return (
    <section
      data-slot="image-with-text"
      aria-labelledby="image-with-text-alternating-title"
      className="mx-auto w-full max-w-6xl px-5 py-14 md:px-10 md:py-20"
    >
      <h2 id="image-with-text-alternating-title" className="sr-only">
        How {store.name} pieces are made
      </h2>
      <ol className="flex flex-col gap-16 md:gap-28">
        {rows.map((row, index) => {
          const flipped = index % 2 === 1
          return (
            <li
              key={row.title}
              data-slot="image-with-text-row"
              className="grid items-center gap-7 md:grid-cols-12 md:gap-12"
            >
              <UnclipImage
                image={row.image}
                className={cn("md:col-span-7", flipped && "md:col-start-6")}
              />
              <div
                data-slot="image-with-text-content"
                className={cn(
                  "md:col-span-5 lg:px-6",
                  flipped && "md:col-start-1 md:row-start-1"
                )}
              >
                <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  <span className="tabular-nums">0{index + 1}</span>
                  <span aria-hidden className="mx-2">
                    ·
                  </span>
                  {row.eyebrow}
                </p>
                <h3 className="mt-4 font-serif text-3xl leading-tight tracking-tight text-balance md:text-4xl">
                  {row.title}
                </h3>
                <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
                  {row.body}
                </p>
                <SectionLink className="mt-5">{row.link}</SectionLink>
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
    <DemoPage
      store={store}
      hint="Scroll down: each photograph opens out from an inset frame as it arrives. With reduced motion they are simply there."
    >
      <AlternatingImageWithText />
    </DemoPage>
  )
}
