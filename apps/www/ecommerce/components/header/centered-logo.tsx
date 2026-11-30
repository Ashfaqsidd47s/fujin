"use client"

import * as React from "react"
import { SearchIcon, XIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  AccountLink,
  CartLink,
  iconButtonClassName,
  matchProducts,
  MobileMenu,
  navLinkClassName,
  ProductRow,
  SearchResultLink,
  stay,
  storeNav,
  useHeaderCart,
  Wordmark,
} from "./parts"

const store = stores.home
const nav = storeNav(store, [{ label: "Journal" }, { label: "The studio" }])

/*
 * The search icon grows into a field where it stands. The field is always
 * rendered at full width and revealed with clip-path, so nothing beside it
 * reflows; collapsed, the clip is a 40px circle exactly over the icon.
 * On small screens the field spans the whole bar, and the circle starts over
 * the search icon, which sits second after the menu button.
 */
function ExpandingSearch() {
  const [open, setOpen] = React.useState(false)
  // Kept when the field closes, so reopening it finds what was typed.
  const [query, setQuery] = React.useState("")
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const fieldId = React.useId()
  const resultsId = React.useId()

  const results = matchProducts(store, query).slice(0, 4)
  const showResults = open && query.trim().length > 0
  const statusText = showResults
    ? results.length
      ? `${results.length} ${results.length === 1 ? "piece" : "pieces"} match “${query.trim()}”`
      : `Nothing matches “${query.trim()}”. Try a room, such as lighting.`
    : ""

  // The button is invisible while the field is open, so focus can only go
  // back to it once React has shown it again: after the render, not before.
  const returnFocus = React.useRef(false)
  React.useEffect(() => {
    if (open) {
      inputRef.current?.focus()
    } else if (returnFocus.current) {
      returnFocus.current = false
      buttonRef.current?.focus()
    }
  }, [open])

  const close = (restoreFocus: boolean) => {
    returnFocus.current = returnFocus.current || restoreFocus
    setOpen(false)
  }

  return (
    <div
      data-slot="header-search"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close(false)
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault()
          close(true)
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label="Search"
        aria-expanded={open}
        aria-controls={fieldId}
        className={cn(iconButtonClassName, open && "invisible")}
        onClick={() => setOpen(true)}
      >
        <SearchIcon aria-hidden />
      </button>

      <form
        id={fieldId}
        role="search"
        aria-label="Search the shop"
        data-open={open || undefined}
        inert={!open}
        onSubmit={(event) => event.preventDefault()}
        className={cn(
          "absolute inset-y-0 right-2 left-2 z-10 my-auto flex h-10 items-center rounded-full border bg-background has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring lg:right-auto lg:left-6 lg:w-80",
          "opacity-0 data-open:opacity-100",
          "[clip-path:inset(0_calc(100%-80px)_0_40px_round_20px)] lg:[clip-path:inset(0_calc(100%-40px)_0_0_round_20px)]",
          "data-open:[clip-path:inset(0_0_0_0_round_20px)] lg:data-open:[clip-path:inset(0_0_0_0_round_20px)]",
          "ease-in-quart data-open:ease-out-quint transition-[clip-path,opacity] duration-200 data-open:duration-300",
          "motion-reduce:transition-opacity"
        )}
      >
        <SearchIcon
          aria-hidden
          className="ml-2.5 size-5 shrink-0 text-muted-foreground lg:ml-2.5"
        />
        <label htmlFor={`${fieldId}-input`} className="sr-only">
          Search {store.name}
        </label>
        <input
          ref={inputRef}
          id={`${fieldId}-input`}
          type="search"
          autoComplete="off"
          value={query}
          aria-controls={resultsId}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Lamps, oak, linen…"
          className="h-full min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="button"
          aria-label="Close search"
          className="mr-1 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => close(true)}
        >
          <XIcon aria-hidden className="size-4" />
        </button>
      </form>

      {/* Outside the form: the form's clip-path would cut the list off. */}
      <p role="status" className="sr-only">
        {statusText}
      </p>
      <div
        id={resultsId}
        className={cn(
          "absolute top-[calc(50%+1.75rem)] right-2 left-2 z-10 rounded-lg border bg-popover p-2 text-popover-foreground shadow-md lg:right-auto lg:left-6 lg:w-80",
          !showResults && "hidden"
        )}
      >
        <p aria-hidden className="px-2 pb-1 text-xs text-muted-foreground">
          {statusText}
        </p>
        {results.length ? (
          <ul>
            {results.map((product) => (
              <li key={product.id}>
                <SearchResultLink product={product} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  )
}

function CenteredLogoHeader({ cartCount }: { cartCount: number }) {
  return (
    <header
      data-slot="header"
      className="border-b bg-background text-foreground"
    >
      {/*
       * Equal side columns keep the wordmark optically centred whatever the
       * utilities on either side add up to.
       */}
      <div className="relative mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-2 lg:h-20 lg:px-6">
        <div className="flex items-center">
          <MobileMenu store={store} nav={nav} className="lg:hidden" />
          <ExpandingSearch />
        </div>
        <Wordmark store={store} className="text-2xl lg:text-[2rem]" />
        <div
          data-slot="header-utilities"
          className="flex items-center justify-end"
        >
          <AccountLink className="max-sm:hidden" />
          <CartLink count={cartCount} />
        </div>
      </div>
      <nav aria-label="Main" className="hidden border-t lg:block">
        <ul className="mx-auto flex h-12 max-w-7xl items-center justify-center gap-9 px-6">
          {nav.map((item) => (
            <li key={item.label}>
              <a href="#" onClick={stay} className={navLinkClassName}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

export default function Preview() {
  const cart = useHeaderCart(store)
  const hero = store.heroes[1]

  return (
    <>
      <CenteredLogoHeader cartCount={cart.count} />
      <PreviewHint className="mt-4">
        Open search beside the logo and type “oak”. Escape folds it back into
        the icon.
      </PreviewHint>
      <section
        aria-labelledby="centered-hero-title"
        className="mx-auto mt-4 grid max-w-7xl gap-6 px-4 md:px-8 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-12"
      >
        <div className="overflow-hidden rounded-md">
          {hero ? (
            <StoreImage
              image={hero}
              ratio={3 / 2}
              sizes="(min-width: 1024px) 58vw, 100vw"
              priority
            />
          ) : null}
        </div>
        <div className="flex flex-col items-start gap-4 pb-2">
          <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
            The autumn edit
          </p>
          <h1
            id="centered-hero-title"
            className="font-serif text-4xl leading-[1.05] md:text-5xl"
          >
            Rooms that take their time
          </h1>
          <p className="max-w-sm text-muted-foreground">
            Solid oak, bouclé and hand-thrown clay, made in small runs by the
            workshops we have known for years.
          </p>
          <a
            href="#"
            onClick={stay}
            className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Shop seating
          </a>
        </div>
      </section>
      <ProductRow
        store={store}
        title="Made in small runs"
        onAdd={(product) => cart.add(product)}
      />
      <PageFiller rows={2} />
    </>
  )
}
