"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"
import { motion } from "motion/react"

import { getProduct, stores } from "@/ecommerce/data"
import type {
  Product,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/fujin/ui/tabs"

import { stay, useHeaderCart } from "../header/parts"
import { MegaHeader, MegaMenuPage, type MegaDepartment } from "./mega-header"
import { isAimingAt, type Point } from "./use-mega-menu"

const store = stores.tech

type SubCategory = {
  name: string
  from: number
  image?: StoreImageData
}

/* One sub-category per product type, priced from its cheapest product. */
function subCategory(name: string, type: string): SubCategory {
  const products = store.products.filter((product) => product.type === type)
  return {
    name,
    from: Math.min(...products.map((product) => product.price)),
    image: products[0]?.images[0],
  }
}

type Department = {
  id: string
  label: string
  subCategories: SubCategory[]
  pick?: Product
  pickNote: string
}

const departments: Department[] = [
  {
    id: "audio",
    label: "Audio",
    subCategories: [
      subCategory("Headphones", "Headphones"),
      subCategory("Earbuds", "Earbuds"),
      subCategory("Room speakers", "Speaker"),
    ],
    pick: getProduct("s2-studio-headphones"),
    pickNote: "Flat, honest monitoring for long edits.",
  },
  {
    id: "desk",
    label: "Desk",
    subCategories: [
      subCategory("Keyboards", "Keyboard"),
      subCategory("Mice", "Mouse"),
      subCategory("Desk mats", "Desk Mat"),
      subCategory("Lamps", "Lighting"),
    ],
    pick: getProduct("k65-mechanical-keyboard"),
    pickNote: "Gasket-mounted, quiet enough for calls.",
  },
  {
    id: "carry",
    label: "Everyday carry",
    subCategories: [
      subCategory("Watches", "Smartwatch"),
      subCategory("Power banks", "Power"),
    ],
    pick: getProduct("cell-10k-power-bank"),
    pickNote: "Two laptop top-ups in a jacket pocket.",
  },
]

/* Cornerstone's brand index, adapted: this store has one brand, so it indexes products. */
const index = Object.entries(
  [...store.products]
    .sort((a, b) => a.title.localeCompare(b.title))
    .reduce<Record<string, Product[]>>((groups, product) => {
      const letter = product.title[0]?.toUpperCase() ?? "#"
      ;(groups[letter] ??= []).push(product)
      return groups
    }, {})
)

const AZ = "a-z"

function subscribeToWide(onChange: () => void) {
  const query = window.matchMedia("(min-width: 1024px)")
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/* Vertical tabs beside the content on wide screens, a sideways row on small. */
function useWide() {
  return React.useSyncExternalStore(
    subscribeToWide,
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => true
  )
}

/*
 * Hovering a department shows it at once, unless the pointer is on its way
 * into the content (inside the triangle from its last position to the
 * content's left edge). Then the change waits until the pointer rests, so
 * cutting across "Desk" to reach a link under "Audio" keeps "Audio".
 */
function useAimedHover(
  contentRef: React.RefObject<HTMLElement | null>,
  activate: (value: string) => void
) {
  const lastPoint = React.useRef<Point | null>(null)
  const timer = React.useRef(0)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const consider = (value: string, event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return
    const point = { x: event.clientX, y: event.clientY }
    const content = contentRef.current
    const aiming =
      content &&
      isAimingAt(
        lastPoint.current,
        point,
        content.getBoundingClientRect(),
        "left"
      )
    window.clearTimeout(timer.current)
    if (aiming) {
      timer.current = window.setTimeout(() => activate(value), 120)
    } else {
      activate(value)
    }
  }

  return {
    onListPointerMove: (event: React.PointerEvent) => {
      lastPoint.current = { x: event.clientX, y: event.clientY }
    },
    onListPointerLeave: () => window.clearTimeout(timer.current),
    tabHandlers: (value: string) => ({
      onPointerEnter: (event: React.PointerEvent) => consider(value, event),
      onPointerMove: (event: React.PointerEvent) => consider(value, event),
    }),
  }
}

const linkClassName =
  "rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"

function SubCategoryCard({ item }: { item: SubCategory }) {
  return (
    <a
      href="#"
      onClick={stay}
      className={cn(
        linkClassName,
        "group/sub flex items-center gap-4 p-2 transition-colors duration-150 hover:bg-accent"
      )}
    >
      <span className="block size-16 shrink-0 overflow-hidden rounded-md bg-muted">
        {item.image ? (
          <StoreImage
            image={item.image}
            ratio={1}
            sizes="64px"
            maxWidth={320}
            alt=""
          />
        ) : null}
      </span>
      <span className="flex flex-col">
        <span className="text-sm font-medium">{item.name}</span>
        <span className="text-sm text-muted-foreground">
          From {formatMoney(item.from)}
        </span>
      </span>
    </a>
  )
}

function StaffPick({ product, note }: { product: Product; note: string }) {
  return (
    <a
      href="#"
      onClick={stay}
      className={cn(linkClassName, "group/pick flex flex-col gap-3")}
    >
      <span className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
        Staff pick
      </span>
      <span className="block overflow-hidden rounded-md">
        {product.images[0] ? (
          <StoreImage
            image={product.images[0]}
            ratio={4 / 3}
            sizes="260px"
            maxWidth={640}
            className="ease-out-quint transition-transform duration-700 group-hover/pick:scale-[1.03] motion-reduce:transition-none"
          />
        ) : null}
      </span>
      <span className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{product.title}</span>
        <Price price={product.price} compareAtPrice={product.compareAtPrice} />
      </span>
      <Rating
        value={product.rating.average}
        count={product.rating.count}
        className="text-xs"
      />
      <span className="text-sm text-muted-foreground">{note}</span>
    </a>
  )
}

function Fade({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: duration.base, ease: ease.out }}
    >
      {children}
    </motion.div>
  )
}

function DepartmentsPanel() {
  const wide = useWide()
  const [value, setValue] = React.useState(departments[0]?.id ?? AZ)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const aim = useAimedHover(contentRef, setValue)

  return (
    <Tabs
      value={value}
      onValueChange={(next) => setValue(String(next))}
      orientation={wide ? "vertical" : "horizontal"}
      className="mx-auto max-w-7xl gap-0 px-4 py-6 md:px-8 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10 lg:py-8"
    >
      <TabsList
        variant="line"
        indicator
        activateOnFocus
        aria-label="Departments"
        onPointerMove={aim.onListPointerMove}
        onPointerLeave={aim.onListPointerLeave}
        className="-mx-4 w-[calc(100%+2rem)] [scrollbar-width:none] overflow-x-auto px-4 lg:mx-0 lg:w-full lg:self-start lg:overflow-visible lg:px-0"
      >
        {departments.map((department) => (
          <TabsTrigger
            key={department.id}
            value={department.id}
            {...aim.tabHandlers(department.id)}
            className="min-h-11 shrink-0 px-3 text-[0.9375rem] font-normal lg:justify-start"
          >
            {department.label}
          </TabsTrigger>
        ))}
        <TabsTrigger
          value={AZ}
          {...aim.tabHandlers(AZ)}
          className="min-h-11 shrink-0 px-3 text-[0.9375rem] font-normal lg:justify-start"
        >
          A–Z index
        </TabsTrigger>
      </TabsList>

      <div ref={contentRef} className="min-w-0 pt-6 lg:pt-0">
        {departments.map((department) => (
          <TabsContent
            key={department.id}
            value={department.id}
            className="rounded-none text-base focus-visible:ring-offset-4"
          >
            <Fade>
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
                <div className="flex flex-col gap-4">
                  <a
                    href="#"
                    onClick={stay}
                    className={cn(
                      linkClassName,
                      "inline-flex w-fit items-center gap-2 font-serif text-3xl"
                    )}
                  >
                    Shop all {department.label.toLowerCase()}
                    <ArrowRightIcon aria-hidden className="size-5" />
                  </a>
                  <ul className="-mx-2 grid gap-1 sm:grid-cols-2">
                    {department.subCategories.map((item) => (
                      <li key={item.name}>
                        <SubCategoryCard item={item} />
                      </li>
                    ))}
                  </ul>
                </div>
                {department.pick ? (
                  <div className="max-lg:hidden">
                    <StaffPick
                      product={department.pick}
                      note={department.pickNote}
                    />
                  </div>
                ) : null}
              </div>
            </Fade>
          </TabsContent>
        ))}
        <TabsContent value={AZ} className="rounded-none text-base">
          <Fade>
            <p className="font-serif text-3xl">Every product, A to Z</p>
            <div className="mt-5 columns-2 gap-8 sm:columns-3 lg:columns-4">
              {index.map(([letter, products]) => (
                <section
                  key={letter}
                  aria-label={letter}
                  className="mb-5 break-inside-avoid"
                >
                  <p
                    aria-hidden
                    className="text-xs tracking-[0.16em] text-muted-foreground"
                  >
                    {letter}
                  </p>
                  <ul>
                    {products.map((product) => (
                      <li key={product.id}>
                        <a
                          href="#"
                          onClick={stay}
                          className={cn(
                            linkClassName,
                            "-mx-1 inline-flex min-h-8 items-center px-1 text-sm underline-offset-4 hover:underline"
                          )}
                        >
                          {product.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </Fade>
        </TabsContent>
      </div>
    </Tabs>
  )
}

const megaDepartments: MegaDepartment[] = [
  { id: "shop", label: "Shop", panel: <DepartmentsPanel /> },
]

export default function Preview() {
  const cart = useHeaderCart(store)

  return (
    <MegaMenuPage
      title="Gear that disappears into the work"
      hero={store.heroes[0]}
      hint="Open Shop, then hover or arrow through the departments on the left. Cutting diagonally across them into the products keeps the one you started on."
    >
      <MegaHeader
        store={store}
        departments={megaDepartments}
        links={["New", "Compare", "Support"]}
        cartCount={cart.count}
      />
    </MegaMenuPage>
  )
}
