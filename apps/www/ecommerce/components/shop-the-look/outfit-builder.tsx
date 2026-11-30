"use client"

import * as React from "react"
import { CheckIcon, ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type {
  Product,
  ProductOption,
  StoreImage as StoreImageData,
} from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/fujin/ui/tabs"

import {
  CropSafeMedia,
  isSoldOut,
  pinClassName,
  pinPosition,
  productById,
  StoreBar,
  useTransientFlag,
  type Focus,
  type Spot,
} from "./shared"

const store = stores.fashion

type Look = {
  id: string
  name: string
  note: string
  image: StoreImageData
  focus: Focus
  pieces: Spot[]
}

/*
 * Three looks from the lifestyle shoot. Pins are read off each photograph
 * and placed on the piece itself; items with no match in the catalogue (a
 * scarf, a cap, shorts) have no pin and are not offered.
 */
const looks: Look[] = [
  {
    id: "town",
    name: "Town, Saturday",
    note: "Ivory mohair, cognac leather and stone suede for a cold, bright morning.",
    // "Woman in a cream cable-knit jumper, mustard silk scarf, dark trousers
    // and a brown leather shoulder bag on a city pavement" (2:3).
    image: store.lifestyle[1]!,
    focus: { x: 0.5, y: 0.5 },
    pieces: [
      // The knit below the scarf, the woven bag at her hip, the raised shoe.
      {
        product: productById(store, "lo-lumen-mohair-crewneck"),
        x: 0.5,
        y: 0.42,
      },
      {
        product: productById(store, "lo-vela-top-handle-bag"),
        x: 0.655,
        y: 0.39,
      },
      {
        product: productById(store, "lo-fen-suede-sneaker"),
        x: 0.72,
        y: 0.665,
      },
    ],
  },
  {
    id: "camel",
    name: "The camel coat",
    note: "A long wrap coat over knee-high leather, with the bag carried low.",
    // "Woman in a camel coat with a checked wool scarf, tan leather tote,
    // brown knee boots and dark sunglasses in a white studio" (4:5).
    image: store.lifestyle[0]!,
    focus: { x: 0.5, y: 0.5 },
    pieces: [
      { product: productById(store, "lo-hale-wrap-coat"), x: 0.375, y: 0.42 },
      {
        product: productById(store, "lo-vela-top-handle-bag"),
        x: 0.66,
        y: 0.66,
      },
      { product: productById(store, "lo-holt-chelsea-boot"), x: 0.548, y: 0.8 },
      { product: productById(store, "lo-lido-sunglasses"), x: 0.553, y: 0.158 },
    ],
  },
  {
    id: "studio",
    name: "Late summer",
    note: "A soft knitted polo and burnished leather, for the first cool evenings.",
    // "Man in a sand camp-collar shirt, brown shorts and leather slip-ons
    // seated in a sunlit studio" (2:3).
    image: store.lifestyle[3]!,
    focus: { x: 0.5, y: 0.5 },
    pieces: [
      // Left chest of the polo, and the front shoe.
      { product: productById(store, "lo-corso-knitted-polo"), x: 0.4, y: 0.34 },
      {
        product: productById(store, "lo-holt-chelsea-boot"),
        x: 0.38,
        y: 0.795,
      },
    ],
  },
]

/* -------------------------------------------------------------------------- */
/* Selection state                                                            */
/* -------------------------------------------------------------------------- */

type PieceState = { included: boolean; size: string }
type LookState = Record<string, PieceState>

/** The option to pick per piece: size, waist and so on. Colours are fixed. */
function sizeOption(product: Product): ProductOption | undefined {
  return product.options.find(
    (option) =>
      option.values.length > 1 && !option.values.some((value) => value.color)
  )
}

function initialLookState(look: Look): LookState {
  return Object.fromEntries(
    look.pieces.map((piece) => [
      piece.product.id,
      // Every available piece starts in the look; no size is guessed.
      { included: !isSoldOut(piece.product), size: "" },
    ])
  )
}

/* -------------------------------------------------------------------------- */
/* Pieces                                                                     */
/* -------------------------------------------------------------------------- */

/*
 * Size chips on native radios. Choosing a size also puts the piece back in
 * the look, since that is plainly what the shopper wants.
 */
function SizeChips({
  product,
  option,
  value,
  invalid,
  groupId,
  onChange,
}: {
  product: Product
  option: ProductOption
  value: string
  invalid: boolean
  groupId: string
  onChange: (size: string) => void
}) {
  return (
    <fieldset
      id={groupId}
      aria-invalid={invalid || undefined}
      className="flex flex-col gap-1.5"
    >
      <legend
        className={cn(
          "mb-1.5 text-xs",
          invalid ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {invalid ? `Choose a ${option.name.toLowerCase()}` : option.name}
        <span className="sr-only"> for {product.title}</span>
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {option.values.map((size) => {
          const unavailable = size.available === false
          const id = `${groupId}-${size.label}`
          return (
            <label
              key={size.label}
              htmlFor={id}
              className={cn(
                "relative",
                unavailable ? "cursor-not-allowed" : "cursor-pointer"
              )}
            >
              <input
                id={id}
                type="radio"
                name={groupId}
                value={size.label}
                checked={value === size.label}
                disabled={unavailable}
                onChange={() => onChange(size.label)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex min-h-8 min-w-10 items-center justify-center rounded-md border px-2 text-xs whitespace-nowrap tabular-nums transition-colors duration-150",
                  "peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background",
                  "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                  unavailable
                    ? "border-dashed text-muted-foreground line-through"
                    : invalid
                      ? "border-destructive/60 hover:border-foreground"
                      : "hover:border-foreground"
                )}
              >
                {size.label}
              </span>
              {unavailable ? <span className="sr-only">, sold out</span> : null}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function PieceRow({
  piece,
  number,
  state,
  invalid,
  idPrefix,
  onToggle,
  onSize,
}: {
  piece: Spot
  number: number
  state: PieceState
  invalid: boolean
  idPrefix: string
  onToggle: (included: boolean) => void
  onSize: (size: string) => void
}) {
  const { product } = piece
  const option = sizeOption(product)
  const soldOut = isSoldOut(product)
  const checkboxId = `${idPrefix}-include`
  const image = product.images[0]

  return (
    <li
      data-slot="shop-the-look-piece"
      data-included={state.included ? "" : undefined}
      className="flex gap-3 border-b py-4 first:pt-0 last:border-b-0"
    >
      <div className="flex size-6 shrink-0 items-center justify-center pt-0.5">
        <input
          id={checkboxId}
          type="checkbox"
          checked={state.included}
          disabled={soldOut}
          onChange={(event) => onToggle(event.target.checked)}
          className="size-[1.125rem] cursor-pointer accent-primary outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed"
        />
      </div>
      {image ? (
        <div
          className={cn(
            "relative aspect-4/5 w-14 shrink-0 overflow-hidden rounded-md bg-muted transition-opacity duration-150",
            !state.included && "opacity-50"
          )}
        >
          <StoreImage image={image} sizes="56px" maxWidth={320} alt="" />
          <span
            aria-hidden
            className="absolute top-1 left-1 flex size-5 items-center justify-center rounded-full bg-background text-[0.625rem] font-semibold tabular-nums"
          >
            {number}
          </span>
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex items-start justify-between gap-3">
          <label
            htmlFor={checkboxId}
            className={cn(
              "flex min-w-0 cursor-pointer flex-col gap-0.5 text-sm",
              soldOut && "cursor-not-allowed"
            )}
          >
            <span className="leading-snug font-medium">{product.title}</span>
            <span className="text-xs text-muted-foreground">
              {soldOut
                ? `${product.type} · Sold out`
                : option
                  ? product.type
                  : `${product.type} · One size`}
            </span>
          </label>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className={cn(
              "shrink-0 flex-col items-end gap-0 text-sm",
              (!state.included || soldOut) && "text-muted-foreground"
            )}
          />
        </div>
        {option && !soldOut ? (
          <SizeChips
            product={product}
            option={option}
            value={state.size}
            invalid={invalid}
            groupId={`${idPrefix}-size`}
            onChange={onSize}
          />
        ) : null}
      </div>
    </li>
  )
}

/* -------------------------------------------------------------------------- */
/* Total and add                                                              */
/* -------------------------------------------------------------------------- */

/* The total rolls to its new value, so a change reads as a change. */
function RollingTotal({ amount }: { amount: number }) {
  return (
    <span className="relative inline-flex overflow-hidden tabular-nums">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={amount}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: duration.base, ease: ease.out }}
        >
          {formatMoney(amount)}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function LookPanel({
  look,
  state,
  onChange,
  bagCount,
  onAddLook,
}: {
  look: Look
  state: LookState
  onChange: (productId: string, next: Partial<PieceState>) => void
  bagCount: number
  onAddLook: (lines: { product: Product; size: string }[]) => void
}) {
  const baseId = React.useId()
  const [invalid, setInvalid] = React.useState<string[]>([])
  const [message, setMessage] = React.useState("")
  const [added, flashAdded] = useTransientFlag()

  const pieceId = (index: number) => `${baseId}-piece-${index}`
  const included = look.pieces.filter(
    (piece) => state[piece.product.id]?.included && !isSoldOut(piece.product)
  )
  const total = included.reduce((sum, piece) => sum + piece.product.price, 0)
  const nothing = included.length === 0

  const addLook = () => {
    if (nothing) return
    const missing = included.filter(
      (piece) => sizeOption(piece.product) && !state[piece.product.id]?.size
    )
    if (missing.length > 0) {
      setInvalid(missing.map((piece) => piece.product.id))
      const names = missing.map((piece) => piece.product.title)
      setMessage(
        `Choose a size for the ${names.join(" and the ")} to add the look.`
      )
      // Take the shopper straight to the first size still missing.
      const first = look.pieces.indexOf(missing[0]!)
      const firstChip = document.querySelector<HTMLInputElement>(
        `#${CSS.escape(`${pieceId(first)}-size`)} input:not(:disabled)`
      )
      firstChip?.focus()
      return
    }
    onAddLook(
      included.map((piece) => ({
        product: piece.product,
        size: state[piece.product.id]?.size ?? "",
      }))
    )
    flashAdded()
    setInvalid([])
    const count = bagCount + included.length
    setMessage(
      `Added ${included.length} ${included.length === 1 ? "piece" : "pieces"} from ${look.name}. ${count} ${count === 1 ? "item" : "items"} in your bag.`
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-12">
      <CropSafeMedia
        image={look.image}
        focus={look.focus}
        sizes="(min-width: 1024px) 320px, (min-width: 768px) 40vw, 100vw"
        className="aspect-square md:aspect-2/3 md:rounded-lg"
      >
        {look.pieces.map((piece, index) => (
          <button
            key={piece.product.id}
            type="button"
            aria-label={`${index + 1}. ${piece.product.title}. Go to this piece`}
            onClick={() => {
              const row = document.getElementById(`${pieceId(index)}-include`)
              row?.focus({ preventScroll: true })
              row?.scrollIntoView({ block: "center", behavior: "smooth" })
            }}
            className={cn(
              pinClassName,
              !state[piece.product.id]?.included && "opacity-60"
            )}
            style={pinPosition(piece)}
          >
            <span aria-hidden className="relative">
              {index + 1}
            </span>
          </button>
        ))}
      </CropSafeMedia>

      <div className="flex min-w-0 flex-col px-4 md:px-0">
        <div className="mb-5 flex flex-col gap-1">
          <h3 className="font-serif text-2xl leading-tight">{look.name}</h3>
          <p className="text-sm text-muted-foreground">{look.note}</p>
        </div>

        <ol className="flex flex-col" aria-label={`Pieces in ${look.name}`}>
          {look.pieces.map((piece, index) => (
            <PieceRow
              key={piece.product.id}
              piece={piece}
              number={index + 1}
              state={state[piece.product.id] ?? { included: false, size: "" }}
              invalid={invalid.includes(piece.product.id)}
              idPrefix={pieceId(index)}
              onToggle={(value) => {
                onChange(piece.product.id, { included: value })
                if (!value) {
                  setInvalid((current) =>
                    current.filter((id) => id !== piece.product.id)
                  )
                }
              }}
              onSize={(size) => {
                onChange(piece.product.id, { size, included: true })
                setInvalid((current) =>
                  current.filter((id) => id !== piece.product.id)
                )
              }}
            />
          ))}
        </ol>

        {/*
         * On a phone the total and the button stay under the thumb while the
         * pieces scroll; on wider screens they simply follow the list.
         */}
        <div
          data-slot="shop-the-look-total"
          className="sticky bottom-0 -mx-4 mt-4 flex flex-col gap-2 border-t bg-background px-4 pt-4 pb-4 md:static md:mx-0 md:px-0 md:pb-0"
        >
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">
              Look total ·{" "}
              <span className="tabular-nums">
                {included.length} of {look.pieces.length} pieces
              </span>
            </span>
            <span className="text-base font-medium">
              <RollingTotal amount={total} />
            </span>
          </div>
          <button
            type="button"
            data-slot="shop-the-look-add"
            aria-disabled={nothing || undefined}
            onClick={addLook}
            className={cn(
              "inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 outline-none hover:bg-primary/90",
              "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              "aria-disabled:cursor-not-allowed aria-disabled:bg-muted aria-disabled:text-muted-foreground"
            )}
          >
            {added ? (
              <CheckIcon aria-hidden className="size-4" />
            ) : (
              <ShoppingBagIcon aria-hidden className="size-4" />
            )}
            {nothing
              ? "Select at least one piece"
              : added
                ? "Added to bag"
                : `Add the look to bag · ${formatMoney(total)}`}
          </button>
          <p
            role="status"
            className={cn(
              // Empty, it takes no room in the phone's sticky bar (and stays
              // in the page, so it is still announced); wider screens
              // reserve two lines so nothing below moves.
              "text-xs leading-4 md:min-h-8",
              invalid.length > 0 ? "text-destructive" : "text-muted-foreground"
            )}
          >
            {message}
          </p>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* The section                                                                */
/* -------------------------------------------------------------------------- */

function OutfitBuilder({
  bagCount,
  onAddLook,
}: {
  bagCount: number
  onAddLook: (lines: { product: Product; size: string }[]) => void
}) {
  const headingId = React.useId()
  const [lookId, setLookId] = React.useState(looks[0]!.id)
  // Every look keeps its own choices, so switching looks never loses sizes.
  const [choices, setChoices] = React.useState<Record<string, LookState>>(() =>
    Object.fromEntries(looks.map((look) => [look.id, initialLookState(look)]))
  )

  const update =
    (look: Look) => (productId: string, next: Partial<PieceState>) =>
      setChoices((current) => {
        const lookState = current[look.id] ?? initialLookState(look)
        const piece = lookState[productId] ?? { included: false, size: "" }
        return {
          ...current,
          [look.id]: { ...lookState, [productId]: { ...piece, ...next } },
        }
      })

  return (
    <section
      data-slot="shop-the-look"
      aria-labelledby={headingId}
      className="mx-auto max-w-6xl pt-6 md:px-8 md:pt-6 md:pb-8"
    >
      <Tabs
        value={lookId}
        onValueChange={(value) => setLookId(String(value))}
        className="gap-5 md:gap-6"
      >
        <div className="flex flex-col gap-4 px-4 md:px-0 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Complete the look
            </p>
            <h2
              id={headingId}
              className="font-serif text-3xl leading-tight md:text-4xl"
            >
              Wear it as shown
            </h2>
            <PreviewHint className="mx-0 mt-1 text-left md:w-fit">
              Untick a piece or pick its size and the total follows. Each look
              remembers its choices.
            </PreviewHint>
          </div>
          <TabsList
            variant="line"
            aria-label="Looks"
            className="w-full gap-0 overflow-x-auto border-b-0 lg:w-fit"
          >
            {looks.map((look) => (
              <TabsTrigger
                key={look.id}
                value={look.id}
                className="h-auto flex-1 flex-col gap-1.5 px-2 pt-1 pb-2.5 text-xs lg:flex-none lg:px-3"
              >
                <span className="aspect-4/5 w-11 overflow-hidden rounded-sm bg-muted">
                  <StoreImage
                    image={look.image}
                    ratio={4 / 5}
                    sizes="44px"
                    maxWidth={320}
                    alt=""
                  />
                </span>
                {look.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {looks.map((look) => (
          <TabsContent
            key={look.id}
            value={look.id}
            className="rounded-none text-base focus-visible:ring-offset-4"
          >
            <LookPanel
              look={look}
              state={choices[look.id] ?? initialLookState(look)}
              onChange={update(look)}
              bagCount={bagCount}
              onAddLook={onAddLook}
            />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}

export default function Preview() {
  const cart = useDemoCart()

  return (
    <div className="min-h-svh bg-background pb-10">
      <StoreBar
        store={store}
        links={["New in", "Outerwear", "Knitwear", "Footwear", "Bags"]}
        count={cart.count}
      />
      <OutfitBuilder
        bagCount={cart.count}
        onAddLook={(lines) => {
          for (const line of lines) {
            const option = sizeOption(line.product)
            cart.add(line.product, 1, {
              ...defaultOptions(line.product),
              ...(option && line.size ? { [option.name]: line.size } : {}),
            })
          }
        }}
      />
    </div>
  )
}
