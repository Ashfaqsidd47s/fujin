"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  GlobeIcon,
  MapPinIcon,
  UserIcon,
  XIcon,
} from "lucide-react"
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
  type Variants,
} from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Collection } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import {
  MenuButton,
  preventNavigation,
  StoreHeader,
  StorePage,
} from "./storefront"

const store = stores.fashion

function collection(handle: string): Collection {
  const found = store.collections.find((item) => item.handle === handle)
  if (!found) throw new Error(`No collection "${handle}" in ${store.name}`)
  return found
}

type MenuNode = {
  id: string
  label: string
  /** How many pieces sit behind a link, shown muted after the label. */
  count?: number
  children?: MenuNode[]
  /** Campaign tiles under the links: one wide, or two side by side. */
  promos?: Collection[]
}

/* Three levels: Menu › Women › Clothing. Deeper than that, shoppers get lost. */
const tree: MenuNode = {
  id: "root",
  label: "Menu",
  promos: [collection("new-arrivals"), collection("footwear")],
  children: [
    { id: "new", label: "New arrivals", count: 24 },
    {
      id: "women",
      label: "Women",
      promos: [collection("outerwear")],
      children: [
        {
          id: "women-clothing",
          label: "Clothing",
          children: [
            { id: "women-coats", label: "Coats & jackets", count: 18 },
            { id: "women-knitwear", label: "Knitwear", count: 22 },
            { id: "women-dresses", label: "Dresses", count: 9 },
            { id: "women-shirts", label: "Shirts & tops", count: 16 },
            { id: "women-trousers", label: "Trousers & denim", count: 12 },
          ],
        },
        {
          id: "women-shoes",
          label: "Shoes",
          children: [
            { id: "women-boots", label: "Boots", count: 6 },
            { id: "women-sneakers", label: "Sneakers", count: 4 },
            { id: "women-loafers", label: "Loafers", count: 4 },
          ],
        },
        {
          id: "women-accessories",
          label: "Bags & accessories",
          children: [
            { id: "women-bags", label: "Bags", count: 9 },
            { id: "women-jewellery", label: "Jewellery", count: 14 },
            { id: "women-sunglasses", label: "Sunglasses", count: 7 },
          ],
        },
      ],
    },
    {
      id: "men",
      label: "Men",
      promos: [collection("knitwear")],
      children: [
        {
          id: "men-clothing",
          label: "Clothing",
          children: [
            { id: "men-overcoats", label: "Overcoats", count: 7 },
            { id: "men-knitwear", label: "Knitwear", count: 11 },
            { id: "men-shirts", label: "Polos & shirts", count: 10 },
            { id: "men-denim", label: "Denim", count: 5 },
          ],
        },
        {
          id: "men-shoes",
          label: "Shoes",
          children: [
            { id: "men-boots", label: "Chelsea boots", count: 3 },
            { id: "men-sneakers", label: "Court sneakers", count: 4 },
          ],
        },
      ],
    },
    { id: "journal", label: "Journal" },
    { id: "repairs", label: "Repairs & care" },
  ],
}

/**
 * Drawer timing on top of the Sheet primitive: in over 400ms with a long
 * ease-out settle, out in 250ms accelerating. The Sheet already drops the
 * transition under reduced motion.
 */
const drawerMotion =
  "duration-400 ease-out-quint data-[ending-style]:duration-250 data-[ending-style]:ease-in-quart"

/*
 * Going deeper, the child panel slides over from the right while the parent
 * drifts a quarter of the way left and fades, so the stack reads as pages
 * laid side by side. Going back reverses it. Both panels share one timing so
 * they move as a single surface.
 */
const slideVariants: Variants = {
  enter: (direction: 1 | -1) =>
    direction > 0
      ? { x: "100%", opacity: 1, zIndex: 1 }
      : { x: "-25%", opacity: 0.4, zIndex: 0 },
  center: { x: 0, opacity: 1 },
  exit: (direction: 1 | -1) =>
    direction > 0
      ? { x: "-25%", opacity: 0, zIndex: 0 }
      : { x: "100%", opacity: 1, zIndex: 1 },
}

/* Reduced motion: no travel at all, the panels simply cross-fade. */
const fadeVariants: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
}

const rowClassName =
  "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"

function MenuPanel({
  node,
  depth,
  direction,
  onOpen,
}: {
  node: MenuNode
  depth: number
  direction: 1 | -1
  onOpen: (child: MenuNode) => void
}) {
  // The panel that is leaving stays in the DOM for its exit animation; it
  // must not take clicks or focus while it slides away.
  const isPresent = useIsPresent()
  const reducedMotion = useReducedMotion()
  const children = node.children ?? []
  const top = depth === 0

  return (
    <motion.nav
      data-slot="mobile-menu-panel"
      data-menu-panel={node.id}
      aria-label={top ? "Main" : node.label}
      inert={!isPresent}
      custom={direction}
      variants={reducedMotion ? fadeVariants : slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{
        duration: reducedMotion ? duration.fast : duration.slow,
        ease: ease.out,
      }}
      className="absolute inset-0 flex flex-col overflow-y-auto overscroll-contain bg-background"
    >
      <ul className="flex flex-col gap-0.5 px-2 py-3">
        {top ? null : (
          <li>
            <a
              href="#"
              onClick={preventNavigation}
              className={cn(rowClassName, "h-12 font-medium")}
            >
              Shop all {node.label.toLowerCase()}
            </a>
          </li>
        )}
        {children.map((child) => (
          <li key={child.id}>
            {child.children ? (
              <button
                type="button"
                data-menu-node={child.id}
                className={cn(
                  rowClassName,
                  top ? "h-14 text-lg font-medium" : "h-12 text-base"
                )}
                onClick={() => onOpen(child)}
              >
                <span className="flex-1">{child.label}</span>
                <ChevronRightIcon
                  aria-hidden
                  className="size-4.5 text-muted-foreground"
                />
              </button>
            ) : (
              <a
                href="#"
                data-menu-node={child.id}
                onClick={preventNavigation}
                className={cn(
                  rowClassName,
                  top ? "h-14 text-lg font-medium" : "h-12 text-base"
                )}
              >
                <span className="flex-1">{child.label}</span>
                {child.count === undefined ? null : (
                  <span className="text-sm text-muted-foreground tabular-nums">
                    <span className="sr-only">, </span>
                    {child.count}
                    <span className="sr-only"> pieces</span>
                  </span>
                )}
              </a>
            )}
          </li>
        ))}
      </ul>

      {node.promos ? (
        <div
          className={cn(
            "grid gap-3 px-4 pt-2 pb-5",
            node.promos.length > 1 ? "grid-cols-2" : "mt-auto"
          )}
        >
          {node.promos.map((promo) => {
            const wide = node.promos?.length === 1
            return (
              <a
                key={promo.handle}
                href="#"
                onClick={preventNavigation}
                className="group relative block overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <div
                  className={cn(
                    "bg-muted",
                    wide ? "aspect-16/10" : "aspect-4/5"
                  )}
                >
                  <StoreImage
                    image={promo.image}
                    ratio={wide ? 16 / 10 : 4 / 5}
                    sizes={wide ? "352px" : "170px"}
                    maxWidth={828}
                    alt=""
                  />
                </div>
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/5 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
                  <p
                    className={cn(
                      "font-serif",
                      wide ? "text-xl" : "text-lg leading-tight"
                    )}
                  >
                    {promo.title}
                  </p>
                  {wide ? (
                    <p className="text-sm text-white/85">{promo.blurb}</p>
                  ) : null}
                </div>
              </a>
            )
          })}
        </div>
      ) : null}

      {top ? (
        <div className="mt-auto border-t px-2 py-3 text-sm">
          <ul className="flex flex-col">
            {[
              { icon: UserIcon, label: "Sign in or create an account" },
              { icon: MapPinIcon, label: "Find a store" },
              { icon: GlobeIcon, label: "United States · USD $" },
            ].map(({ icon: Icon, label }) => (
              <li key={label}>
                <a
                  href="#"
                  onClick={preventNavigation}
                  className={cn(rowClassName, "h-11 text-muted-foreground")}
                >
                  <Icon aria-hidden className="size-4" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </motion.nav>
  )
}

function DrillDownMenu() {
  const [open, setOpen] = React.useState(false)
  const [path, setPath] = React.useState<MenuNode[]>([tree])
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const viewportRef = React.useRef<HTMLDivElement>(null)
  // Where focus should land once the next panel has rendered. Written by the
  // click handlers, read once by the effect below.
  const pendingFocus = React.useRef<{ panel: string; node?: string } | null>(
    null
  )

  const current = path[path.length - 1] ?? tree
  const parent = path[path.length - 2]
  const depth = path.length - 1

  React.useEffect(() => {
    const target = pendingFocus.current
    pendingFocus.current = null
    const viewport = viewportRef.current
    if (!target || !viewport) return
    const panel = viewport.querySelector<HTMLElement>(
      `[data-menu-panel="${target.panel}"]`
    )
    // Deeper: the first link of the new level. Back: the item that opened
    // the level we just left, so the shopper is where they were.
    const element = target.node
      ? panel?.querySelector<HTMLElement>(`[data-menu-node="${target.node}"]`)
      : panel?.querySelector<HTMLElement>("a, button")
    element?.focus({ preventScroll: true })
  }, [path])

  const openNode = (child: MenuNode) => {
    setDirection(1)
    pendingFocus.current = { panel: child.id }
    setPath((current) => [...current, child])
  }

  const back = () => {
    if (!parent) return
    setDirection(-1)
    pendingFocus.current = { panel: parent.id, node: current.id }
    setPath((current) => current.slice(0, -1))
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        // Every visit starts from the top level. Resetting on open, not on
        // close, keeps the closing drawer from changing as it slides away.
        if (next) {
          setDirection(1)
          setPath([tree])
        }
        setOpen(next)
      }}
    >
      <StorePage
        store={store}
        header={
          <StoreHeader
            store={store}
            menu={<SheetTrigger render={<MenuButton />} />}
          />
        }
        hint="Open the menu and go to Women, then Clothing. Back returns you a level, with focus on the item you came from."
      />

      <SheetContent
        data-slot="mobile-menu"
        side="left"
        showCloseButton={false}
        className={cn(
          drawerMotion,
          // A strip of page stays visible, so tapping it closes the drawer.
          "w-[calc(100%-3rem)] max-w-sm gap-0 overflow-hidden"
        )}
      >
        <div
          data-slot="mobile-menu-header"
          className="flex h-16 shrink-0 items-center gap-1 border-b px-2"
        >
          {parent ? (
            <button
              type="button"
              aria-label={`Back to ${parent.label}`}
              className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              onClick={back}
            >
              <ChevronLeftIcon aria-hidden className="size-5" />
            </button>
          ) : (
            <span aria-hidden className="size-11 shrink-0" />
          )}
          <div className="flex min-w-0 flex-1 flex-col items-center text-center">
            {depth > 1 && parent ? (
              <span className="truncate text-xs text-muted-foreground">
                {parent.label}
              </span>
            ) : null}
            <SheetTitle className="w-full truncate text-base font-medium">
              <motion.span
                key={current.id}
                className="block truncate"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: duration.base, ease: ease.out }}
              >
                {current.label}
              </motion.span>
            </SheetTitle>
          </div>
          <SheetClose
            aria-label="Close menu"
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <XIcon aria-hidden className="size-5" />
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">
          Browse {store.name} by department.
        </SheetDescription>

        <div
          ref={viewportRef}
          data-slot="mobile-menu-viewport"
          className="relative min-h-0 flex-1 overflow-hidden"
        >
          <AnimatePresence initial={false} custom={direction}>
            <MenuPanel
              key={current.id}
              node={current}
              depth={depth}
              direction={direction}
              onOpen={openNode}
            />
          </AnimatePresence>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default function Preview() {
  return <DrillDownMenu />
}
