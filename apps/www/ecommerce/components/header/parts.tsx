"use client"

import * as React from "react"
import {
  ChevronDownIcon,
  MenuIcon,
  SearchIcon,
  ShoppingBagIcon,
  UserIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Product, Store } from "@/ecommerce/data/types"
import { createLine, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { spring } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

/*
 * Pieces every header variant shares: the icon buttons, the cart link with
 * its count, the mobile drawer, the search sheet and a product row that
 * gives the cart count something to count. The header variants differ in
 * structure and scroll behaviour, not in these.
 */

export type NavItem = {
  label: string
  /** Second-level links, shown in the drawer and in sub-panels. */
  children?: string[]
}

/** Primary navigation built from a store's collections. */
export function storeNav(store: Store, extra: NavItem[] = []): NavItem[] {
  return [
    ...store.collections.map((collection) => ({ label: collection.title })),
    ...extra,
  ]
}

/** Every link in a preview stays on the page. */
export function stay(event: React.MouseEvent) {
  event.preventDefault()
}

/*
 * `currentColor`-based, so the same button works on a solid bar and over a
 * photograph: the hover tint and the ring follow whatever the text colour is.
 */
export const iconButtonClassName =
  "relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 outline-none hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current [&_svg]:size-5"

export const navLinkClassName =
  "relative -mx-1.5 inline-flex h-10 items-center rounded-sm px-1.5 text-sm whitespace-nowrap outline-none after:absolute after:inset-x-1.5 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-250 after:ease-out-quint hover:after:scale-x-100 focus-visible:ring-2 focus-visible:ring-current motion-reduce:after:transition-none"

export function Wordmark({
  store,
  className,
}: {
  store: Store
  className?: string
}) {
  return (
    <a
      href="#"
      onClick={stay}
      data-slot="header-logo"
      className={cn(
        "inline-flex items-center rounded-sm font-serif text-2xl leading-none whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-current",
        className
      )}
    >
      {store.name}
      <span className="sr-only">, home</span>
    </a>
  )
}

export function AccountLink({ className }: { className?: string }) {
  return (
    <a
      href="#"
      onClick={stay}
      aria-label="Account"
      data-slot="header-account"
      className={cn(iconButtonClassName, className)}
    >
      <UserIcon aria-hidden />
    </a>
  )
}

/*
 * The count is part of the link's name ("Cart, 2 items"), so a screen reader
 * hears it on focus; the visible badge is decorative. The badge pops when the
 * count changes so the eye catches where the item went.
 */
export function CartLink({
  count,
  className,
  badgeClassName,
}: {
  count: number
  className?: string
  /** For bars over photographs, where the default dark badge disappears. */
  badgeClassName?: string
}) {
  return (
    <a
      href="#"
      onClick={stay}
      aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
      data-slot="header-cart"
      className={cn(iconButtonClassName, className)}
    >
      <ShoppingBagIcon aria-hidden />
      <AnimatePresence initial={false}>
        {count > 0 ? (
          <motion.span
            key={count}
            aria-hidden
            data-slot="header-cart-count"
            initial={{ scale: 0.4 }}
            animate={{ scale: 1 }}
            transition={spring.snappy}
            className={cn(
              "absolute top-0.5 right-0.5 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[0.6875rem] leading-none font-medium text-primary-foreground tabular-nums",
              badgeClassName
            )}
          >
            {count}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </a>
  )
}

/* A second-level list in the drawer: a plain disclosure, height animated. */
function DrawerGroup({ item }: { item: NavItem }) {
  const [open, setOpen] = React.useState(false)
  const id = React.useId()

  if (!item.children?.length) {
    return (
      <li>
        <a
          href="#"
          onClick={stay}
          className="flex min-h-12 items-center rounded-md px-3 text-base outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          {item.label}
        </a>
      </li>
    )
  }

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-12 w-full cursor-pointer items-center justify-between rounded-md px-3 text-left text-base outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        {item.label}
        <ChevronDownIcon
          aria-hidden
          className={cn(
            "ease-out-quint size-4 text-muted-foreground transition-transform duration-250 motion-reduce:transition-none",
            open && "rotate-180"
          )}
        />
      </button>
      {/* grid-rows 0fr -> 1fr animates to the content's own height. */}
      <div
        id={id}
        inert={!open}
        className={cn(
          "ease-out-quint grid transition-[grid-template-rows] duration-250 motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <ul className="overflow-hidden pl-3">
          {item.children.map((child) => (
            <li key={child}>
              <a
                href="#"
                onClick={stay}
                className="flex min-h-10 items-center rounded-md px-3 text-sm text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {child}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}

/* Below `lg` every variant falls back to this drawer from the left edge. */
export function MobileMenu({
  store,
  nav,
  className,
}: {
  store: Store
  nav: NavItem[]
  className?: string
}) {
  return (
    <Sheet>
      <SheetTrigger
        aria-label="Menu"
        data-slot="header-menu-button"
        className={cn(iconButtonClassName, className)}
      >
        <MenuIcon aria-hidden />
      </SheetTrigger>
      <SheetContent side="left" className="gap-0">
        <SheetHeader className="border-b">
          <SheetTitle className="font-serif text-2xl font-normal">
            {store.name}
          </SheetTitle>
        </SheetHeader>
        <nav aria-label="Main" className="p-2">
          <ul>
            {nav.map((item) => (
              <DrawerGroup key={item.label} item={item} />
            ))}
          </ul>
        </nav>
        <div className="mt-auto flex flex-col gap-1 border-t p-2 text-sm">
          {["Account", "Help and returns", "Find a store"].map((label) => (
            <a
              key={label}
              href="#"
              onClick={stay}
              className="flex min-h-10 items-center rounded-md px-3 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              {label}
            </a>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export function matchProducts(store: Store, query: string) {
  const term = query.trim().toLowerCase()
  if (!term) return []
  return store.products.filter((product) =>
    `${product.title} ${product.type}`.toLowerCase().includes(term)
  )
}

export function SearchResultLink({ product }: { product: Product }) {
  return (
    <a
      href="#"
      onClick={stay}
      className="flex items-center gap-3 rounded-md p-2 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="block size-12 shrink-0 overflow-hidden rounded-sm">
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
        <span className="truncate text-sm">{product.title}</span>
        <span className="text-xs text-muted-foreground">{product.type}</span>
      </span>
      <Price
        price={product.price}
        compareAtPrice={product.compareAtPrice}
        className="text-sm"
      />
    </a>
  )
}

/*
 * A small, honest search: it filters the store's own products as you type.
 * The full predictive-search patterns live in their own component; a header
 * only needs its search button to lead somewhere real.
 */
export function SearchSheet({
  store,
  label,
  className,
}: {
  store: Store
  /** Shows a field-like trigger with this text instead of the bare icon. */
  label?: string
  className?: string
}) {
  const [query, setQuery] = React.useState("")
  const results = matchProducts(store, query).slice(0, 5)
  const inputId = React.useId()

  return (
    <Sheet onOpenChange={(open) => (open ? null : setQuery(""))}>
      <SheetTrigger
        aria-label={label ? undefined : "Search"}
        data-slot="header-search-button"
        className={cn(
          label
            ? "flex h-10 w-full cursor-pointer items-center gap-2 rounded-md border px-3 text-sm text-muted-foreground transition-colors duration-150 outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4"
            : iconButtonClassName,
          className
        )}
      >
        <SearchIcon aria-hidden />
        {label}
      </SheetTrigger>
      <SheetContent side="top" className="gap-0">
        <SheetHeader className="mx-auto w-full max-w-2xl px-4 pt-6 pb-2">
          <SheetTitle render={<label htmlFor={inputId} />}>
            Search {store.name}
          </SheetTitle>
        </SheetHeader>
        <div className="mx-auto w-full max-w-2xl px-4 pb-6">
          <div className="relative">
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id={inputId}
              type="search"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Try "${store.products[0]?.type.toLowerCase() ?? "new"}"`}
              className="h-12 w-full rounded-md border bg-background pr-3 pl-9 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
            />
          </div>
          <p role="status" className="mt-3 text-xs text-muted-foreground">
            {query.trim()
              ? `${results.length} ${results.length === 1 ? "product" : "products"} found`
              : "Start typing to search the shop."}
          </p>
          {results.length > 0 ? (
            <ul className="mt-2 flex flex-col">
              {results.map((product) => (
                <li key={product.id}>
                  <SearchResultLink product={product} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}

/*
 * Preview content: four products with an add button each, so the header's
 * cart count can be seen changing. A polite status line says what happened.
 */
export function ProductRow({
  store,
  title,
  onAdd,
  className,
}: {
  store: Store
  title: string
  onAdd: (product: Product) => void
  className?: string
}) {
  const [message, setMessage] = React.useState("")
  const products = store.products.filter((p) => p.inventory > 0).slice(0, 4)

  return (
    <section
      aria-label={title}
      className={cn("mx-auto w-full max-w-7xl px-4 py-12 md:px-8", className)}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-serif text-3xl">{title}</h2>
        <p role="status" className="text-right text-sm text-muted-foreground">
          {message}
        </p>
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
        {products.map((product) => (
          <li key={product.id} className="flex flex-col gap-2">
            <div className="overflow-hidden rounded-md">
              {product.images[0] ? (
                <StoreImage
                  image={product.images[0]}
                  ratio={4 / 5}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  maxWidth={828}
                />
              ) : null}
            </div>
            <div className="flex items-start justify-between gap-2 text-sm">
              <span>{product.title}</span>
              <Price
                price={product.price}
                compareAtPrice={product.compareAtPrice}
              />
            </div>
            <button
              type="button"
              aria-label={`Add ${product.title} to bag`}
              className="mt-1 inline-flex h-9 cursor-pointer items-center justify-center rounded-md border text-sm transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] motion-reduce:active:scale-100"
              onClick={() => {
                onAdd(product)
                setMessage(`${product.title} added to your bag`)
              }}
            >
              Add to bag
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** The cart every header preview shares, starting with one item in it. */
export function useHeaderCart(store: Store) {
  const first = store.products[0]
  const [initial] = React.useState(() => (first ? [createLine(first)] : []))
  return useDemoCart(initial)
}
