"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores, type Product } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { DemoPage } from "./demo-page"
import { useSlideshow } from "./use-slideshow"

const store = stores.food
const products = [
  "huila-pink-bourbon",
  "hearth-espresso-blend",
  "uji-ceremonial-matcha",
  "dark-milk-55-bar",
  "raw-wildflower-honey",
].map((handle) => store.products.find((item) => item.handle === handle)!)

/*
 * Where each card sits in the fan, front to back. The last slot is hidden
 * behind the third, so a deck of any size shows four cards.
 */
const fan = [
  { x: "0%", rotate: 0, scale: 1, opacity: 1 },
  { x: "11%", rotate: 4, scale: 0.95, opacity: 1 },
  { x: "21%", rotate: 8, scale: 0.9, opacity: 1 },
  { x: "30%", rotate: 12, scale: 0.85, opacity: 1 },
  { x: "30%", rotate: 12, scale: 0.85, opacity: 0 },
]
const slot = (position: number) => fan[Math.min(position, fan.length - 1)]!

const move = { duration: 0.6, ease: ease.inOut }
// The card that changes ends of the deck swings out to the left on its way.
const swing = { ...move, times: [0, 0.45, 1] }

const Deck = React.memo(function Deck({
  index,
  direction,
}: {
  index: number
  direction: 1 | -1
}) {
  const count = products.length
  return (
    <div className="relative mx-auto aspect-[4/5] w-[62%] max-w-80 md:mx-0 md:w-[58%] md:max-w-none">
      {products.map((product, i) => {
        const position = (i - index + count) % count
        const to = slot(position)
        // Going forwards, the old front card becomes the back card; going
        // backwards, the back card comes round to the front.
        const wraps =
          (direction === 1 && position === count - 1) ||
          (direction === -1 && position === 0)
        const from = direction === 1 ? slot(0) : slot(count - 1)
        const animate = wraps
          ? {
              x: [from.x, "-62%", to.x],
              rotate: [from.rotate, -10, to.rotate],
              scale: [from.scale, 0.95, to.scale],
              opacity: [from.opacity, 1, to.opacity],
            }
          : to
        return (
          <motion.div
            key={product.id}
            data-slot="slideshow-card"
            data-position={position}
            className="absolute inset-0 origin-bottom-left overflow-hidden rounded-2xl border bg-card shadow-lg"
            // Stacking changes at once: the wrapping card passes behind (or
            // in front of) the rest while it swings.
            style={{ zIndex: count - position }}
            initial={false}
            animate={animate}
            transition={wraps ? swing : move}
          >
            <div className="h-[82%] bg-muted">
              <StoreImage
                image={product.images[0]!}
                alt=""
                ratio={4 / 5}
                sizes="(min-width: 768px) 24rem, 62vw"
                priority={i === 0}
              />
            </div>
            <div className="flex h-[18%] items-center justify-between gap-3 px-4 text-sm">
              <span className="truncate font-medium">{product.title}</span>
              <Price price={product.price} className="text-muted-foreground" />
            </div>
          </motion.div>
        )
      })}
    </div>
  )
})

const arrowClassName =
  "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border text-foreground transition-colors duration-150 outline-none hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-4"

function AddButton({
  product,
  onAdd,
}: {
  product: Product
  onAdd: () => void
}) {
  const [added, setAdded] = React.useState(false)

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2000)
    return () => window.clearTimeout(timer)
  }, [added])

  return (
    <button
      type="button"
      data-slot="slideshow-add"
      disabled={product.inventory === 0}
      className="inline-flex h-11 min-w-44 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors duration-150 outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50"
      onClick={() => {
        onAdd()
        setAdded(true)
      }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={added ? "added" : "add"}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: duration.fast, ease: ease.out }}
          className="inline-flex items-center gap-2"
        >
          {added ? (
            <>
              <CheckIcon aria-hidden className="size-4" />
              Added to bag
            </>
          ) : (
            "Add to bag"
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

function FannedCardsSlideshow({
  onAdd,
}: {
  onAdd: (product: Product) => void
}) {
  const slideshow = useSlideshow({ count: products.length })
  const { index, direction } = slideshow
  const product = products[index]!

  return (
    <section
      data-slot="slideshow"
      aria-roledescription="carousel"
      aria-labelledby="slideshow-fanned-title"
      className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-10 md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-x-12 md:gap-y-8 md:px-10 md:py-16"
      onKeyDown={slideshow.onKeyDown}
    >
      <div className="md:col-start-1 md:row-start-1 md:self-end">
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          {store.name}
        </p>
        <h2
          id="slideshow-fanned-title"
          className="mt-2 font-serif text-4xl tracking-tight md:text-5xl"
        >
          From this week&rsquo;s roast
        </h2>
      </div>

      {/* The fan is a picture of the products described beside it. */}
      <div
        aria-hidden
        className="md:col-start-2 md:row-span-2 md:row-start-1 md:self-center"
        {...slideshow.swipeProps}
      >
        <Deck index={index} direction={direction} />
      </div>

      <div className="md:col-start-1 md:row-start-2">
        <div
          data-slot="slideshow-viewport"
          aria-live="polite"
          className="relative min-h-52 md:min-h-56"
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={product.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${products.length}`}
              data-slot="slideshow-slide"
              initial={{ opacity: 0, y: 8 * direction }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 * direction }}
              transition={{ duration: duration.base, ease: ease.out }}
            >
              <p className="text-sm text-muted-foreground">{product.type}</p>
              <h3 className="mt-1 text-2xl font-medium tracking-tight">
                {product.title}
              </h3>
              <Rating
                value={product.rating.average}
                count={product.rating.count}
                className="mt-2"
              />
              <p className="mt-3 max-w-sm text-muted-foreground">
                {product.blurb}
              </p>
              <Price
                price={product.price}
                compareAtPrice={product.compareAtPrice}
                showSaving
                className="mt-4 text-lg font-medium"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <AddButton
            key={product.id}
            product={product}
            onAdd={() => onAdd(product)}
          />
          <div className="ml-auto flex items-center gap-3 md:ml-0">
            <p className="text-sm text-muted-foreground tabular-nums">
              <span className="sr-only">Product </span>
              <span className="text-foreground">{index + 1}</span> /{" "}
              {products.length}
            </p>
            <button
              type="button"
              aria-label="Previous product"
              className={arrowClassName}
              onClick={slideshow.prev}
            >
              <ArrowLeftIcon aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next product"
              className={arrowClassName}
              onClick={slideshow.next}
            >
              <ArrowRightIcon aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [message, setMessage] = React.useState("")

  return (
    <DemoPage
      store={store}
      links={["Coffee", "Tea & Matcha", "Brew Gear", "Pantry", "Chocolate"]}
      cartCount={cart.count}
      hint="Use the arrows, the arrow keys or swipe the cards. The front card is the one described, and it can be added to the bag."
    >
      <FannedCardsSlideshow
        onAdd={(product) => {
          const options = defaultOptions(product)
          cart.add(product, 1, options)
          const total = cart.count + 1
          setMessage(
            `${product.title}, ${Object.values(options).join(", ")}, added to your bag. ${total} ${total === 1 ? "item" : "items"} in your bag.`
          )
        }}
      />
      <p role="status" className="sr-only">
        {message}
      </p>
    </DemoPage>
  )
}
