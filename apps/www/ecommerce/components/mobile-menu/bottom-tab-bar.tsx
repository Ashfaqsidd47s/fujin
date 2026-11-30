"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronRightIcon,
  HomeIcon,
  LayoutGridIcon,
  SearchIcon,
  ShoppingBagIcon,
  XIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { createLine, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/registry/fujin/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/registry/fujin/ui/sheet"

import { preventNavigation, StoreHeader } from "./storefront"

const store = stores.food

function productById(id: string): Product {
  const found = store.products.find((item) => item.id === id)
  if (!found) throw new Error(`No product "${id}" in ${store.name}`)
  return found
}

const shelf = [
  "food-huila-pink-bourbon",
  "food-uji-ceremonial-matcha",
  "food-dark-milk-bar",
  "food-raw-wildflower-honey",
].map(productById)

const initialLines = [createLine(productById("food-hearth-espresso"), 1)]

const popularSearches = ["Espresso", "Matcha", "Dripper", "Honey", "Tea"]
const menuLinks = [
  "Subscriptions",
  "Brew guides",
  "Wholesale",
  "Visit the roastery",
]

type SheetId = "menu" | "search" | "bag"
type TabId = "home" | SheetId

/** Every word of the query must start a word somewhere in the product. */
function matches(product: Product, query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const haystack = `${product.title} ${product.type} ${product.blurb}`
    .toLowerCase()
    .split(/[^a-z0-9%]+/)
  return words.every((word) => haystack.some((item) => item.startsWith(word)))
}

/*
 * Sheets rise from the bottom (400ms, ease-out-quint) and drop back in
 * 250ms (ease-in-quart). On wider screens the sheet is a centred card of the
 * same shape, so it does not stretch across a tablet.
 */
const sheetClassName =
  "duration-400 ease-out-quint data-[ending-style]:duration-250 data-[ending-style]:ease-in-quart gap-0 overflow-hidden rounded-t-2xl sm:mx-auto sm:max-w-lg sm:border-x"

function SheetHeader({ title }: { title: string }) {
  return (
    <div className="relative flex shrink-0 flex-col items-center border-b px-5 pt-2.5 pb-3">
      <span aria-hidden className="h-1 w-10 rounded-full bg-border" />
      <div className="mt-2.5 flex w-full items-center justify-between">
        <SheetTitle className="font-serif text-xl font-normal">
          {title}
        </SheetTitle>
        <SheetClose
          aria-label={`Close ${title.toLowerCase()}`}
          render={
            <Button variant="ghost" size="icon" className="-mr-2 size-11" />
          }
        >
          <XIcon aria-hidden className="size-5" />
        </SheetClose>
      </div>
    </div>
  )
}

function DockButton({
  tab,
  active,
  label,
  icon: Icon,
  badge,
  ...props
}: Omit<React.ComponentProps<"button">, "children"> & {
  tab: TabId
  active: boolean
  label: string
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  /** Bag count. The badge bumps whenever it goes up. */
  badge?: number
}) {
  return (
    <button
      type="button"
      data-slot="mobile-menu-tab"
      data-tab={tab}
      data-active={active || undefined}
      className="relative flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-[0.6875rem] font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-active:text-foreground"
      {...props}
    >
      {active ? (
        // One marker, shared between tabs, slides to whichever is active.
        <motion.span
          layoutId="dock-indicator"
          aria-hidden
          transition={spring.snappy}
          className="absolute top-0 h-[3px] w-6 rounded-full bg-foreground"
        />
      ) : null}
      <span className="relative">
        <Icon aria-hidden className="size-5.5" />
        {badge !== undefined && badge > 0 ? (
          <motion.span
            key={badge}
            aria-hidden
            initial={{ scale: 1.6 }}
            animate={{ scale: 1 }}
            transition={spring.snappy}
            className="absolute -top-1.5 -right-2.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] leading-none font-semibold text-primary-foreground tabular-nums"
          >
            {badge}
          </motion.span>
        ) : null}
      </span>
      {label}
    </button>
  )
}

function ShelfCard({
  product,
  onAdd,
}: {
  product: Product
  onAdd: (product: Product) => void
}) {
  const [added, setAdded] = React.useState(false)

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 1500)
    return () => window.clearTimeout(timer)
  }, [added])

  const image = product.images[0]

  return (
    <li className="flex flex-col gap-2.5">
      <div className="aspect-4/5 overflow-hidden rounded-lg bg-muted">
        {image ? (
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes="(min-width: 768px) 25vw, 50vw"
            maxWidth={828}
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-0.5">
        <h3 className="text-sm leading-snug font-medium">{product.title}</h3>
        <Price
          price={product.price}
          className="text-sm text-muted-foreground"
        />
      </div>
      <Button
        variant="outline"
        className="h-11 w-full"
        aria-label={`Add ${product.title} to bag`}
        onClick={() => {
          onAdd(product)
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
            className="inline-flex items-center gap-1.5"
          >
            {added ? (
              <>
                <CheckIcon aria-hidden className="size-4" />
                Added
              </>
            ) : (
              "Add to bag"
            )}
          </motion.span>
        </AnimatePresence>
      </Button>
    </li>
  )
}

function SearchSheetBody() {
  const [query, setQuery] = React.useState("")
  const trimmed = query.trim()
  const results = trimmed
    ? store.products.filter((product) => matches(product, trimmed))
    : []

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <form
        role="search"
        className="shrink-0 px-5 pt-4"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="relative block">
          <span className="sr-only">Search {store.name}</span>
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            data-search-input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Coffee, tea, brew gear"
            autoComplete="off"
            enterKeyHint="search"
            className="h-12 w-full rounded-full border border-input bg-muted/50 pr-4 pl-10 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      </form>
      <p role="status" className="sr-only">
        {trimmed
          ? results.length === 0
            ? `No products match ${trimmed}.`
            : `${results.length} ${results.length === 1 ? "product" : "products"} found.`
          : ""}
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {trimmed === "" ? (
          <div className="flex flex-col gap-3">
            <h3 className="text-xs tracking-widest text-muted-foreground uppercase">
              Popular
            </h3>
            <ul className="flex flex-wrap gap-2">
              {popularSearches.map((term) => (
                <li key={term}>
                  <button
                    type="button"
                    className="inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={() => setQuery(term)}
                  >
                    {term}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : results.length === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">
            Nothing matches “{trimmed}”. Try{" "}
            <button
              type="button"
              className="cursor-pointer rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setQuery("Espresso")}
            >
              espresso
            </button>{" "}
            or{" "}
            <button
              type="button"
              className="cursor-pointer rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setQuery("Tea")}
            >
              tea
            </button>
            .
          </p>
        ) : (
          <ul className="flex flex-col">
            {results.map((product) => (
              <li key={product.id} className="border-b last:border-b-0">
                <a
                  href="#"
                  onClick={preventNavigation}
                  className="flex min-h-16 items-center gap-3 rounded-md py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                    {product.images[0] ? (
                      <StoreImage
                        image={product.images[0]}
                        ratio={1}
                        sizes="48px"
                        maxWidth={320}
                        alt=""
                      />
                    ) : null}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium">
                      {product.title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {product.type}
                    </span>
                  </span>
                  <Price price={product.price} className="text-sm" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function BottomTabBar() {
  const cart = useDemoCart(initialLines)
  const [sheet, setSheet] = React.useState<SheetId | null>(null)
  const [status, setStatus] = React.useState("")
  const searchSheetRef = React.useRef<HTMLDivElement>(null)

  const add = (product: Product) => {
    cart.add(product)
    const count = cart.count + 1
    setStatus(
      `${product.title} added to your bag. ${count} ${count === 1 ? "item" : "items"}.`
    )
  }

  const sheetProps = (id: SheetId) => ({
    open: sheet === id,
    onOpenChange: (open: boolean) => setSheet(open ? id : null),
  })

  const tabProps = (id: SheetId) => ({
    active: sheet === id,
    "aria-haspopup": "dialog" as const,
    "aria-expanded": sheet === id,
    onClick: () => setSheet(id),
  })

  return (
    <div data-slot="demo-store-page" className="min-h-svh pb-28">
      <StoreHeader store={store} end={<span />} />

      <section className="mx-auto max-w-6xl px-4 pt-6 md:px-8 md:pt-10">
        <div className="flex items-end justify-between gap-4 pb-5">
          <div className="flex flex-col gap-1">
            <p className="text-xs tracking-widest text-muted-foreground uppercase">
              Roasted Monday
            </p>
            <h2 className="font-serif text-3xl leading-tight md:text-4xl">
              Fresh this week
            </h2>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {shelf.map((product) => (
            <ShelfCard key={product.id} product={product} onAdd={add} />
          ))}
        </ul>
        <PreviewHint className="mt-8 max-w-full">
          Add something and watch the bag tab. Menu, Search and Bag each open a
          sheet from the dock.
        </PreviewHint>
      </section>
      <PageFiller rows={2} />

      <p role="status" className="sr-only">
        {status}
      </p>

      {/*
       * The dock. Full width with the safe area under it on phones; from
       * 640px it floats as a centred pill instead of spanning a tablet.
       */}
      <nav
        data-slot="mobile-menu"
        aria-label="Shortcuts"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm sm:inset-x-auto sm:bottom-5 sm:left-1/2 sm:w-96 sm:-translate-x-1/2 sm:rounded-2xl sm:border sm:pb-0 sm:shadow-lg"
      >
        <div className="flex h-16 items-stretch gap-1 px-2 py-1">
          <a
            href="#"
            aria-current="page"
            onClick={preventNavigation}
            data-slot="mobile-menu-tab"
            data-active={sheet === null || undefined}
            className="relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[0.6875rem] font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-active:text-foreground"
          >
            {sheet === null ? (
              <motion.span
                layoutId="dock-indicator"
                aria-hidden
                transition={spring.snappy}
                className="absolute top-0 h-[3px] w-6 rounded-full bg-foreground"
              />
            ) : null}
            <HomeIcon aria-hidden className="size-5.5" />
            Home
          </a>
          <DockButton
            tab="menu"
            label="Menu"
            icon={LayoutGridIcon}
            {...tabProps("menu")}
          />
          <DockButton
            tab="search"
            label="Search"
            icon={SearchIcon}
            {...tabProps("search")}
          />
          <DockButton
            tab="bag"
            label="Bag"
            icon={ShoppingBagIcon}
            badge={cart.count}
            aria-label={`Bag, ${cart.count} ${cart.count === 1 ? "item" : "items"}`}
            {...tabProps("bag")}
          />
        </div>
      </nav>

      <Sheet {...sheetProps("menu")}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className={sheetClassName}
        >
          <SheetHeader title="Shop" />
          <SheetDescription className="sr-only">
            Collections and pages at {store.name}.
          </SheetDescription>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <ul className="flex flex-col">
              {store.collections.map((collection) => (
                <li key={collection.handle}>
                  <a
                    href="#"
                    onClick={preventNavigation}
                    className="flex min-h-16 items-center gap-3.5 rounded-lg px-2 transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <span className="size-12 shrink-0 overflow-hidden rounded-full bg-muted">
                      <StoreImage
                        image={collection.image}
                        ratio={1}
                        sizes="48px"
                        maxWidth={320}
                        alt=""
                      />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-medium">{collection.title}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {collection.blurb}
                      </span>
                    </span>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {collection.count}
                      <span className="sr-only"> products</span>
                    </span>
                    <ChevronRightIcon
                      aria-hidden
                      className="size-4 text-muted-foreground"
                    />
                  </a>
                </li>
              ))}
            </ul>
            <ul className="mt-2 flex flex-wrap gap-2 border-t px-2 pt-4">
              {menuLinks.map((label) => (
                <li key={label}>
                  <a
                    href="#"
                    onClick={preventNavigation}
                    className="inline-flex h-10 items-center rounded-full bg-muted px-4 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet {...sheetProps("search")}>
        <SheetContent
          ref={searchSheetRef}
          side="bottom"
          showCloseButton={false}
          // The field, not the close button, gets focus: the shopper opened
          // Search to type.
          initialFocus={() =>
            searchSheetRef.current?.querySelector<HTMLElement>(
              "[data-search-input]"
            ) ?? true
          }
          className={cn(sheetClassName, "h-[85dvh]")}
        >
          <SheetHeader title="Search" />
          <SheetDescription className="sr-only">
            Search coffee, tea and brew gear.
          </SheetDescription>
          <SearchSheetBody />
        </SheetContent>
      </Sheet>

      <Sheet {...sheetProps("bag")}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className={sheetClassName}
        >
          <SheetHeader title="Bag" />
          <SheetDescription className="sr-only">
            {cart.count} {cart.count === 1 ? "item" : "items"}, subtotal{" "}
            {formatMoney(cart.subtotal)}.
          </SheetDescription>
          {cart.lines.length === 0 ? (
            <div className="flex flex-col items-center gap-4 px-5 py-10 text-center">
              <p className="text-sm text-muted-foreground">
                Your bag is empty.
              </p>
              <SheetClose
                render={<Button variant="outline" className="h-12 w-full" />}
              >
                Keep browsing
              </SheetClose>
            </div>
          ) : (
            <>
              <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
                {cart.lines.map((line) => (
                  <li
                    key={line.id}
                    className="flex items-center gap-3 border-b py-3 last:border-b-0"
                  >
                    <span className="size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                      {line.product.images[0] ? (
                        <StoreImage
                          image={line.product.images[0]}
                          ratio={1}
                          sizes="56px"
                          maxWidth={320}
                          alt=""
                        />
                      ) : null}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium">
                        {line.product.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {Object.values(line.options).join(" · ")} · Qty{" "}
                        {line.quantity}
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-0.5">
                      <span className="text-sm tabular-nums">
                        {formatMoney(line.product.price * line.quantity)}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${line.product.title}`}
                        className="inline-flex min-h-6 cursor-pointer items-center rounded-sm text-xs text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => {
                          cart.remove(line.id)
                          setStatus(`${line.product.title} removed.`)
                        }}
                      >
                        Remove
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="shrink-0 border-t px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div className="flex items-baseline justify-between pb-3">
                  <span className="text-sm text-muted-foreground">
                    Subtotal
                  </span>
                  <span className="text-lg font-medium tabular-nums">
                    {formatMoney(cart.subtotal)}
                  </span>
                </div>
                <a
                  href="#"
                  onClick={preventNavigation}
                  className={cn(buttonVariants(), "h-12 w-full text-base")}
                >
                  Checkout
                </a>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default function Preview() {
  return <BottomTabBar />
}
