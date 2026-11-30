"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type {
  Product,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  GRID_SIZES,
  linkClassName,
  plural,
  ProductGrid,
  stayOnPage,
  StoreBar,
} from "./parts"

const store = stores.tech

type SubCollection = {
  handle: string
  title: string
  blurb: string
  image: StoreImageData
  products: Product[]
}

/* Which product types each of Halvard's collections holds. */
const collectionTypes: Record<string, string[]> = {
  headphones: ["Headphones"],
  "earbuds-and-speakers": ["Earbuds", "Speaker"],
  keyboards: ["Keyboard", "Mouse", "Desk Mat"],
  lighting: ["Lighting"],
  power: ["Power"],
}

const allCollection: SubCollection = {
  handle: "all",
  title: "Shop all",
  blurb: "Audio and desk gear, built to disappear into the work.",
  image: store.heroes[0]!,
  products: store.products,
}

const subCollections: SubCollection[] = [
  allCollection,
  ...store.collections.map((collection) => ({
    handle: collection.handle,
    title: collection.title,
    blurb: collection.blurb,
    image: collection.image,
    products: store.products.filter((product) =>
      (collectionTypes[collection.handle] ?? []).includes(product.type)
    ),
  })),
]

/*
 * Tracks whether a horizontal scroller has more content to either side, so
 * the arrow buttons only appear when there is somewhere to go.
 */
function useScrollEdges() {
  const [node, setNode] = React.useState<HTMLElement | null>(null)
  const [edges, setEdges] = React.useState({ start: false, end: false })

  React.useEffect(() => {
    if (!node) return
    const update = () => {
      const max = node.scrollWidth - node.clientWidth
      setEdges({ start: node.scrollLeft > 2, end: node.scrollLeft < max - 2 })
    }
    update()
    node.addEventListener("scroll", update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => {
      node.removeEventListener("scroll", update)
      observer.disconnect()
    }
  }, [node])

  return { ref: setNode, node, edges }
}

const arrowClassName =
  "absolute top-[2.25rem] z-10 hidden size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground shadow-sm transition-opacity outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-[shown]:flex [&_svg]:size-4"

function SubCollectionNavHeader({
  active,
  onSelect,
}: {
  active: SubCollection
  onSelect: (collection: SubCollection) => void
}) {
  const reducedMotion = useReducedMotion()
  const { ref, node, edges } = useScrollEdges()

  const page = (direction: 1 | -1) => {
    if (!node) return
    node.scrollBy({
      left: direction * node.clientWidth * 0.8,
      behavior: reducedMotion ? "auto" : "smooth",
    })
  }

  return (
    <section
      data-slot="collection-header"
      aria-labelledby="collection-title"
      className="mx-auto max-w-7xl px-4 pt-6 md:px-8 md:pt-8"
    >
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <li className="inline-flex items-center gap-1.5">
            <a href="#" onClick={stayOnPage} className={linkClassName}>
              Home
            </a>
            <span aria-hidden>/</span>
          </li>
          {active.handle === "all" ? null : (
            <li className="inline-flex items-center gap-1.5">
              <a
                href="#"
                onClick={(event) => {
                  event.preventDefault()
                  onSelect(allCollection)
                }}
                className={linkClassName}
              >
                Shop all
              </a>
              <span aria-hidden>/</span>
            </li>
          )}
          <li>
            <span aria-current="page" className="text-foreground">
              {active.title}
            </span>
          </li>
        </ol>
      </nav>

      <div className="mt-2 flex flex-wrap items-end justify-between gap-x-8 gap-y-1">
        <div className="max-w-xl">
          <h1
            id="collection-title"
            tabIndex={-1}
            className="font-serif text-3xl outline-none md:text-4xl"
          >
            {active.title}
          </h1>
          <p className="mt-1.5 text-sm text-pretty text-muted-foreground">
            {active.blurb}
          </p>
        </div>
        <p className="text-sm text-muted-foreground tabular-nums">
          {plural(active.products.length)}
        </p>
      </div>

      <nav
        data-slot="collection-header-subnav"
        aria-label="Collections"
        className="relative mt-6 -mr-4 md:mr-0"
      >
        <button
          type="button"
          aria-label="Scroll collections back"
          tabIndex={-1}
          data-shown={edges.start ? "" : undefined}
          onClick={() => page(-1)}
          className={cn(arrowClassName, "-left-2")}
        >
          <ChevronLeftIcon aria-hidden />
        </button>
        <ul
          ref={ref}
          className="flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto pr-4 pb-1 md:scroll-px-0 md:gap-5 md:pr-0 [&::-webkit-scrollbar]:hidden"
        >
          {subCollections.map((collection) => {
            const current = collection.handle === active.handle
            return (
              <li key={collection.handle} className="shrink-0 snap-start">
                <a
                  href="#"
                  aria-current={current ? "page" : undefined}
                  onClick={(event) => {
                    event.preventDefault()
                    onSelect(collection)
                  }}
                  className="group/sub flex w-[5.5rem] flex-col items-center gap-2 rounded-md p-1 text-center outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-24"
                >
                  <span
                    className={cn(
                      "relative block size-[4.5rem] overflow-hidden rounded-full bg-muted ring-offset-2 ring-offset-background transition-shadow duration-150 md:size-20",
                      current
                        ? "ring-2 ring-foreground"
                        : "ring-1 ring-transparent group-hover/sub:ring-border"
                    )}
                  >
                    <StoreImage
                      image={collection.image}
                      ratio={1}
                      sizes="80px"
                      maxWidth={480}
                      alt=""
                      className="ease-out-quint transition-transform duration-500 motion-reduce:transition-none pointer-fine:group-hover/sub:scale-[1.06]"
                    />
                  </span>
                  <span className="relative text-xs leading-tight text-balance">
                    <span
                      className={cn(
                        current ? "text-foreground" : "text-muted-foreground",
                        "transition-colors group-hover/sub:text-foreground"
                      )}
                    >
                      {collection.title}
                    </span>
                    {current ? (
                      <motion.span
                        layoutId="subnav-underline"
                        aria-hidden
                        transition={spring.soft}
                        className="absolute inset-x-1 -bottom-1.5 h-0.5 rounded-full bg-foreground"
                      />
                    ) : null}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
        <button
          type="button"
          aria-label="Scroll collections forward"
          tabIndex={-1}
          data-shown={edges.end ? "" : undefined}
          onClick={() => page(1)}
          className={cn(arrowClassName, "right-2 md:-right-2")}
        >
          <ChevronRightIcon aria-hidden />
        </button>
      </nav>
    </section>
  )
}

function SubCollectionPage() {
  const [active, setActive] = React.useState(allCollection)
  const [announcement, setAnnouncement] = React.useState("")

  const select = (collection: SubCollection) => {
    setActive(collection)
    setAnnouncement(
      `${collection.title}, ${plural(collection.products.length)}`
    )
  }

  return (
    <div className="min-h-svh bg-background">
      <StoreBar
        name={store.name}
        nav={["Audio", "Desk", "Lighting", "Power", "Journal"]}
      />
      <main className="pb-16">
        <SubCollectionNavHeader active={active} onSelect={select} />
        <div className="mx-auto max-w-7xl px-4 pt-6 md:px-8">
          <PreviewHint className="mx-0 mb-6 text-left">
            Pick a collection: the title, count and grid change in place. On a
            phone the row scrolls sideways.
          </PreviewHint>
          {/* The grid cross-fades so a change of collection reads as one step. */}
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={active.handle}
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                transition: { duration: duration.base, ease: ease.out },
              }}
              exit={{
                opacity: 0,
                transition: { duration: duration.fast, ease: ease.in },
              }}
            >
              <ProductGrid
                products={active.products}
                sizes={GRID_SIZES}
                label={active.title}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}

export default function Preview() {
  return <SubCollectionPage />
}
