"use client"

import { stores } from "@/ecommerce/data"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { Eyebrow, findProduct, PageHeader } from "./shared"

const store = stores.tech
const product = findProduct(store, "h1-wireless-headphones")
const [, lifestyle] = store.lifestyle

const specGroups: { title: string; specs: [string, string][] }[] = [
  {
    title: "Sound",
    specs: [
      ["Drivers", "40 mm dynamic"],
      ["Noise cancelling", "Adaptive, 8 microphones"],
      ["Codecs", "aptX Adaptive, AAC, SBC"],
    ],
  },
  {
    title: "Battery",
    specs: [
      ["Playback", "30 h, noise cancelling on"],
      ["Quick charge", "5 min for 2 h"],
      ["Charging", "USB-C, 2 h to full"],
    ],
  },
  {
    title: "Connectivity",
    specs: [
      ["Bluetooth", "5.3, multipoint"],
      ["Wired", "USB-C audio, 3.5 mm"],
      ["Range", "Up to 10 m"],
    ],
  },
  {
    title: "Build",
    specs: [
      ["Weight", "298 g"],
      ["Cups", "Machined aluminium"],
      ["Cushions", "Memory foam, replaceable"],
    ],
  },
]

const inTheBox =
  "Headphones, felt travel case, USB-C cable, 3.5 mm cable, flight adaptor"

const story = [
  {
    heading: "Quiet that follows you",
    text: "Eight microphones listen to the room every few seconds and retune the noise cancelling to match: a train carriage, an open office, a kitchen with the extractor on. Transparency mode lets the world back in with one press on the left cup, without taking the headphones off.",
  },
  {
    heading: "Thirty hours, then five minutes",
    text: "A full charge lasts a long working week with noise cancelling on. When you forget, five minutes on any USB-C charger gives two more hours, and the headphones keep playing over the cable while they charge.",
  },
  {
    heading: "Made to be kept",
    text: "The cushions are held by magnets and lift off in a second, so a worn pair is a small replacement rather than a new set of headphones. The battery can be changed by our service team, and every pair carries a two-year guarantee.",
  },
]

/*
 * The specifications sit in a sticky column beside the story, so the facts
 * are always in view while the shopper reads why they matter. The column is
 * deliberately shorter than the screen: a sticky panel taller than the
 * viewport hides its own last rows.
 */
function SpecColumns() {
  return (
    <div
      data-slot="product-details"
      className="grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-12 lg:gap-16"
    >
      <div data-slot="product-details-story" className="flex flex-col gap-8">
        <a
          href="#specifications"
          className="w-fit rounded-sm text-sm underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring md:hidden"
        >
          Jump to specifications
        </a>
        <p className="text-lg leading-relaxed">{product.description}</p>
        {story.slice(0, 1).map((part) => (
          <section key={part.heading} className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold tracking-tight">
              {part.heading}
            </h2>
            <p className="leading-relaxed text-muted-foreground">{part.text}</p>
          </section>
        ))}
        {lifestyle ? (
          <div className="overflow-hidden rounded-xl">
            <StoreImage
              image={lifestyle}
              ratio={3 / 2}
              sizes="(min-width: 1152px) 600px, (min-width: 768px) 55vw, 100vw"
            />
          </div>
        ) : null}
        {story.slice(1).map((part) => (
          <section key={part.heading} className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold tracking-tight">
              {part.heading}
            </h2>
            <p className="leading-relaxed text-muted-foreground">{part.text}</p>
          </section>
        ))}
      </div>

      <aside
        id="specifications"
        data-slot="product-details-specs"
        aria-labelledby="specifications-title"
        className="scroll-mt-6 md:sticky md:top-6 md:self-start"
      >
        <div className="flex flex-col gap-4 rounded-xl border bg-muted/40 p-5">
          <h2
            id="specifications-title"
            className="text-lg font-semibold tracking-tight"
          >
            Specifications
          </h2>
          {specGroups.map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              <h3 className="text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
                {group.title}
              </h3>
              <dl className="text-sm">
                {group.specs.map(([term, detail]) => (
                  <div
                    key={term}
                    className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 border-b border-border/70 py-1 last:border-b-0"
                  >
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd>{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <div className="flex flex-col gap-1 border-t pt-4 text-sm">
            <h3 className="text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
              In the box
            </h3>
            <p>{inTheBox}</p>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default function Preview() {
  const image = product.images[0]

  return (
    <>
      <PageHeader
        storeName={store.name}
        links={["Headphones", "Speakers", "Desk", "Lighting", "Support"]}
        brandClassName="text-xl font-semibold tracking-tight"
      />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-6 md:gap-10 md:px-8 md:py-10">
        <header className="flex items-center gap-4 border-b pb-6">
          {image ? (
            <div className="w-16 shrink-0 overflow-hidden rounded-lg md:w-20">
              <StoreImage image={image} ratio={1} sizes="80px" maxWidth={240} />
            </div>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Eyebrow>Details and specifications</Eyebrow>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              {product.title}
            </h1>
          </div>
          <div className="hidden flex-col items-end gap-1 sm:flex">
            <Price price={product.price} className="text-lg" />
            <Rating
              value={product.rating.average}
              count={product.rating.count}
            />
          </div>
        </header>
        <SpecColumns />
      </div>
    </>
  )
}
