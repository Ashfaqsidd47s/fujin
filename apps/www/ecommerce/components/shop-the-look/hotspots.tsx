"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"

import {
  AddButton,
  addedMessage,
  CropSafeMedia,
  isSoldOut,
  OptionChips,
  PinPulse,
  pinClassName,
  pinPosition,
  productById,
  stayOnPage,
  StoreBar,
  useChoice,
  useTransientFlag,
  type Spot,
} from "./shared"

const store = stores.home

// "Living room with a grey sofa and knitted throw, two turned wood side
// tables, a knit pouf and a round woven rug" (portrait, 2:3).
const photo = store.lifestyle[2]!

/*
 * Each pin sits on the item itself, read off the photograph: the sofa's seat
 * cushion, the throw's fringed fold over the right arm, the plate under the
 * succulent, the ribbed drum of the round table and the woven rug in front.
 */
const spots: Spot[] = [
  { product: productById(store, "home-haven-sofa"), x: 0.3, y: 0.595 },
  { product: productById(store, "home-merino-throw"), x: 0.69, y: 0.64 },
  {
    product: productById(store, "home-speckled-dinner-plate"),
    x: 0.445,
    y: 0.672,
  },
  {
    product: productById(store, "home-reclaimed-elm-coffee-table"),
    x: 0.33,
    y: 0.77,
  },
  { product: productById(store, "home-round-jute-rug"), x: 0.22, y: 0.885 },
]

// Desktop crops the photograph square and mobile at 4:5; weighting the crop
// towards the bottom keeps every piece of furniture in frame at both.
const focus = { x: 0.5, y: 0.9 }

const hotspot = PopoverPrimitive.createHandle<unknown>()

function SpotCard({
  spot,
  number,
  bagCount,
  onAdd,
}: {
  spot: Spot
  number: number
  bagCount: number
  onAdd: (spot: Spot, options: Record<string, string>) => void
}) {
  const { product } = spot
  const choice = useChoice(product)
  const [added, flashAdded] = useTransientFlag()
  const [note, setNote] = React.useState("")
  const image = product.images[0]

  const add = () => {
    onAdd(spot, choice.selected)
    flashAdded()
    setNote(addedMessage([product.title], choice.summary, bagCount + 1))
  }

  return (
    <div data-slot="shop-the-look-card" className="flex flex-col gap-4">
      <div className="flex gap-3 pr-6">
        {image ? (
          // Uncropped at the CDN and covered here, so a wide room shot keeps
          // its full height and the piece stays in the thumbnail.
          <div className="aspect-4/5 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
            <StoreImage image={image} sizes="120px" maxWidth={640} alt="" />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs text-muted-foreground">
            <span className="sr-only">Pin </span>
            {number} · {product.type}
          </p>
          <PopoverTitle className="leading-snug">{product.title}</PopoverTitle>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="text-sm"
          />
          <a
            href="#"
            onClick={stayOnPage}
            className="mt-auto w-fit rounded-sm text-xs font-medium underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            View details
          </a>
        </div>
      </div>
      <OptionChips product={product} choice={choice} />
      <div className="flex flex-col gap-1.5">
        <AddButton
          label={`Add to bag · ${formatMoney(product.price)}`}
          unavailableLabel={
            choice.available || product.inventory > 0
              ? "This option is sold out"
              : "Sold out"
          }
          available={choice.available}
          added={added}
          onAdd={add}
        />
        <p
          role="status"
          className="min-h-8 text-xs leading-4 text-muted-foreground"
        >
          {note}
        </p>
      </div>
    </div>
  )
}

function HotspotsShopTheLook({
  bagCount,
  onAdd,
}: {
  bagCount: number
  onAdd: (spot: Spot, options: Record<string, string>) => void
}) {
  const headingId = React.useId()
  // A list row being hovered or focused lights up its pin, so the shopper
  // can see where each piece sits before opening it.
  const [highlighted, setHighlighted] = React.useState<number | null>(null)

  return (
    <section
      data-slot="shop-the-look"
      aria-labelledby={headingId}
      className={cn(
        "mx-auto grid max-w-7xl lg:gap-x-16 lg:gap-y-8 lg:px-8 lg:py-10",
        "[grid-template-areas:'copy'_'media'_'list']",
        "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] lg:[grid-template-areas:'copy_media'_'list_media']"
      )}
    >
      <div
        data-slot="shop-the-look-copy"
        className="flex flex-col gap-3 px-4 pt-8 pb-6 [grid-area:copy] md:px-8 md:pt-10 lg:p-0"
      >
        <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
          Shop the room
        </p>
        <h2
          id={headingId}
          className="font-serif text-3xl leading-tight text-balance md:text-4xl"
        >
          Grey linen and turned wood
        </h2>
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground md:text-base">
          A low linen sofa, a fringed merino throw and a block of reclaimed elm,
          chosen to sit together in soft north light.
        </p>
        <PreviewHint className="mx-0 mt-2 text-left">
          Hover a number to preview a piece, or tap it. Every piece is also in
          the list.
        </PreviewHint>
      </div>

      <div className="[grid-area:media] md:px-8 lg:px-0">
        <CropSafeMedia
          image={photo}
          focus={focus}
          priority
          sizes="(min-width: 1280px) 720px, (min-width: 1024px) 58vw, 100vw"
          className="aspect-[4/5] md:aspect-[4/3] md:rounded-lg lg:aspect-square"
        >
          {spots.map((spot, index) => (
            <PopoverTrigger
              key={spot.product.id}
              handle={hotspot}
              payload={index}
              openOnHover
              // Horizon's hotspot waits 120ms so a pointer passing over the
              // photograph does not flash popovers open.
              delay={120}
              closeDelay={120}
              aria-label={`${index + 1}. ${spot.product.title}, ${formatMoney(spot.product.price)}`}
              data-active={highlighted === index ? "" : undefined}
              className={pinClassName}
              style={pinPosition(spot)}
            >
              <PinPulse order={index} />
              <span aria-hidden className="relative">
                {index + 1}
              </span>
            </PopoverTrigger>
          ))}
        </CropSafeMedia>
      </div>

      <div
        data-slot="shop-the-look-list"
        className="px-4 pt-6 pb-12 [grid-area:list] md:px-8 lg:self-end lg:p-0"
      >
        <h3 className="mb-1 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
          In this room
        </h3>
        <ol className="flex flex-col">
          {spots.map((spot, index) => (
            <li key={spot.product.id} className="border-b last:border-b-0">
              <PopoverTrigger
                handle={hotspot}
                payload={index}
                onPointerEnter={() => setHighlighted(index)}
                onPointerLeave={() => setHighlighted(null)}
                onFocus={() => setHighlighted(index)}
                onBlur={() => setHighlighted(null)}
                className="group/row flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-sm py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  aria-hidden
                  className="flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums transition-colors duration-150 group-hover/row:border-foreground group-data-[popup-open]/row:border-foreground group-data-[popup-open]/row:bg-foreground group-data-[popup-open]/row:text-background"
                >
                  {index + 1}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium underline-offset-4 group-hover/row:underline">
                    {spot.product.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {spot.product.type}
                    {isSoldOut(spot.product) ? " · Sold out" : null}
                  </span>
                </span>
                <Price
                  price={spot.product.price}
                  compareAtPrice={spot.product.compareAtPrice}
                  className="shrink-0 justify-end"
                />
              </PopoverTrigger>
            </li>
          ))}
        </ol>
      </div>

      <Popover handle={hotspot}>
        {({ payload }) => {
          const index = typeof payload === "number" ? payload : null
          const spot = index === null ? undefined : spots[index]
          if (!spot || index === null) return null
          return (
            <PopoverContent
              side="top"
              align="center"
              sideOffset={10}
              showClose
              data-slot="shop-the-look-popover"
              className="ease-out-quint data-[ending-style]:ease-in-quart w-80 max-w-[calc(100vw-2rem)] duration-200 data-[ending-style]:duration-150 motion-reduce:transition-none"
            >
              <SpotCard
                key={spot.product.id}
                spot={spot}
                number={index + 1}
                bagCount={bagCount}
                onAdd={onAdd}
              />
            </PopoverContent>
          )
        }}
      </Popover>
    </section>
  )
}

export default function Preview() {
  const cart = useDemoCart()

  return (
    <div className="min-h-svh bg-background">
      <StoreBar
        store={store}
        links={["Living", "Dining", "Lighting", "Textiles", "Journal"]}
        count={cart.count}
      />
      <HotspotsShopTheLook
        bagCount={cart.count}
        onAdd={(spot, options) => cart.add(spot.product, 1, options)}
      />
    </div>
  )
}
