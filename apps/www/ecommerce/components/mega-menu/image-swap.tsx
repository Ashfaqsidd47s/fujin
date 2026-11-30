"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { getProduct, stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { stay, useHeaderCart } from "../header/parts"
import { MegaHeader, MegaMenuPage, type MegaDepartment } from "./mega-header"

const store = stores.beauty

type Entry = {
  title: string
  /** Right-aligned detail: a count or a price. */
  meta: string
  blurb: string
  image?: StoreImageData
}

const collections: Entry[] = store.collections.map((collection) => ({
  title: collection.title,
  meta: `${collection.count} ${collection.count === 1 ? "piece" : "pieces"}`,
  blurb: collection.blurb,
  image: collection.image,
}))

const rituals: Entry[] = [
  "evening-ritual-set",
  "golden-hour-face-oil",
  "night-renewal-serum",
  "rich-night-cream",
  "amber-body-oil",
].flatMap((handle) => {
  const product = getProduct(handle)
  return product
    ? [
        {
          title: product.title,
          meta: formatMoney(product.price),
          blurb: product.blurb,
          image: product.images[0],
        },
      ]
    : []
})

/*
 * A typographic list beside one large image. Hovering or focusing a line
 * makes it the active one: its words darken, the others recede, and its
 * photograph cross-fades in over the last. Every image is mounted from the
 * start, so the swap never waits on a download.
 */
function ImageSwapPanel({
  entries,
  label,
}: {
  entries: Entry[]
  label: string
}) {
  const [active, setActive] = React.useState(0)
  const current = entries[active]

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:py-10">
      <ul aria-label={label} className="order-2 lg:order-1">
        {entries.map((entry, index) => (
          <li key={entry.title} className="border-b last:border-b-0">
            <a
              href="#"
              onClick={stay}
              data-active={index === active || undefined}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              className={cn(
                "group/entry flex items-baseline justify-between gap-4 rounded-sm py-3 text-muted-foreground transition-colors duration-250 outline-none focus-visible:ring-2 focus-visible:ring-ring lg:py-3.5 data-active:text-foreground"
              )}
            >
              <span className="font-serif text-3xl leading-tight lg:text-[2.75rem]">
                {entry.title}
              </span>
              <span className="flex shrink-0 items-center gap-2 text-sm tabular-nums">
                {entry.meta}
                <ArrowRightIcon
                  aria-hidden
                  className="ease-out-quint size-4 -translate-x-1 opacity-0 transition-[opacity,translate] duration-250 group-data-active/entry:translate-x-0 group-data-active/entry:opacity-100 motion-reduce:transition-opacity"
                />
              </span>
            </a>
          </li>
        ))}
      </ul>

      <figure className="order-1 flex flex-col gap-3 lg:order-2">
        <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-muted lg:aspect-[4/5] lg:max-h-[min(28rem,calc(100svh-16rem))]">
          {entries.map((entry, index) =>
            entry.image ? (
              <StoreImage
                key={entry.title}
                image={entry.image}
                ratio={4 / 5}
                sizes="(min-width: 1024px) 40vw, 100vw"
                maxWidth={1080}
                alt={index === active ? entry.image.alt : ""}
                aria-hidden={index !== active || undefined}
                data-active={index === active || undefined}
                // Cross-fade, with the incoming photo settling from a hair
                // larger. Reduced motion keeps the fade and drops the scale.
                className="ease-in-out-cubic absolute inset-0 scale-[1.04] opacity-0 transition-[opacity,scale] duration-500 motion-reduce:scale-100 motion-reduce:transition-opacity data-active:scale-100 data-active:opacity-100"
              />
            ) : null
          )}
        </div>
        <figcaption className="text-sm text-muted-foreground max-lg:hidden">
          {current?.blurb}
        </figcaption>
      </figure>
    </div>
  )
}

const departments: MegaDepartment[] = [
  {
    id: "shop",
    label: "Shop",
    panel: <ImageSwapPanel entries={collections} label="Collections" />,
  },
  {
    id: "rituals",
    label: "Rituals",
    panel: <ImageSwapPanel entries={rituals} label="Rituals" />,
  },
]

export default function Preview() {
  const cart = useHeaderCart(store)

  return (
    <MegaMenuPage
      title="Slow hours, warm water, amber glass"
      hero={store.heroes[3]}
      hint="Open Shop and run the pointer, or Tab, down the list: the photograph follows."
    >
      <MegaHeader
        store={store}
        departments={departments}
        links={["Journal", "Our lab"]}
        cartCount={cart.count}
      />
    </MegaMenuPage>
  )
}
