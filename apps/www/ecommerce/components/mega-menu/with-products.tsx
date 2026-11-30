"use client"

import * as React from "react"
import { CheckIcon, PlusIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { getProduct, stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, type DemoCart } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { stay, useHeaderCart } from "../header/parts"
import { MegaHeader, MegaMenuPage, type MegaDepartment } from "./mega-header"

const store = stores.food

const products = (handles: string[]) =>
  handles.flatMap((handle) => {
    const product = getProduct(handle)
    return product ? [product] : []
  })

function badgeLabel(product: Product) {
  if (product.inventory === 0) return "Sold out"
  if (product.badges.includes("low-stock")) {
    return `Only ${product.inventory} left`
  }
  if (product.badges.includes("bestseller")) return "Bestseller"
  if (product.badges.includes("new")) return "New"
  if (product.badges.includes("limited")) return "Limited"
  return null
}

/* "250 g, whole bean": what quick add will actually put in the bag. */
function optionSummary(product: Product) {
  return Object.values(defaultOptions(product))
    .map((value, index) => (index === 0 ? value : value.toLowerCase()))
    .join(", ")
}

/*
 * Quick add straight from the menu, with the product's first available
 * options, which the card states. The button confirms in place for two
 * seconds; a polite live region says what was added and the new bag count.
 */
function QuickAdd({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (product: Product) => void
}) {
  const [added, setAdded] = React.useState(false)

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2000)
    return () => window.clearTimeout(timer)
  }, [added])

  const soldOut = product.inventory === 0

  return (
    <button
      type="button"
      disabled={soldOut}
      aria-label={
        soldOut
          ? `${product.title}, sold out`
          : added
            ? `Added ${product.title}`
            : `Quick add ${product.title}`
      }
      data-added={added || undefined}
      onClick={() => {
        onAdd(product)
        setAdded(true)
      }}
      className={cn(
        "inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border text-sm transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:bg-transparent",
        "data-added:border-primary data-added:bg-primary data-added:text-primary-foreground data-added:hover:bg-primary"
      )}
    >
      {soldOut ? (
        "Sold out"
      ) : (
        <>
          <span aria-hidden className="relative size-4">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={added ? "added" : "add"}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: duration.fast, ease: ease.out }}
                className="absolute inset-0"
              >
                {added ? (
                  <CheckIcon className="size-4" />
                ) : (
                  <PlusIcon className="size-4" />
                )}
              </motion.span>
            </AnimatePresence>
          </span>
          {added ? "Added" : "Quick add"}
        </>
      )}
    </button>
  )
}

function MenuProductCard({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (product: Product) => void
}) {
  const badge = badgeLabel(product)

  return (
    <article className="flex flex-col gap-3">
      <a
        href="#"
        onClick={stay}
        className="group/card flex flex-col gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
      >
        <span className="relative block overflow-hidden rounded-md">
          {product.images[0] ? (
            <StoreImage
              image={product.images[0]}
              ratio={1}
              sizes="(min-width: 1024px) 200px, 45vw"
              maxWidth={640}
              className="ease-out-quint transition-transform duration-700 group-hover/card:scale-[1.03] motion-reduce:transition-none"
            />
          ) : null}
          {badge ? (
            <span className="absolute top-2 left-2 rounded-sm bg-background/90 px-1.5 py-0.5 text-xs">
              {badge}
            </span>
          ) : null}
        </span>
        <span className="text-sm leading-snug font-medium">
          {product.title}
        </span>
      </a>
      <div className="-mt-2 flex flex-col gap-1 text-sm">
        <span className="text-xs text-muted-foreground">
          {optionSummary(product)}
        </span>
        <div className="flex items-center justify-between gap-2">
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
          />
          <Rating
            value={product.rating.average}
            count={product.rating.count}
            className="text-xs max-sm:hidden"
          />
        </div>
      </div>
      <QuickAdd product={product} onAdd={onAdd} />
    </article>
  )
}

function ProductsPanel({
  links,
  items,
  heading,
  onAdd,
}: {
  links: string[]
  items: Product[]
  heading: string
  onAdd: (product: Product) => void
}) {
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:px-8 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12 lg:py-8">
      <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0">
        {links.map((link, index) => (
          <li key={link}>
            <a
              href="#"
              onClick={stay}
              className={cn(
                "inline-flex min-h-9 items-center rounded-full border px-3 text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                "lg:-mx-1 lg:min-h-8 lg:rounded-sm lg:border-0 lg:px-1 lg:underline-offset-4 lg:hover:bg-transparent lg:hover:underline",
                index === 0 && "lg:font-medium"
              )}
            >
              {link}
            </a>
          </li>
        ))}
      </ul>
      <section aria-label={heading}>
        <div className="flex items-baseline justify-between">
          <p className="font-serif text-2xl">{heading}</p>
          <a
            href="#"
            onClick={stay}
            className="rounded-sm text-sm underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            View all
          </a>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          {items.map((product) => (
            <li key={product.id}>
              <MenuProductCard product={product} onAdd={onAdd} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function buildDepartments(onAdd: (product: Product) => void): MegaDepartment[] {
  return [
    {
      id: "coffee",
      label: "Coffee",
      panel: (
        <ProductsPanel
          heading="Best-selling coffee"
          links={[
            "All coffee",
            "Single origin",
            "Espresso blends",
            "Decaf",
            "Brew gear",
          ]}
          items={products([
            "huila-pink-bourbon",
            "hearth-espresso-blend",
            "ceramic-cone-dripper",
            "speckled-stoneware-mug",
          ])}
          onAdd={onAdd}
        />
      ),
    },
    {
      id: "tea",
      label: "Tea & Matcha",
      panel: (
        <ProductsPanel
          heading="Best-selling tea"
          links={["All tea", "Matcha", "Black tea", "Green tea", "Teaware"]}
          items={products([
            "uji-ceremonial-matcha",
            "smoked-juniper-black-tea",
            "raw-wildflower-honey",
            "dark-milk-55-bar",
          ])}
          onAdd={onAdd}
        />
      ),
    },
    {
      id: "pantry",
      label: "Pantry",
      panel: (
        <ProductsPanel
          heading="Best-selling pantry"
          links={["All pantry", "Chocolate", "Olive oil", "Honey", "Granola"]}
          items={products([
            "early-harvest-olive-oil",
            "raw-wildflower-honey",
            "toasted-buckwheat-granola",
            "dark-milk-55-bar",
          ])}
          onAdd={onAdd}
        />
      ),
    },
  ]
}

function useAnnouncer(cart: DemoCart) {
  const [message, setMessage] = React.useState("")
  const add = (product: Product) => {
    cart.add(product)
    const count = cart.count + 1
    setMessage(
      `Added ${product.title}, ${optionSummary(product)}. Your bag has ${count} ${count === 1 ? "item" : "items"}.`
    )
  }
  return { message, add }
}

export default function Preview() {
  const cart = useHeaderCart(store)
  const announcer = useAnnouncer(cart)

  return (
    <MegaMenuPage
      title="Pink Bourbon from Huila, roasted on Tuesday"
      hero={store.heroes[3]}
      hint="Open Coffee and use Quick add: the bag count in the header updates and the menu stays open."
    >
      <MegaHeader
        store={store}
        departments={buildDepartments(announcer.add)}
        links={["Subscriptions", "Brew guides"]}
        cartCount={cart.count}
      />
      <p role="status" className="sr-only">
        {announcer.message}
      </p>
    </MegaMenuPage>
  )
}
