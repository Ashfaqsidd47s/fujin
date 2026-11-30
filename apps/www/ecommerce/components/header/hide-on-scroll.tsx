"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/fujin/ui/dropdown-menu"

import {
  AccountLink,
  CartLink,
  MobileMenu,
  navLinkClassName,
  ProductRow,
  SearchSheet,
  stay,
  useHeaderCart,
  Wordmark,
  type NavItem,
} from "./parts"

const store = stores.food
const shopLinks = store.collections.map((collection) => collection.title)
const links = ["Subscriptions", "Brew guides", "Our growers"]
const nav: NavItem[] = [
  { label: "Shop", children: [...shopLinks, "Gift cards"] },
  ...links.map((label) => ({ label })),
]

/* Ignore the sub-pixel jitter of trackpads and inertial scrolling. */
const MIN_DELTA_PX = 4
/* Near the top there is nothing to make room for, so the bar always shows. */
const ALWAYS_SHOW_ABOVE_PX = 160

/*
 * Whether the shopper is scrolling down, past the top of the page. Read once
 * per frame. The first upward movement returns `false`, which brings the bar
 * back immediately: on-scroll-up, as Dawn calls it.
 */
function useScrollingDown() {
  const [down, setDown] = React.useState(false)

  React.useEffect(() => {
    let last = window.scrollY
    let frame = 0

    const update = () => {
      const y = window.scrollY
      const delta = y - last
      if (Math.abs(delta) < MIN_DELTA_PX) return
      last = y
      setDown(delta > 0 && y > ALWAYS_SHOW_ABOVE_PX)
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  return down
}

function ShopMenu({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  return (
    <DropdownMenu onOpenChange={onOpenChange}>
      <DropdownMenuTrigger
        className={cn(navLinkClassName, "cursor-pointer gap-1")}
      >
        Shop
        <ChevronDownIcon
          aria-hidden
          className="ease-out-quint size-3.5 transition-transform duration-200 in-data-[popup-open]:rotate-180 motion-reduce:transition-none"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-52">
        {shopLinks.map((label) => (
          <DropdownMenuItem
            key={label}
            className="min-h-9"
            render={<a href="#" onClick={stay} />}
          >
            {label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="min-h-9"
          render={<a href="#" onClick={stay} />}
        >
          Gift cards
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function HideOnScrollHeader({ cartCount }: { cartCount: number }) {
  const scrollingDown = useScrollingDown()
  const [menuOpen, setMenuOpen] = React.useState(false)
  // Only keyboard focus pins the bar. A mouse click leaves focus on the link
  // it hit, and that should not stop the bar from getting out of the way.
  const [keyboardFocus, setKeyboardFocus] = React.useState(false)

  const hidden = scrollingDown && !menuOpen && !keyboardFocus

  return (
    <header
      data-slot="header"
      data-hidden={hidden || undefined}
      onFocus={(event) =>
        setKeyboardFocus(event.target.matches(":focus-visible"))
      }
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setKeyboardFocus(false)
        }
      }}
      className={cn(
        "sticky top-0 z-40 border-b bg-background text-foreground",
        // Returning is an entrance (ease-out); leaving is quicker (ease-in).
        "ease-out-quint transition-transform duration-250",
        "data-hidden:ease-in-quart data-hidden:-translate-y-full data-hidden:duration-200",
        "motion-reduce:transition-none"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-2 md:px-6 lg:gap-10 lg:px-8">
        <MobileMenu store={store} nav={nav} className="lg:hidden" />
        <Wordmark store={store} />
        <nav aria-label="Main" className="hidden flex-1 lg:block">
          <ul className="flex items-center gap-7">
            <li>
              <ShopMenu onOpenChange={setMenuOpen} />
            </li>
            {links.map((label) => (
              <li key={label}>
                <a href="#" onClick={stay} className={navLinkClassName}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div
          data-slot="header-utilities"
          className="ml-auto flex items-center lg:ml-0"
        >
          <SearchSheet store={store} />
          <AccountLink className="max-sm:hidden" />
          <CartLink count={cartCount} />
        </div>
      </div>
    </header>
  )
}

export default function Preview() {
  const cart = useHeaderCart(store)
  const hero = store.heroes[2]

  return (
    <>
      <HideOnScrollHeader cartCount={cart.count} />
      <section
        aria-labelledby="hide-hero-title"
        className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 md:px-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pt-12"
      >
        <div className="flex flex-col items-start gap-5">
          <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
            New harvest
          </p>
          <h1
            id="hide-hero-title"
            className="font-serif text-5xl leading-[1.02] md:text-6xl"
          >
            Pink Bourbon from Huila, roasted on Tuesday
          </h1>
          <p className="max-w-md text-muted-foreground">
            Bright, floral and forgiving to brew. Every bag ships within two
            days of roasting, with the roast date on the label.
          </p>
          <a
            href="#"
            onClick={stay}
            className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Shop coffee
          </a>
        </div>
        <div className="overflow-hidden rounded-md">
          {hero ? (
            <StoreImage
              image={hero}
              ratio={4 / 3}
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority
            />
          ) : null}
        </div>
      </section>
      <PreviewHint className="mt-10">
        Scroll down and the bar slips away; nudge back up and it returns. It
        stays while the Shop menu is open or it has keyboard focus.
      </PreviewHint>
      <ProductRow
        store={store}
        title="Fresh this week"
        onAdd={(product) => cart.add(product)}
      />
      <PageFiller rows={3} />
    </>
  )
}
