"use client"

import * as React from "react"
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type {
  Product,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/registry/fujin/ui/sheet"

import {
  AddButton,
  addedMessage,
  OptionChips,
  productById,
  stayOnPage,
  StoreBar,
  useChoice,
  useTransientFlag,
  type Focus,
} from "./shared"

const store = stores.home

type Room = {
  id: string
  name: string
  note: string
  image: StoreImageData
  /** Where the portrait card crop keeps its weight. */
  focus: Focus
  pieces: Product[]
}

const coffeeTable = productById(store, "home-reclaimed-elm-coffee-table")

/*
 * Each room lists only pieces that are really in its photograph, matched to
 * the closest piece in the catalogue: the grey sofa, the white-shaded lamp
 * and the throw over the sling chair in the sage room; the round mirror and
 * the clay vessels on the dining table; and so on.
 */
const rooms: Room[] = [
  {
    id: "sage",
    name: "The sage room",
    note: "Woven pendants, a deep grey sofa and a throw left where it fell over the chair.",
    // "Sage-walled living room with a grey sofa, a pair of woven pendant
    // lights, a leather pouf and a faded vintage rug" (square).
    image: store.lifestyle[3]!,
    focus: { x: 0.5, y: 0.5 },
    pieces: [
      productById(store, "home-haven-sofa"),
      productById(store, "home-column-table-lamp"),
      productById(store, "home-merino-throw"),
    ],
  },
  {
    id: "dining",
    name: "Dining by the window",
    note: "A round mirror to double the daylight, and hand-built clay on the table between meals.",
    // "Dining room with an oak table and black chairs, a round wall mirror,
    // a rattan sideboard and a tripod floor lamp" (landscape). The crop
    // keeps the mirror and the vessels on the table.
    image: store.lifestyle[1]!,
    focus: { x: 0.62, y: 0.5 },
    pieces: [
      productById(store, "home-pebble-oak-mirror"),
      productById(store, "home-paper-clay-vessels"),
    ],
  },
  {
    id: "afternoon",
    name: "Low table, long afternoon",
    note: "A block of limewashed elm between two linen sofas, with a striped throw for later.",
    image: coffeeTable.images[0]!,
    focus: { x: 0.42, y: 0.5 },
    pieces: [
      coffeeTable,
      productById(store, "home-haven-sofa"),
      productById(store, "home-merino-throw"),
    ],
  },
  {
    id: "linen",
    name: "Grey linen, turned wood",
    note: "Soft north light, a fringed throw, and wood turned and ribbed by hand.",
    // "Living room with a grey sofa and knitted throw, two turned wood side
    // tables, a knit pouf and a round woven rug" (portrait).
    image: store.lifestyle[2]!,
    focus: { x: 0.5, y: 0.6 },
    pieces: [
      productById(store, "home-haven-sofa"),
      productById(store, "home-merino-throw"),
      coffeeTable,
      productById(store, "home-speckled-dinner-plate"),
      productById(store, "home-round-jute-rug"),
    ],
  },
]

function lookNumber(index: number) {
  return String(index + 1).padStart(2, "0")
}

/* -------------------------------------------------------------------------- */
/* Cards                                                                      */
/* -------------------------------------------------------------------------- */

function LookCard({
  room,
  index,
  onOpen,
  cardRef,
}: {
  room: Room
  index: number
  onOpen: () => void
  cardRef: (node: HTMLButtonElement | null) => void
}) {
  const from = Math.min(...room.pieces.map((piece) => piece.price))
  // A landscape room covering a portrait card shows only a slice of its
  // width, so the browser has to fetch it that much wider to stay sharp.
  const zoom = Math.max(1, ((4 / 3) * room.image.width) / room.image.height)
  const wide = (width: string) => `calc(${width} * ${zoom.toFixed(2)})`

  return (
    <li className="w-[78%] shrink-0 snap-start md:w-[42%] lg:w-auto">
      <button
        ref={cardRef}
        type="button"
        data-slot="shop-the-look-card"
        aria-haspopup="dialog"
        onClick={onOpen}
        className="group/card flex w-full cursor-pointer flex-col gap-3 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <span className="flex items-baseline justify-between text-xs tracking-[0.14em] text-muted-foreground uppercase">
          <span>Look {lookNumber(index)}</span>
          <span className="tabular-nums">{room.pieces.length} pieces</span>
        </span>
        <span className="relative block aspect-3/4 overflow-hidden rounded-md bg-muted">
          <StoreImage
            image={room.image}
            sizes={`(min-width: 1024px) ${wide("23vw")}, (min-width: 768px) ${wide("42vw")}, ${wide("78vw")}`}
            alt=""
            style={{
              objectPosition: `${room.focus.x * 100}% ${room.focus.y * 100}%`,
            }}
            className="ease-out-quint transition-transform duration-700 motion-reduce:transition-none pointer-fine:group-hover/card:scale-[1.03]"
          />
        </span>
        <span className="flex flex-col gap-1">
          <span className="font-serif text-xl leading-tight">{room.name}</span>
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            Shop the room · from {formatMoney(from)}
            <ArrowRightIcon
              aria-hidden
              className="ease-out-quint size-3.5 transition-transform duration-200 group-hover/card:translate-x-0.5 motion-reduce:transition-none"
            />
          </span>
        </span>
      </button>
    </li>
  )
}

/* -------------------------------------------------------------------------- */
/* Drawer                                                                     */
/* -------------------------------------------------------------------------- */

function PieceItem({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (product: Product, options: Record<string, string>) => string
}) {
  const choice = useChoice(product)
  const [added, flashAdded] = useTransientFlag()
  const image = product.images[0]

  return (
    <li
      data-slot="shop-the-look-piece"
      className="flex gap-3 border-b py-4 last:border-b-0"
    >
      {image ? (
        <div className="aspect-4/5 w-20 shrink-0 self-start overflow-hidden rounded-md bg-muted">
          <StoreImage image={image} sizes="120px" maxWidth={640} alt="" />
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <a
              href="#"
              onClick={stayOnPage}
              className="w-fit rounded-sm text-sm leading-snug font-medium outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"
            >
              {product.title}
            </a>
            <span className="text-xs text-muted-foreground">
              {product.blurb}
            </span>
          </div>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="shrink-0 flex-col items-end gap-0 text-sm"
          />
        </div>
        <OptionChips product={product} choice={choice} />
        <AddButton
          label={`Add to bag · ${formatMoney(product.price)}`}
          unavailableLabel={
            product.inventory > 0 ? "This option is sold out" : "Sold out"
          }
          available={choice.available}
          added={added}
          onAdd={() => {
            onAdd(product, choice.selected)
            flashAdded()
          }}
          className="h-9"
        />
      </div>
    </li>
  )
}

function LookDrawer({
  open,
  onOpenChange,
  index,
  onIndexChange,
  finalFocus,
  onAdd,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  index: number
  onIndexChange: (index: number) => void
  finalFocus: () => HTMLElement | null
  onAdd: (product: Product, options: Record<string, string>) => string
}) {
  const room = rooms[index]!
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const [message, setMessage] = React.useState("")
  const bodyRef = React.useRef<HTMLDivElement>(null)

  const step = (delta: 1 | -1) => {
    setDirection(delta)
    setMessage("")
    onIndexChange((index + delta + rooms.length) % rooms.length)
    bodyRef.current?.scrollTo({ top: 0 })
  }

  const previous = rooms[(index - 1 + rooms.length) % rooms.length]!
  const next = rooms[(index + 1) % rooms.length]!

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        finalFocus={finalFocus}
        data-slot="shop-the-look-drawer"
        className="ease-out-quint data-[ending-style]:ease-in-quart w-[92%] gap-0 overflow-hidden duration-400 data-[ending-style]:duration-250 sm:max-w-md"
      >
        <div
          ref={bodyRef}
          className="flex-1 overflow-y-auto overscroll-contain"
        >
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={room.id}
              custom={direction}
              variants={{
                enter: (from: 1 | -1) => ({ opacity: 0, x: from * 24 }),
                center: { opacity: 1, x: 0 },
                exit: (from: 1 | -1) => ({ opacity: 0, x: from * -24 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: duration.base, ease: ease.inOut }}
              className="flex flex-col"
            >
              <div className="flex flex-col gap-1.5 p-5 pr-14">
                <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  Look {lookNumber(index)} of {lookNumber(rooms.length - 1)}
                </p>
                <SheetTitle className="font-serif text-2xl leading-tight font-normal">
                  {room.name}
                </SheetTitle>
                <SheetDescription>{room.note}</SheetDescription>
              </div>
              <div className="px-5">
                {/* The whole photograph, uncropped: every listed piece is in it. */}
                <div className="overflow-hidden rounded-md bg-muted">
                  <StoreImage
                    image={room.image}
                    sizes="(min-width: 640px) 408px, 88vw"
                  />
                </div>
              </div>
              <div className="px-5 pt-5">
                <h3 className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  In this room
                </h3>
                <ul>
                  {room.pieces.map((piece) => (
                    <PieceItem
                      key={piece.id}
                      product={piece}
                      onAdd={(product, options) => {
                        const text = onAdd(product, options)
                        setMessage(text)
                        return text
                      }}
                    />
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-2 border-t bg-background p-3">
          <p
            role="status"
            className="min-h-4 px-2 text-xs leading-4 text-muted-foreground"
          >
            {message}
          </p>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              className="inline-flex h-10 min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronLeftIcon aria-hidden className="size-4 shrink-0" />
              <span className="sr-only">Previous look: </span>
              <span className="truncate">{previous.name}</span>
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="inline-flex h-10 min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="sr-only">Next look: </span>
              <span className="truncate">{next.name}</span>
              <ChevronRightIcon aria-hidden className="size-4 shrink-0" />
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

/* -------------------------------------------------------------------------- */
/* The section                                                                */
/* -------------------------------------------------------------------------- */

function Lookbook({
  onAdd,
}: {
  onAdd: (product: Product, options: Record<string, string>) => string
}) {
  const headingId = React.useId()
  const { ref, index, canPrev, canNext, goTo } =
    useSnapCarousel<HTMLOListElement>()
  const [open, setOpen] = React.useState(false)
  const [viewing, setViewing] = React.useState(0)
  const cards = React.useRef<(HTMLButtonElement | null)[]>([])

  const arrowClassName =
    "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border outline-none transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-transparent"

  return (
    <section
      data-slot="shop-the-look"
      aria-labelledby={headingId}
      className="mx-auto max-w-7xl py-8 md:py-10"
    >
      <div className="flex items-end justify-between gap-6 px-4 md:px-8">
        <div className="flex max-w-xl flex-col gap-2">
          <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Lookbook · Autumn
          </p>
          <h2
            id={headingId}
            className="font-serif text-3xl leading-tight md:text-4xl"
          >
            Rooms for the slow months
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Four rooms we furnished for the season. Open one to see every piece
            in it.
          </p>
        </div>
      </div>
      <PreviewHint className="mx-4 mt-4 text-left md:mx-8 md:w-fit">
        Open a look to see its pieces; the arrows at the foot of the drawer move
        to the next room.
      </PreviewHint>

      <ol
        ref={ref}
        aria-label="Looks"
        className="mt-6 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-4 overflow-x-auto px-4 pb-2 md:scroll-px-8 md:gap-6 md:px-8 lg:grid lg:snap-none lg:grid-cols-4 lg:overflow-visible"
      >
        {rooms.map((room, position) => (
          <LookCard
            key={room.id}
            room={room}
            index={position}
            cardRef={(node) => {
              cards.current[position] = node
            }}
            onOpen={() => {
              setViewing(position)
              setOpen(true)
            }}
          />
        ))}
      </ol>

      {/* Below the rail, where a thumb already is. */}
      <div className="mt-3 flex items-center justify-between px-4 md:px-8 lg:hidden">
        <p className="text-xs text-muted-foreground tabular-nums">
          Look {index + 1} of {rooms.length}
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            aria-label="Previous looks"
            aria-disabled={!canPrev || undefined}
            onClick={() => {
              if (canPrev) goTo(index - 1)
            }}
            className={arrowClassName}
          >
            <ChevronLeftIcon aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next looks"
            aria-disabled={!canNext || undefined}
            onClick={() => {
              if (canNext) goTo(index + 1)
            }}
            className={arrowClassName}
          >
            <ChevronRightIcon aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      <LookDrawer
        open={open}
        onOpenChange={setOpen}
        index={viewing}
        onIndexChange={setViewing}
        // Focus returns to the card of the look last shown, which may not be
        // the one that opened the drawer.
        finalFocus={() => cards.current[viewing] ?? null}
        onAdd={onAdd}
      />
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
      <Lookbook
        onAdd={(product, options) => {
          cart.add(product, 1, options)
          const summary = Object.entries(options)
            .filter(([name]) =>
              product.options.some(
                (option) => option.name === name && option.values.length > 1
              )
            )
            .map(([, value]) => value)
            .join(" · ")
          return addedMessage([product.title], summary, cart.count + 1)
        }}
      />
    </div>
  )
}
