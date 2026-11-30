"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import {
  animate,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { cn } from "@/lib/utils"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/fujin/ui/tabs"

import { ComparisonSlider, type ComparisonSide } from "./compare"
import { DemoPage } from "./demo-page"

const store = stores.beauty
const balm = store.products.find(
  (product) => product.handle === "tinted-lip-balm"
)

/*
 * Two shades of the same balm, photographed separately. Both photos are
 * enlarged and shifted so the open tins sit in the same place, which turns
 * two hand shots into a close comparison of the balm itself.
 */
const bare: ComparisonSide | undefined = balm?.images[0] && {
  image: balm.images[0],
  label: "Bare",
  placement: { width: "200%", left: "-99.2%", top: "-41.6%" },
}
const roseClay: ComparisonSide | undefined = balm?.images[1] && {
  image: balm.images[1],
  label: "Rose Clay",
  placement: { width: "252%", left: "-77.7%", top: "-57.8%" },
}

const aspects = [
  {
    id: "colour",
    label: "Colour",
    changes: true,
    body: "Bare is clear gold in the tin and leaves no colour behind. Rose Clay carries a sheer wash of iron-oxide colour: a soft rose rather than a lipstick.",
  },
  {
    id: "finish",
    label: "Finish",
    changes: false,
    body: "Both are firm in the tin, melt at the touch of a fingertip and leave a soft sheen rather than a gloss.",
  },
  {
    id: "formula",
    label: "Formula",
    changes: false,
    body: "Beeswax, shea butter and castor oil, lightly flavoured with sweet orange oil, in a 15 g aluminium tin that is fully recyclable. The only addition in Rose Clay is the tint.",
  },
] as const

const jumpClassName =
  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background [&_svg]:size-4"

function ShadeComparison() {
  const reducedMotion = useReducedMotion()
  const [position, setPosition] = React.useState(50)
  const animation = React.useRef<AnimationPlaybackControls | null>(null)

  // The jump buttons glide the divider to an end, so it is clear the photo
  // underneath was there all along; the shopper's own dragging never eases.
  const jumpTo = (target: number) => {
    animation.current?.stop()
    if (reducedMotion) {
      setPosition(target)
      return
    }
    animation.current = animate(position, target, {
      duration: duration.slow,
      ease: ease.inOut,
      onUpdate: (latest) => setPosition(Math.round(latest)),
    })
  }

  if (!balm || !bare || !roseClay) return null

  return (
    <section
      data-slot="before-after-section"
      aria-labelledby="shades-title"
      className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 md:items-center md:gap-14 md:px-8 md:py-8"
    >
      <div className="flex w-full flex-col gap-3 md:max-w-[24rem] md:justify-self-end">
        <ComparisonSlider
          before={bare}
          after={roseClay}
          value={position}
          onValueChange={(value) => {
            animation.current?.stop()
            setPosition(value)
          }}
          label="Compare the Bare and Rose Clay shades"
          sizes="(min-width: 768px) 980px, 260vw"
        />
        <div
          role="group"
          aria-label="Jump to a shade"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          <button
            type="button"
            aria-pressed={position === 100}
            className={jumpClassName}
            onClick={() => jumpTo(100)}
          >
            <ArrowLeftIcon aria-hidden />
            Bare
          </button>
          <button
            type="button"
            aria-pressed={position === 50}
            className={jumpClassName}
            onClick={() => jumpTo(50)}
          >
            Half and half
          </button>
          <button
            type="button"
            aria-pressed={position === 0}
            className={jumpClassName}
            onClick={() => jumpTo(0)}
          >
            Rose Clay
            <ArrowRightIcon aria-hidden />
          </button>
        </div>
      </div>

      <div className="max-w-md">
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          {balm.title} · two shades
        </p>
        <h2
          id="shades-title"
          className="mt-3 font-serif text-3xl tracking-tight text-balance md:text-4xl"
        >
          Bare or Rose Clay
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The same balm in both tins. Only the colour changes.
        </p>

        <Tabs defaultValue="colour" className="mt-5 gap-4">
          <TabsList variant="line" className="w-full justify-start">
            {aspects.map((aspect) => (
              <TabsTrigger key={aspect.id} value={aspect.id} className="h-9">
                {aspect.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {aspects.map((aspect) => (
            <TabsContent key={aspect.id} value={aspect.id} className="min-h-28">
              <p
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
                  aspect.changes
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {aspect.changes ? "Differs between shades" : "Same in both"}
              </p>
              <p className="mt-3 leading-relaxed">{aspect.body}</p>
            </TabsContent>
          ))}
        </Tabs>

        <p className="mt-4 border-l-2 pl-3 text-xs leading-relaxed text-muted-foreground">
          Two shades photographed separately and lined up by the tin. A shade
          comparison, not a before-and-after.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Price
            price={balm.price}
            compareAtPrice={balm.compareAtPrice}
            showSaving
            className="text-lg"
          />
          <a
            href="#"
            onClick={(event) => event.preventDefault()}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Choose your shade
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
      links={["Face", "Body", "Bath & hand", "Home", "Journal"]}
      hint="Drag across the tins, or use the shade buttons to glide to either side. The tabs explain what differs."
    >
      <ShadeComparison />
    </DemoPage>
  )
}
