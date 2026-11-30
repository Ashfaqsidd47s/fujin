"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  addedMessage,
  CropSafeMedia,
  isSoldOut,
  PinPulse,
  pinClassName,
  pinPosition,
  productById,
  stayOnPage,
  StoreBar,
  useTransientFlag,
  type Spot,
} from "./shared"

const store = stores.fashion

// "Woman in a camel coat with a checked wool scarf, tan leather tote, brown
// knee boots and dark sunglasses in a white studio" (4:5).
const photo = store.lifestyle[0]!

/*
 * Read off the photograph: the outer edge of the right lens (so the pin
 * does not sit on her face), the coat's front panel by its pocket
 * button, the body of the bag in her right hand and the shaft of the right
 * boot. The scarf has no match in the catalogue, so it has no pin.
 */
const spots: Spot[] = [
  { product: productById(store, "lo-lido-sunglasses"), x: 0.553, y: 0.158 },
  { product: productById(store, "lo-hale-wrap-coat"), x: 0.375, y: 0.42 },
  { product: productById(store, "lo-vela-top-handle-bag"), x: 0.66, y: 0.66 },
  { product: productById(store, "lo-holt-chelsea-boot"), x: 0.548, y: 0.8 },
]

/** The option a shopper must pick before adding: size, waist and so on. */
function sizeOption(product: Product) {
  return product.options.find(
    (option) =>
      option.values.length > 1 && !option.values.some((value) => value.color)
  )
}

function RailCard({
  spot,
  number,
  id,
  active,
  onEngage,
  onRelease,
  onAdd,
}: {
  spot: Spot
  number: number
  id: string
  active: boolean
  onEngage: () => void
  onRelease: () => void
  onAdd: (product: Product, options: Record<string, string>) => void
}) {
  const { product } = spot
  const option = sizeOption(product)
  const soldOut = isSoldOut(product)
  const [size, setSize] = React.useState("")
  const [missing, setMissing] = React.useState(false)
  const [added, flashAdded] = useTransientFlag()
  const selectRef = React.useRef<HTMLSelectElement>(null)
  const errorId = `${id}-error`
  const image = product.images[0]

  const add = () => {
    if (soldOut) return
    if (option && !size) {
      setMissing(true)
      selectRef.current?.focus()
      return
    }
    onAdd(product, {
      ...defaultOptions(product),
      ...(option ? { [option.name]: size } : {}),
    })
    flashAdded()
  }

  return (
    <li
      id={id}
      data-slot="shop-the-look-rail-item"
      data-active={active ? "" : undefined}
      onPointerEnter={onEngage}
      onPointerLeave={onRelease}
      onFocus={onEngage}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onRelease()
      }}
      className={cn(
        // `relative` keeps the visually hidden labels inside the scroller;
        // without it they escape its clipping and widen the page.
        "relative flex w-[82%] max-w-80 shrink-0 snap-start gap-3 rounded-lg border p-2.5 transition-colors duration-150 md:w-auto md:max-w-none",
        "data-[active]:border-foreground data-[active]:bg-muted/60"
      )}
    >
      {image ? (
        <div className="relative aspect-4/5 w-20 shrink-0 self-start overflow-hidden rounded-md bg-muted lg:w-16">
          <StoreImage
            image={image}
            sizes="96px"
            maxWidth={480}
            alt=""
            className={cn(soldOut && "opacity-70")}
          />
          <span
            aria-hidden
            className={cn(
              "absolute top-1.5 left-1.5 flex size-6 items-center justify-center rounded-full text-[0.6875rem] font-semibold tabular-nums transition-colors duration-150",
              active
                ? "bg-foreground text-background"
                : "bg-background text-foreground"
            )}
          >
            {number}
          </span>
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-sm leading-snug font-medium">
            <a
              href="#"
              onClick={stayOnPage}
              className="rounded-sm outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"
            >
              {product.title}
            </a>
          </h3>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="text-sm"
          />
        </div>
        <div className="mt-auto flex items-center gap-2 lg:mt-0 lg:shrink-0">
          {option && !soldOut ? (
            <>
              <label htmlFor={`${id}-size`} className="sr-only">
                {option.name} for {product.title}
              </label>
              <select
                ref={selectRef}
                id={`${id}-size`}
                value={size}
                aria-invalid={missing || undefined}
                aria-describedby={missing ? errorId : undefined}
                onChange={(event) => {
                  setSize(event.target.value)
                  setMissing(false)
                }}
                className={cn(
                  "h-9 min-w-0 flex-1 cursor-pointer rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-32 lg:flex-none",
                  "aria-invalid:border-destructive aria-invalid:text-destructive"
                )}
              >
                <option value="" disabled>
                  {missing
                    ? `Choose ${option.name.toLowerCase()}`
                    : option.name}
                </option>
                {option.values.map((value) => (
                  <option
                    key={value.label}
                    value={value.label}
                    disabled={value.available === false}
                  >
                    {value.label}
                    {value.available === false ? " (sold out)" : ""}
                  </option>
                ))}
              </select>
            </>
          ) : null}
          <button
            type="button"
            aria-disabled={soldOut || undefined}
            onClick={add}
            className={cn(
              "inline-flex h-9 min-w-20 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors duration-150 outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              "aria-disabled:cursor-not-allowed aria-disabled:bg-muted aria-disabled:text-muted-foreground"
            )}
          >
            {soldOut ? (
              "Sold out"
            ) : added ? (
              "Added"
            ) : (
              <>
                <PlusIcon aria-hidden className="size-4" />
                Add
              </>
            )}
            <span className="sr-only">, {product.title}</span>
          </button>
        </div>
        {/* The select itself turns red and asks for a size, so nothing
            appears below it and the card keeps its height. */}
        <p id={errorId} className="sr-only">
          {missing
            ? `Choose a ${option?.name.toLowerCase() ?? "size"} first.`
            : ""}
        </p>
      </div>
    </li>
  )
}

function HotspotsWithRail({
  onAdd,
}: {
  onAdd: (product: Product, options: Record<string, string>) => void
}) {
  const headingId = React.useId()
  const baseId = React.useId()
  const {
    ref: railRef,
    index,
    canPrev,
    canNext,
    goTo,
  } = useSnapCarousel<HTMLOListElement>()
  // `hovered` follows the pointer or focus on either side; `selected` is the
  // last pin pressed, so the highlight stays after the pointer leaves.
  const [hovered, setHovered] = React.useState<number | null>(null)
  const [selected, setSelected] = React.useState<number | null>(null)
  const active = hovered ?? selected

  const cardId = (position: number) => `${baseId}-piece-${position}`

  const showPiece = (position: number) => {
    setSelected(position)
    // On a phone the rail scrolls sideways to the piece (and the page brings
    // the rail into view); on wider screens every piece is already showing.
    const card = document.getElementById(cardId(position))
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    card?.scrollIntoView({
      block: "nearest",
      inline: "start",
      behavior: reduced ? "auto" : "smooth",
    })
  }

  return (
    <section
      data-slot="shop-the-look"
      aria-labelledby={headingId}
      className={cn(
        "mx-auto grid max-w-6xl grid-cols-1 pb-10 md:gap-x-10 md:px-8 md:py-10 lg:gap-x-16",
        "[grid-template-areas:'copy'_'media'_'rail']",
        // Copy and rail sit side by side with the photograph, centred on it.
        "md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:grid-rows-[1fr_auto_auto_1fr] md:[grid-template-areas:'media_.'_'media_copy'_'media_rail'_'media_.']"
      )}
    >
      <div className="flex flex-col gap-2 px-4 pt-6 pb-5 [grid-area:copy] md:px-0 md:pt-0 md:pb-0">
        <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
          Shop the look
        </p>
        <h2
          id={headingId}
          className="font-serif text-2xl leading-tight md:text-4xl"
        >
          Camel, head to toe
        </h2>
        <p className="hidden max-w-prose text-sm leading-relaxed text-muted-foreground md:block">
          A wool and cashmere wrap coat over chestnut leather, with a cognac
          top-handle bag. Four pieces, each sold on its own.
        </p>
        <PreviewHint className="mx-0 mt-1 hidden text-left md:block">
          Hover or focus a number and its piece lights up in the list, and the
          other way round.
        </PreviewHint>
      </div>

      <div className="pt-5 [grid-area:rail] md:pt-6">
        <ol
          ref={railRef}
          aria-label="Pieces in this look"
          className={cn(
            "flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-1",
            "md:snap-none md:flex-col md:overflow-visible md:px-0"
          )}
        >
          {spots.map((spot, position) => (
            <RailCard
              key={spot.product.id}
              spot={spot}
              number={position + 1}
              id={cardId(position)}
              active={active === position}
              onEngage={() => setHovered(position)}
              onRelease={() => setHovered(null)}
              onAdd={onAdd}
            />
          ))}
        </ol>
        <div className="mt-3 flex items-center justify-between px-4 md:hidden">
          <p className="text-xs text-muted-foreground tabular-nums">
            {index + 1} of {spots.length}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous piece"
              aria-disabled={!canPrev || undefined}
              onClick={() => {
                if (canPrev) goTo(index - 1)
              }}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-default aria-disabled:opacity-40"
            >
              <ChevronLeftIcon aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next piece"
              aria-disabled={!canNext || undefined}
              onClick={() => {
                if (canNext) goTo(index + 1)
              }}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-default aria-disabled:opacity-40"
            >
              <ChevronRightIcon aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <CropSafeMedia
        image={photo}
        priority
        sizes="(min-width: 1152px) 600px, (min-width: 768px) 50vw, 100vw"
        className="aspect-4/5 [grid-area:media] md:self-center md:rounded-lg lg:aspect-square"
      >
        {spots.map((spot, position) => (
          <button
            key={spot.product.id}
            type="button"
            aria-label={`${position + 1}. ${spot.product.title}, ${formatMoney(spot.product.price)}. Show in the list`}
            aria-controls={cardId(position)}
            aria-current={selected === position ? "true" : undefined}
            data-active={active === position ? "" : undefined}
            onPointerEnter={() => setHovered(position)}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(position)}
            onBlur={() => setHovered(null)}
            onClick={() => showPiece(position)}
            className={cn(
              pinClassName,
              // The others step back while one piece is in focus.
              active !== null && active !== position && "opacity-70"
            )}
            style={pinPosition(spot)}
          >
            <PinPulse order={position} />
            <span aria-hidden className="relative">
              {position + 1}
            </span>
          </button>
        ))}
      </CropSafeMedia>
    </section>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [announcement, setAnnouncement] = React.useState("")

  return (
    <div className="min-h-svh bg-background">
      <StoreBar
        store={store}
        links={["New in", "Outerwear", "Knitwear", "Footwear", "Bags"]}
        count={cart.count}
        announcement={announcement}
      />
      <HotspotsWithRail
        onAdd={(product, options) => {
          cart.add(product, 1, options)
          const summary = Object.values(options).join(" · ")
          setAnnouncement(
            addedMessage([product.title], summary, cart.count + 1)
          )
        }}
      />
    </div>
  )
}
