"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { Price } from "@/ecommerce/ui/price"

import { ComparisonSlider, type ComparisonSide } from "./compare"
import { DemoPage } from "./demo-page"

const store = stores.home
const throwProduct = store.products.find(
  (product) => product.handle === "merino-throw"
)

/*
 * The same Olive throw on the same chair, photographed in soft studio
 * daylight and again in low afternoon sun. The second frame was shot a
 * little wider, so it is scaled and shifted until the chair sits in the
 * same place on both sides of the divider.
 */
const daylight: ComparisonSide | undefined = throwProduct?.images[0] && {
  image: throwProduct.images[0],
  label: "Soft daylight",
  placement: { width: "100%", left: "0%", top: "-10%" },
}
const afternoon: ComparisonSide | undefined = throwProduct?.images[1] && {
  image: throwProduct.images[1],
  label: "Afternoon sun",
  placement: { width: "109%", left: "-6.3%", top: "-21.3%" },
}

function ColourInTwoLights() {
  const [position, setPosition] = React.useState(50)

  if (!throwProduct || !daylight || !afternoon) return null

  return (
    <section
      data-slot="before-after-section"
      aria-labelledby="two-lights-title"
      className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 md:items-center md:gap-14 md:px-8 md:py-8"
    >
      <ComparisonSlider
        before={daylight}
        after={afternoon}
        value={position}
        onValueChange={setPosition}
        label="Compare the Olive throw in soft daylight and afternoon sun"
        sizes="(min-width: 768px) 560px, 100vw"
        className="w-full md:max-w-[26rem] md:justify-self-end"
      />

      <div className="max-w-md">
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          {throwProduct.title} · Olive
        </p>
        <h2
          id="two-lights-title"
          className="mt-3 font-serif text-3xl tracking-tight text-balance md:text-4xl"
        >
          One colour, two lights
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
          Olive reads soft and grey-green in even daylight and deepens towards
          moss in low sun. Drag across the photo, or use the arrow keys, to see
          the same throw on the same chair in both.
        </p>
        <p className="mt-4 border-l-2 pl-3 text-xs leading-relaxed text-muted-foreground">
          Two photographs from one shoot, shown to compare colour. This is not a
          before-and-after.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Price price={throwProduct.price} className="text-lg" />
          <a
            href="#"
            onClick={(event) => event.preventDefault()}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            View the throw
            <ArrowRightIcon aria-hidden className="size-4" />
          </a>
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Seating", "Lighting", "Ceramics", "Table", "Textiles"]}
      hint="Drag or tap across the photo. From the keyboard, Tab to it and use the arrow keys, Page Up, Page Down, Home and End."
    >
      <ColourInTwoLights />
    </DemoPage>
  )
}
