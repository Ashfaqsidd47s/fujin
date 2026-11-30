"use client"

import * as React from "react"
import { ArrowRightIcon, ChevronRightIcon } from "lucide-react"

import { getProduct, stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  AccountLink,
  CartLink,
  MobileMenu,
  ProductRow,
  SearchSheet,
  stay,
  useHeaderCart,
  Wordmark,
  type NavItem,
} from "./parts"

const store = stores.tech

type Department = {
  id: string
  label: string
  links: string[]
  /** The product the sub-panel features beneath its links. */
  featured?: Product
}

const departments: Department[] = [
  {
    id: "audio",
    label: "Audio",
    links: ["Headphones", "Earbuds", "Room speakers", "Cases and ear tips"],
    featured: getProduct("h1-wireless-headphones"),
  },
  {
    id: "desk",
    label: "Desk",
    links: ["Keyboards", "Mice", "Desk mats", "Lamps"],
    featured: getProduct("k65-mechanical-keyboard"),
  },
  {
    id: "power",
    label: "Power",
    links: ["Power banks", "Chargers", "Cables"],
    featured: getProduct("cell-10k-power-bank"),
  },
  {
    id: "wear",
    label: "Wearables",
    links: ["Watches", "Bands"],
    featured: getProduct("w1-field-watch"),
  },
]
const plainLinks = ["Compare", "Journal", "Support"]

const mobileNav: NavItem[] = [
  ...departments.map((department) => ({
    label: department.label,
    children: department.links,
  })),
  ...plainLinks.map((label) => ({ label })),
]

const rowClassName =
  "flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 text-left text-[0.9375rem] outline-none transition-colors duration-150 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"

function SubPanel({
  department,
  open,
  onClose,
}: {
  department: Department
  open: boolean
  onClose: () => void
}) {
  const { featured } = department

  return (
    <div
      id={`sidebar-panel-${department.id}`}
      data-slot="header-sidebar-panel"
      data-open={open || undefined}
      inert={!open}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault()
          onClose()
        }
      }}
      className={cn(
        "fixed inset-y-0 left-64 z-10 flex w-80 flex-col gap-6 overflow-y-auto border-r bg-background p-6 shadow-xl",
        // Unfolds out of the sidebar's edge: a clip from the left, with the
        // links fading in slightly behind it.
        "[clip-path:inset(0_100%_0_0)] data-open:[clip-path:inset(0)]",
        "ease-in-quart data-open:ease-out-quint transition-[clip-path] duration-200 data-open:duration-300",
        "motion-reduce:transition-none"
      )}
    >
      <div
        className={cn(
          "flex flex-col gap-6 opacity-0 transition-opacity duration-150",
          open && "opacity-100 delay-75 duration-200"
        )}
      >
        <p className="font-serif text-3xl">{department.label}</p>
        <ul className="-mx-3 flex flex-col">
          <li>
            <a
              href="#"
              onClick={stay}
              className={cn(rowClassName, "font-medium")}
            >
              Shop all {department.label.toLowerCase()}
              <ArrowRightIcon aria-hidden className="size-4" />
            </a>
          </li>
          {department.links.map((link) => (
            <li key={link}>
              <a href="#" onClick={stay} className={rowClassName}>
                {link}
              </a>
            </li>
          ))}
        </ul>
        {featured ? (
          <a
            href="#"
            onClick={stay}
            className="group/featured flex flex-col gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
          >
            <span className="block overflow-hidden rounded-md">
              {featured.images[0] ? (
                <StoreImage
                  image={featured.images[0]}
                  ratio={4 / 3}
                  sizes="272px"
                  maxWidth={640}
                  className="ease-out-quint transition-transform duration-700 group-hover/featured:scale-[1.03] motion-reduce:transition-none"
                />
              ) : null}
            </span>
            <span className="flex items-baseline justify-between gap-3 text-sm">
              <span>
                <span className="block text-xs text-muted-foreground">
                  Most chosen
                </span>
                {featured.title}
              </span>
              <Price
                price={featured.price}
                compareAtPrice={featured.compareAtPrice}
              />
            </span>
          </a>
        ) : null}
      </div>
    </div>
  )
}

function DesktopSidebar({ cartCount }: { cartCount: number }) {
  const [openId, setOpenId] = React.useState<string | null>(null)
  const asideRef = React.useRef<HTMLElement>(null)

  const close = React.useCallback((returnFocusTo?: string) => {
    setOpenId(null)
    if (returnFocusTo) {
      document
        .querySelector<HTMLElement>(
          `[data-department-trigger="${returnFocusTo}"]`
        )
        ?.focus()
    }
  }, [])

  // A press anywhere outside the sidebar and its panel closes the panel.
  React.useEffect(() => {
    if (!openId) return
    const onPointerDown = (event: PointerEvent) => {
      if (!asideRef.current?.contains(event.target as Node)) setOpenId(null)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [openId])

  return (
    <aside
      ref={asideRef}
      data-slot="header"
      aria-label="Store navigation"
      onKeyDown={(event) => {
        if (event.key === "Escape" && openId) {
          event.preventDefault()
          close(openId)
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpenId(null)
      }}
      className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r bg-background text-foreground lg:flex"
    >
      <div className="flex h-20 items-center px-6">
        <Wordmark store={store} className="text-[1.75rem]" />
      </div>

      <div className="px-3">
        <SearchSheet store={store} label="Search Halvard" />
      </div>

      <nav aria-label="Main" className="mt-6 flex-1 overflow-y-auto px-3">
        <ul className="flex flex-col">
          {departments.map((department) => {
            const open = openId === department.id
            return (
              <li key={department.id}>
                <button
                  type="button"
                  data-department-trigger={department.id}
                  aria-expanded={open}
                  aria-controls={`sidebar-panel-${department.id}`}
                  className={cn(rowClassName, open && "bg-accent")}
                  onClick={() => setOpenId(open ? null : department.id)}
                  onKeyDown={(event) => {
                    if (event.key !== "ArrowRight") return
                    event.preventDefault()
                    setOpenId(department.id)
                    // The panel is inert until React re-renders it open.
                    requestAnimationFrame(() =>
                      document
                        .querySelector<HTMLElement>(
                          `#sidebar-panel-${department.id} a`
                        )
                        ?.focus()
                    )
                  }}
                >
                  {department.label}
                  <ChevronRightIcon
                    aria-hidden
                    className={cn(
                      "ease-out-quint size-4 text-muted-foreground transition-transform duration-250 motion-reduce:transition-none",
                      open && "translate-x-0.5 text-foreground"
                    )}
                  />
                </button>
                {/* After its trigger, so Tab walks straight into the panel. */}
                <SubPanel
                  department={department}
                  open={open}
                  onClose={() => close(department.id)}
                />
              </li>
            )
          })}
        </ul>
        <ul className="mt-4 flex flex-col border-t pt-4">
          {plainLinks.map((label) => (
            <li key={label}>
              <a
                href="#"
                onClick={stay}
                className={cn(
                  rowClassName,
                  "text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center justify-between border-t px-3 py-3">
        <span className="px-3 text-xs text-muted-foreground">US · USD $</span>
        <span className="flex items-center">
          <AccountLink />
          <CartLink count={cartCount} />
        </span>
      </div>

      {/* Dims the page while a panel is out; a press on it closes the panel. */}
      <div
        aria-hidden
        className={cn(
          "fixed inset-y-0 right-0 left-64 -z-10 bg-black/25 opacity-0 transition-opacity duration-300 motion-reduce:transition-none",
          openId ? "opacity-100" : "pointer-events-none"
        )}
      />
    </aside>
  )
}

function MobileBar({ cartCount }: { cartCount: number }) {
  return (
    <header
      data-slot="header"
      className="sticky top-0 z-40 border-b bg-background text-foreground lg:hidden"
    >
      <div className="flex h-16 items-center gap-1 px-2 md:px-6">
        <MobileMenu store={store} nav={mobileNav} />
        <Wordmark store={store} className="ml-1" />
        <div className="ml-auto flex items-center">
          <SearchSheet store={store} />
          <CartLink count={cartCount} />
        </div>
      </div>
    </header>
  )
}

export default function Preview() {
  const cart = useHeaderCart(store)
  const hero = store.heroes[0]

  return (
    <>
      <DesktopSidebar cartCount={cart.count} />
      <MobileBar cartCount={cart.count} />
      <div className="lg:pl-64">
        <section
          aria-labelledby="sidebar-hero-title"
          className="relative isolate flex min-h-[70svh] items-end overflow-hidden"
        >
          {hero ? (
            <StoreImage
              image={hero}
              sizes="(min-width: 1024px) calc(100vw - 16rem), 100vw"
              priority
              className="absolute inset-0 -z-10"
            />
          ) : null}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-linear-to-t from-black/70 via-black/20 to-transparent"
          />
          <div className="flex flex-col items-start gap-4 p-6 text-white md:p-10">
            <p className="text-xs tracking-[0.2em] uppercase">
              Desk, after dark
            </p>
            <h1
              id="sidebar-hero-title"
              className="max-w-lg font-serif text-5xl leading-[1.02] md:text-6xl"
            >
              Gear that disappears into the work
            </h1>
            <a
              href="#"
              onClick={stay}
              className="inline-flex h-10 items-center rounded-md bg-white px-5 text-sm font-medium text-black outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              Shop the desk
            </a>
          </div>
        </section>
        <PreviewHint className="mt-8">
          On a wide screen, choose Audio or Desk in the sidebar: its panel
          unfolds beside it. Arrow right opens one from the keyboard.
        </PreviewHint>
        <ProductRow
          store={store}
          title="Most chosen"
          onAdd={(product) => cart.add(product)}
        />
        <PageFiller rows={2} />
      </div>
    </>
  )
}
