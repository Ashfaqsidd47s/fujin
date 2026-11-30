"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { HeartIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { formatMoney } from "@/ecommerce/lib/format"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import {
  firstImage,
  headerControlClassName,
  Heart,
  isSoldOut,
  itemCount,
  productsByHandle,
  stayOnPage,
  StoreHeader,
  useAnnouncer,
  WishlistMark,
} from "./shared"

const store = stores.home
const [throwProduct, chair, vessels, planter, rug] = productsByHandle(store, [
  "merino-throw",
  "arlo-boucle-lounge-chair",
  "paper-clay-vessels",
  "turned-oak-planter",
  "round-jute-rug",
]) as [Product, Product, Product, Product, Product]

type Saved = {
  product: Product
  /** The colour or size chosen when it was saved: a wishlist keeps the variant. */
  options: Record<string, string>
  /** Removed rows stay as an "Undo" line until the drawer closes. */
  removed: boolean
}

const initialSaved: Saved[] = [
  { product: chair, options: { Fabric: "Oat Bouclé" }, removed: false },
  { product: vessels, options: { Finish: "Raw Clay" }, removed: false },
  { product: planter, options: { Size: "Medium, Ø 14 cm" }, removed: false },
  { product: rug, options: { Size: "Ø 200 cm" }, removed: false },
]

/** "Restocking in March", from the product's own notes, when it has one. */
function restockNote(product: Product) {
  return product.features.find((feature) => /restock|back in/i.test(feature))
}

function StockLine({ product }: { product: Product }) {
  if (isSoldOut(product)) {
    return (
      <p className="text-xs text-muted-foreground">
        Sold out{restockNote(product) ? `. ${restockNote(product)}.` : "."}
      </p>
    )
  }
  if (product.inventory <= 5) {
    return <p className="text-xs">Only {product.inventory} left</p>
  }
  return <p className="text-xs text-muted-foreground">In stock</p>
}

function SavedLine({
  item,
  onMove,
  onRemove,
  onUndo,
}: {
  item: Saved
  onMove: () => void
  onRemove: () => void
  onUndo: () => void
}) {
  const { product, options } = item
  const soldOut = isSoldOut(product)
  const summary = Object.values(options).join(" · ")

  if (item.removed) {
    return (
      <div
        data-slot="wishlist-line-removed"
        className="flex min-h-12 items-center justify-between gap-4 rounded-md bg-muted/60 px-4 py-2 text-sm"
      >
        <p>
          Removed <span className="font-medium">{product.title}</span>.
        </p>
        <Button
          variant="ghost"
          size="sm"
          data-focus-key={`${product.id}-undo`}
          className="-mr-2 underline underline-offset-4"
          aria-label={`Undo, keep ${product.title}`}
          onClick={onUndo}
        >
          Undo
        </Button>
      </div>
    )
  }

  return (
    <div data-slot="wishlist-line" className="flex gap-4">
      <div className="w-20 shrink-0 overflow-hidden rounded-sm bg-muted">
        <StoreImage
          image={firstImage(product)}
          ratio={4 / 5}
          sizes="80px"
          maxWidth={240}
          alt=""
          className={cn(soldOut && "opacity-60")}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm leading-snug font-medium">
            <a
              href="#"
              onClick={stayOnPage}
              className="rounded-sm outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"
            >
              {product.title}
            </a>
          </h3>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="shrink-0 text-sm"
          />
        </div>
        {summary ? (
          <p className="text-xs text-muted-foreground">{summary}</p>
        ) : null}
        <StockLine product={product} />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {soldOut ? null : (
            <Button
              variant="outline"
              size="sm"
              data-focus-key={`${product.id}-move`}
              aria-label={`Move to cart, ${product.title}`}
              onClick={onMove}
            >
              Move to cart
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            data-focus-key={`${product.id}-remove`}
            className="text-muted-foreground"
            aria-label={`Remove, ${product.title}`}
            onClick={onRemove}
          >
            Remove
          </Button>
        </div>
      </div>
    </div>
  )
}

function EmptyWishlist() {
  return (
    <div
      data-slot="wishlist-empty"
      className="flex flex-1 flex-col items-center justify-center gap-3 px-8 py-16 text-center"
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-muted">
        <HeartIcon aria-hidden className="size-5" />
      </span>
      <p className="font-serif text-2xl">Nothing saved yet</p>
      <p className="max-w-xs text-sm text-muted-foreground">
        Save any piece and it waits here, in the colour and size you chose,
        until you are ready for it.
      </p>
    </div>
  )
}

function WishlistDrawer({
  saved,
  onSavedChange,
  onMoveToCart,
}: {
  saved: Saved[]
  onSavedChange: (next: Saved[]) => void
  onMoveToCart: (items: Saved[]) => void
}) {
  const reducedMotion = useReducedMotion()
  const [open, setOpen] = React.useState(false)
  // Feedback lives in the footer, which is always there, so a message never
  // pushes the list around.
  const [note, setNote] = React.useState("")
  const drawerRef = React.useRef<HTMLDivElement>(null)

  const active = saved.filter((item) => !item.removed)
  const movable = active.filter((item) => !isSoldOut(item.product))
  const movableTotal = movable.reduce(
    (sum, item) => sum + item.product.price,
    0
  )

  /*
   * The button that was pressed is about to disappear. Render the change
   * synchronously, then put focus somewhere meaningful straight away (the
   * next row's same action, or the drawer's heading when nothing is left),
   * before the dialog's focus trap notices the loss and falls back to the
   * drawer itself.
   */
  const commit = (update: () => void, focusKey: string | null) => {
    flushSync(update)
    const drawer = drawerRef.current
    const target = focusKey
      ? drawer?.querySelector<HTMLElement>(`[data-focus-key="${focusKey}"]`)
      : null
    const heading = drawer?.querySelector<HTMLElement>(
      '[data-slot="sheet-title"]'
    )
    ;(target ?? heading)?.focus()
  }

  /* The next row that can also be moved, so focus stays on the same action. */
  const nextMoveKey = (index: number) => {
    const next = saved.find(
      (item, at) => at > index && !item.removed && !isSoldOut(item.product)
    )
    return next ? `${next.product.id}-move` : null
  }

  const move = (index: number) => {
    const item = saved[index]
    if (!item) return
    commit(() => {
      onMoveToCart([item])
      onSavedChange(saved.filter((_, at) => at !== index))
      setNote(`Moved ${item.product.title} to your cart.`)
    }, nextMoveKey(index))
  }

  const setRemoved = (index: number, removed: boolean) => {
    const item = saved[index]
    if (!item) return
    commit(
      () => {
        onSavedChange(
          saved.map((entry, at) =>
            at === index ? { ...entry, removed } : entry
          )
        )
        setNote(
          removed
            ? `Removed ${item.product.title}.`
            : `${item.product.title} is back in your wishlist.`
        )
      },
      `${item.product.id}-${removed ? "undo" : "remove"}`
    )
  }

  const moveAll = () => {
    if (movable.length === 0) return
    commit(() => {
      onMoveToCart(movable)
      onSavedChange(
        saved.filter((item) => !item.removed && isSoldOut(item.product))
      )
      setNote(`Moved ${itemCount(movable.length)} to your cart.`)
    }, null)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) {
          // Closing makes removals final; until then, Undo is always one tap away.
          onSavedChange(saved.filter((item) => !item.removed))
          setNote("")
        }
      }}
    >
      <SheetTrigger
        aria-label={`Wishlist, ${itemCount(active.length)}`}
        className={headerControlClassName}
      >
        <WishlistMark count={active.length} />
      </SheetTrigger>
      <SheetContent
        ref={drawerRef}
        data-slot="wishlist-drawer"
        side="right"
        className="w-full gap-0 sm:max-w-md"
      >
        <SheetHeader className="border-b px-6 pt-6 pr-14 pb-4">
          <SheetTitle
            tabIndex={-1}
            className="rounded-sm font-serif text-2xl font-normal outline-none"
          >
            Wishlist{" "}
            <span className="font-sans text-base text-muted-foreground tabular-nums">
              ({active.length})
            </span>
          </SheetTitle>
          <SheetDescription>
            Saved on this device. Sign in to keep it everywhere.
          </SheetDescription>
        </SheetHeader>

        {saved.length === 0 ? (
          <EmptyWishlist />
        ) : (
          <ul className="flex flex-col px-6">
            <AnimatePresence initial={false} mode="popLayout">
              {saved.map((item, index) => (
                <motion.li
                  key={item.product.id}
                  layout={reducedMotion ? false : "position"}
                  initial={false}
                  exit={{
                    opacity: 0,
                    transition: { duration: duration.fast, ease: ease.in },
                  }}
                  transition={spring.soft}
                  className="border-b py-5 last:border-b-0"
                >
                  <SavedLine
                    item={item}
                    onMove={() => move(index)}
                    onRemove={() => setRemoved(index, true)}
                    onUndo={() => setRemoved(index, false)}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}

        <SheetFooter className="sticky bottom-0 gap-3 border-t bg-background px-6 pt-4 pb-6">
          <p
            role="status"
            className="min-h-5 text-sm text-muted-foreground"
            data-slot="wishlist-drawer-note"
          >
            {note ||
              (movable.length > 0
                ? `${itemCount(movable.length)} ready to move to your cart.`
                : "")}
          </p>
          {movable.length > 0 ? (
            <Button className="h-12 text-[15px]" onClick={moveAll}>
              Move all to cart · {formatMoney(movableTotal)}
            </Button>
          ) : null}
          <Button
            variant="outline"
            className="h-12 text-[15px]"
            onClick={() => setOpen(false)}
          >
            Continue shopping
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function ColourPicker({
  product,
  value,
  onValueChange,
}: {
  product: Product
  value: string
  onValueChange: (value: string) => void
}) {
  const option = product.options.find((item) => item.name === "Colour")
  if (!option) return null
  return (
    <fieldset data-slot="wishlist-colour" className="min-w-0">
      <legend className="mb-2 text-sm">
        <span className="font-medium">Colour:</span>{" "}
        <span className="text-muted-foreground">{value}</span>
      </legend>
      <div className="flex gap-2">
        {option.values.map((candidate) => (
          <label key={candidate.label} className="cursor-pointer">
            <input
              type="radio"
              name="wishlist-drawer-colour"
              value={candidate.label}
              checked={candidate.label === value}
              onChange={() => onValueChange(candidate.label)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "flex size-10 items-center justify-center rounded-full border ring-offset-2 ring-offset-background transition-shadow duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                candidate.label === value
                  ? "ring-2 ring-foreground"
                  : "hover:ring-1 hover:ring-muted-foreground"
              )}
            >
              <span
                className="size-8 rounded-full ring-1 ring-foreground/10 ring-inset"
                style={{ backgroundColor: candidate.color }}
              />
            </span>
            <span className="sr-only">{candidate.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function DrawerWishlistPage() {
  const [saved, setSaved] = React.useState(initialSaved)
  const [bag, setBag] = React.useState(0)
  const [options, setOptions] = React.useState(() =>
    defaultOptions(throwProduct)
  )
  const [message, announce] = useAnnouncer()
  const colour = options.Colour ?? ""
  const throwSaved = saved.some(
    (item) => item.product.id === throwProduct.id && !item.removed
  )
  const image =
    throwProduct.images[
      throwProduct.options
        .find((option) => option.name === "Colour")
        ?.values.find((value) => value.label === colour)?.imageIndex ?? 0
    ] ?? firstImage(throwProduct)

  const toggleThrow = () => {
    const next = throwSaved
      ? saved.filter((item) => item.product.id !== throwProduct.id)
      : [
          { product: throwProduct, options: { ...options }, removed: false },
          ...saved.filter((item) => item.product.id !== throwProduct.id),
        ]
    setSaved(next)
    const count = next.filter((item) => !item.removed).length
    announce(
      throwSaved
        ? `Removed ${throwProduct.title} from your wishlist. ${itemCount(count)} saved.`
        : `Saved ${throwProduct.title}, ${colour}. ${itemCount(count)} in your wishlist.`
    )
  }

  // The drawer's own footer announces moves; the page behind is inert then.
  const moveToCart = (items: Saved[]) => {
    setBag((count) => count + items.length)
  }

  return (
    <div className="min-h-svh bg-background">
      <StoreHeader
        store={store}
        links={["Living", "Dining", "Bedroom", "Lighting", "Journal"]}
        bagCount={bag}
        wishlist={
          <WishlistDrawer
            saved={saved}
            onSavedChange={setSaved}
            onMoveToCart={moveToCart}
          />
        }
      />
      <PreviewHint className="mx-4 mt-4 md:mx-auto">
        Save the throw, then open the wishlist from the heart in the header.
      </PreviewHint>
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-5 md:grid-cols-2 md:gap-12 md:px-8 md:py-8">
        <div className="overflow-hidden rounded-sm bg-muted">
          <StoreImage
            image={image}
            ratio={1}
            sizes="(min-width: 1024px) 460px, (min-width: 768px) 45vw, 100vw"
            priority
            className="aspect-[3/2] md:aspect-square"
          />
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h1 className="font-serif text-3xl md:text-4xl">
              {throwProduct.title}
            </h1>
            <Price price={throwProduct.price} className="text-lg" />
            <Rating
              value={throwProduct.rating.average}
              count={throwProduct.rating.count}
            />
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {throwProduct.blurb}
          </p>
          <ColourPicker
            product={throwProduct}
            value={colour}
            onValueChange={(value) =>
              setOptions((current) => ({ ...current, Colour: value }))
            }
          />
          <div className="flex gap-2">
            <Button
              className="h-12 flex-1 text-[15px]"
              onClick={() => {
                setBag((count) => count + 1)
                announce(
                  `Added ${throwProduct.title}, ${colour}, to your cart.`
                )
              }}
            >
              Add to cart
            </Button>
            <Button
              variant="outline"
              aria-pressed={throwSaved}
              data-slot="wishlist-save"
              className="h-12 px-5 text-[15px]"
              onClick={toggleThrow}
            >
              <Heart filled={throwSaved} />
              Save
            </Button>
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  )
}

export default function Preview() {
  return <DrawerWishlistPage />
}
