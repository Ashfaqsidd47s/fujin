"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage } from "./demo-page"
import { HeroLink } from "./hero-link"
import { useImageLoaded } from "./use-image-loaded"

const store = stores.beauty
// A plain amber dropper on a plinth: the product, staged as the hero.
const image = store.heroes[2]!
const product = store.products[0]!
const sizeOption = product.options.find((option) => option.name === "Size")

const textItem = {
  hidden: { opacity: 0, y: 16 },
  visible: (order: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: duration.slower,
      ease: ease.out,
      delay: 0.15 + order * stagger * 2,
    },
  }),
}

function SpotlightCard({
  onAdd,
}: {
  onAdd: (options: Record<string, string>) => void
}) {
  const id = React.useId()
  const [size, setSize] = React.useState(sizeOption?.values[0]?.label ?? "")
  const [added, setAdded] = React.useState(false)

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2000)
    return () => window.clearTimeout(timer)
  }, [added])

  return (
    <motion.div
      data-slot="hero-product-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.slower, ease: ease.out, delay: 0.55 }}
      className="w-full rounded-xl border bg-background p-5 text-foreground shadow-xl sm:w-80"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Bestseller · {product.type}
          </p>
          <h2 className="mt-1 text-lg leading-snug font-medium">
            <a
              href="#"
              className="rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              onClick={(event) => event.preventDefault()}
            >
              {product.title}
            </a>
          </h2>
        </div>
        <Price price={product.price} className="text-lg font-medium" />
      </div>
      <Rating
        value={product.rating.average}
        count={product.rating.count}
        className="mt-1.5 text-xs"
      />
      <p className="mt-3 text-sm text-muted-foreground">{product.blurb}</p>

      {sizeOption ? (
        <fieldset className="mt-4">
          <legend className="text-xs text-muted-foreground">
            {sizeOption.name}: <span className="text-foreground">{size}</span>
          </legend>
          <div className="mt-2 flex gap-2">
            {sizeOption.values.map((value) => (
              <label
                key={value.label}
                className={cn(
                  "relative inline-flex h-8 cursor-pointer items-center rounded-full border px-3.5 text-sm transition-colors duration-150 has-focus-visible:ring-2 has-focus-visible:ring-ring",
                  size === value.label
                    ? "border-foreground bg-foreground text-background"
                    : "hover:border-foreground/50"
                )}
              >
                <input
                  type="radio"
                  name={`${id}-size`}
                  value={value.label}
                  checked={size === value.label}
                  onChange={() => setSize(value.label)}
                  className="sr-only"
                />
                {value.label}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <button
        type="button"
        data-slot="hero-product-add"
        className="mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground transition-colors duration-150 outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        onClick={() => {
          onAdd(sizeOption ? { [sizeOption.name]: size } : {})
          setAdded(true)
        }}
      >
        {/* The label swaps in place; the button never changes size. */}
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
              <>
                Add to bag · <Price price={product.price} />
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </button>
    </motion.div>
  )
}

function ProductSpotlightHero({
  onAdd,
}: {
  onAdd: (options: Record<string, string>) => void
}) {
  const { loaded, catchCached, onLoad } = useImageLoaded()

  return (
    // Phones stack headline, photo and card (the bottle would sit right
    // under the headline otherwise); from md the photo fills the hero and
    // the text and card float on it.
    <section
      data-slot="hero"
      aria-labelledby="hero-spotlight-title"
      className={cn(
        "relative isolate flex flex-col bg-muted md:block md:overflow-hidden",
        `md:h-[calc(100svh-3.5rem)] md:max-h-[56rem] md:min-h-[34rem]`
      )}
    >
      <div
        data-slot="hero-media"
        className="relative order-2 aspect-[5/4] overflow-hidden md:absolute md:inset-0 md:-z-10 md:aspect-auto"
      >
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.04 }}
          animate={{ scale: loaded ? 1 : 1.04 }}
          transition={{ duration: 1.2, ease: ease.out }}
        >
          <StoreImage
            ref={catchCached}
            onLoad={onLoad}
            image={image}
            alt=""
            priority
            sizes="100vw"
            className="object-[50%_25%] md:object-[0%_25%] xl:object-[50%_25%]"
          />
        </motion.div>
      </div>

      {/*
       * Over the photograph (a pale wall in light and dark mode alike) the
       * copy is fixed near-black; on phones it sits on the page and follows
       * the theme.
       */}
      <div
        data-slot="hero-content"
        className="order-1 px-5 pt-8 pb-6 text-foreground md:absolute md:top-[12%] md:left-[max(2.5rem,calc((100%-80rem)/2+2.5rem))] md:max-w-xs md:p-0 md:text-neutral-950 xl:max-w-md"
      >
        <motion.p
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={0}
          className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase md:text-neutral-700"
        >
          {store.name} · Face
        </motion.p>
        <motion.h1
          id="hero-spotlight-title"
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={1}
          className="mt-3 font-serif text-[2.5rem] leading-[1] tracking-tight text-balance md:text-5xl xl:text-7xl"
        >
          Three drops, morning and night
        </motion.h1>
        <motion.p
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={2}
          className="mt-4 hidden max-w-xs text-base leading-relaxed text-neutral-800 md:block"
        >
          Warm them between your palms and press into the skin. Gone in under a
          minute, with nothing left to shine.
        </motion.p>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={3}
          className="mt-6 hidden md:block"
        >
          <HeroLink className="bg-neutral-950 text-white hover:bg-neutral-800 focus-visible:ring-neutral-950 focus-visible:ring-offset-transparent">
            Shop face care
          </HeroLink>
        </motion.div>
      </div>

      <div className="relative order-3 -mt-20 px-5 pb-8 md:absolute md:right-[max(2.5rem,calc((100%-80rem)/2+2.5rem))] md:bottom-12 md:mt-0 md:p-0">
        <SpotlightCard onAdd={onAdd} />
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
      links={["Face", "Body", "Bath & Hand", "Home Fragrance", "Gifts"]}
      cartCount={cart.count}
      hint="Choose a size and add the oil to the bag: the count in the header updates."
    >
      <ProductSpotlightHero
        onAdd={(options) => {
          cart.add(product, 1, options)
          const total = cart.count + 1
          setMessage(
            `${product.title}, ${Object.values(options).join(", ")}, added to your bag. ${total} ${total === 1 ? "item" : "items"} in your bag.`
          )
        }}
      />
      {/* One polite announcement per add; the header itself is decorative. */}
      <p role="status" className="sr-only">
        {message}
      </p>
    </DemoPage>
  )
}
