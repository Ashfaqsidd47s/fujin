"use client"

import * as React from "react"
import { PlusIcon } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type {
  Product,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { ease } from "@/ecommerce/lib/motion"
import { useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { CartHeader } from "./cart-header"

const store = stores.tech
const handles = [
  "e1-wireless-earbuds",
  "orb-speaker",
  "k65-mechanical-keyboard",
  "arm-desk-lamp",
]
const products = handles.flatMap((handle) => {
  const product = store.products.find((item) => item.handle === handle)
  return product ? [product] : []
})

// Horizon: 600ms from the product form, each axis on its own curve.
const FLIGHT_S = 0.6

type Flight = {
  id: number
  product: Product
  image: StoreImageData
  /** Where the thumbnail starts, in viewport coordinates. */
  from: { left: number; top: number; size: number }
  /** Offset from the start to the cart icon's centre. */
  dx: number
  dy: number
  /** Final scale, so the thumbnail lands at about the icon's size. */
  scale: number
}

/*
 * The thumbnail travels to the bag on a curve. x and y run on different
 * easings: y leaves fast (ease-out) while x starts slowly (ease-in), so the
 * path rises first and then sweeps across, the arc Horizon draws with
 * separate keyframes per axis. It shrinks on a third curve as it goes.
 */
function FlyingThumbnail({
  flight,
  onLanded,
}: {
  flight: Flight
  onLanded: (flight: Flight) => void
}) {
  return (
    <motion.div
      aria-hidden
      data-slot="fly-to-cart-thumbnail"
      className="pointer-events-none fixed z-50 overflow-hidden rounded-lg shadow-lg"
      style={{
        left: flight.from.left,
        top: flight.from.top,
        width: flight.from.size,
        height: flight.from.size,
        transformOrigin: "center",
      }}
      initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
      animate={{
        x: flight.dx,
        y: flight.dy,
        scale: flight.scale,
        opacity: [1, 1, 0.4],
      }}
      transition={{
        x: { duration: FLIGHT_S, ease: [0.55, 0, 0.9, 0.6] },
        y: { duration: FLIGHT_S, ease: [0.15, 0.6, 0.35, 1] },
        scale: { duration: FLIGHT_S, ease: ease.inOut },
        opacity: { duration: FLIGHT_S, times: [0, 0.75, 1] },
      }}
      onAnimationComplete={() => onLanded(flight)}
    >
      <StoreImage
        image={flight.image}
        ratio={1}
        sizes="160px"
        maxWidth={320}
        alt=""
      />
    </motion.div>
  )
}

function ProductTile({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (product: Product, image: HTMLElement | null) => void
}) {
  const imageRef = React.useRef<HTMLDivElement>(null)
  const image = product.images[0]

  return (
    <li data-slot="product-tile" className="flex flex-col gap-3">
      <div ref={imageRef} className="overflow-hidden rounded-lg bg-muted">
        {image ? (
          <StoreImage
            image={image}
            ratio={1}
            sizes="(min-width: 1024px) 260px, (min-width: 640px) 30vw, 45vw"
            maxWidth={640}
          />
        ) : null}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-medium sm:truncate">{product.title}</h2>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="text-sm text-muted-foreground"
          />
        </div>
        <button
          type="button"
          data-slot="add-to-cart-button"
          aria-label={`Add ${product.title} to cart`}
          onClick={() => onAdd(product, imageRef.current)}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-input px-3.5 text-sm font-medium transition-[background-color,border-color,scale] duration-150 outline-none hover:border-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] motion-reduce:active:scale-100 sm:h-9"
        >
          <PlusIcon aria-hidden className="size-4" />
          Add
        </button>
      </div>
    </li>
  )
}

export default function Preview() {
  const reducedMotion = useReducedMotion() ?? false
  const cart = useDemoCart()
  const [flights, setFlights] = React.useState<Flight[]>([])
  // The announcement is derived at render, so it always carries the count
  // after the latest landing, however many thumbnails were in the air.
  const [lastLanded, setLastLanded] = React.useState<string | null>(null)
  const iconRef = React.useRef<HTMLSpanElement>(null)
  const nextId = React.useRef(0)

  const land = (product: Product) => {
    cart.add(product, 1)
    setLastLanded(product.title)
  }

  const add = (product: Product, imageElement: HTMLElement | null) => {
    const icon = iconRef.current
    const image = product.images[0]
    // Under reduced motion the flight is skipped entirely: the count changes
    // and the live region says what happened.
    if (reducedMotion || !icon || !imageElement || !image) {
      land(product)
      return
    }
    const start = imageElement.getBoundingClientRect()
    const target = icon.getBoundingClientRect()
    // Fly a square the width of the shorter side, centred on the image.
    const size = Math.min(start.width, start.height, 180)
    const left = start.left + (start.width - size) / 2
    const top = start.top + (start.height - size) / 2
    // Read the id now: the updater runs later, after any other press in
    // the same tick has bumped the counter again.
    nextId.current += 1
    const id = nextId.current
    setFlights((current) => [
      ...current,
      {
        id,
        product,
        image,
        from: { left, top, size },
        dx: target.left + target.width / 2 - (left + size / 2),
        dy: target.top + target.height / 2 - (top + size / 2),
        scale: 24 / size,
      },
    ])
  }

  return (
    <div className="flex min-h-svh flex-col">
      <CartHeader
        storeName={store.name}
        brandClassName="text-lg font-semibold tracking-[0.2em] uppercase"
        count={cart.count}
        announcement={
          lastLanded
            ? `${lastLanded} added. ${cart.count} ${cart.count === 1 ? "item" : "items"} in your cart.`
            : ""
        }
        iconRef={iconRef}
      />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-semibold tracking-tight">
            Desk and listening
          </h1>
          <PreviewHint className="mx-0">
            Add a few: each one flies to the bag.
          </PreviewHint>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          {products.map((product) => (
            <ProductTile key={product.id} product={product} onAdd={add} />
          ))}
        </ul>
      </main>
      {flights.map((flight) => (
        <FlyingThumbnail
          key={flight.id}
          flight={flight}
          onLanded={(landed) => {
            setFlights((current) =>
              current.filter((item) => item.id !== landed.id)
            )
            land(landed.product)
          }}
        />
      ))}
    </div>
  )
}
