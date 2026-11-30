"use client"

import * as React from "react"
import { CheckIcon, PlusIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { AddButton } from "./add-button"
import { findProduct, itemCount, sumPrices } from "./bundle-math"
import { OptionRadios } from "./option-radios"
import { ShopHeader } from "./shop-header"
import { useAddStatus } from "./use-add-status"

const store = stores.home
const chair = findProduct(store.products, "arlo-boucle-lounge-chair")
const look = [
  findProduct(store.products, "merino-throw"),
  findProduct(store.products, "column-table-lamp"),
  findProduct(store.products, "turned-oak-planter"),
  findProduct(store.products, "paper-clay-vessels"),
]

/*
 * One tap adds a piece with its first available option, and the same
 * button, now showing a tick, takes it out again. aria-pressed tells a
 * screen reader which pieces are in the bag; the tick tells everyone else.
 */
function LookCard({
  product,
  added,
  onToggle,
}: {
  product: Product
  added: boolean
  onToggle: () => void
}) {
  const image = product.images[0]
  const variant = Object.values(defaultOptions(product)).join(", ")

  return (
    <li
      data-slot="fbt-look-card"
      data-added={added || undefined}
      className="flex w-40 shrink-0 snap-start flex-col gap-2 md:w-auto md:flex-row md:items-center md:gap-3"
    >
      <div className="relative overflow-hidden rounded-md bg-muted md:w-16 md:shrink-0">
        {image ? (
          <StoreImage
            image={image}
            ratio={1}
            sizes="(min-width: 768px) 64px, 160px"
            maxWidth={400}
            alt=""
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5 text-sm">
          <p className="leading-snug md:truncate">{product.title}</p>
          <p className="truncate text-xs text-muted-foreground">{variant}</p>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="text-sm"
          />
        </div>
        <button
          type="button"
          data-slot="fbt-look-toggle"
          aria-pressed={added}
          aria-label={`${product.title}, ${variant}, in bag`}
          onClick={onToggle}
          className={cn(
            "relative flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            added
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input bg-background hover:border-foreground"
          )}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={added ? "added" : "add"}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={spring.snappy}
              className="flex"
            >
              {added ? (
                <CheckIcon aria-hidden className="size-4" />
              ) : (
                <PlusIcon aria-hidden className="size-4" />
              )}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </li>
  )
}

function CompleteTheLook({
  addedIds,
  onToggle,
}: {
  addedIds: string[]
  onToggle: (product: Product) => void
}) {
  const added = look.filter((item) => addedIds.includes(item.id))
  const headingId = React.useId()

  return (
    <section
      data-slot="frequently-bought-together"
      aria-labelledby={headingId}
      className="flex min-w-0 flex-col gap-3"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={headingId} className="text-sm font-medium">
          Complete the look
        </h2>
        <p className="text-xs text-muted-foreground">Tap + to add</p>
      </div>
      <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-col md:overflow-visible md:px-0">
        {look.map((product) => (
          <LookCard
            key={product.id}
            product={product}
            added={addedIds.includes(product.id)}
            onToggle={() => onToggle(product)}
          />
        ))}
      </ul>
      <p
        data-slot="fbt-look-total"
        className="grid min-h-5 border-t pt-3 text-xs text-muted-foreground tabular-nums"
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={added.length}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              transition: { duration: duration.fast, ease: ease.in },
            }}
            transition={{ duration: duration.fast, ease: ease.out }}
            className="col-start-1 row-start-1"
          >
            {added.length === 0
              ? "Nothing from the look in your bag yet."
              : `${itemCount(added.length)} from the look in your bag: ${formatMoney(sumPrices(added))}`}
          </motion.span>
        </AnimatePresence>
      </p>
    </section>
  )
}

function ChairBuyBox({ onAdd }: { onAdd: (fabric: string) => void }) {
  const [options, setOptions] = React.useState(() => defaultOptions(chair))
  const { status, run } = useAddStatus()
  const fabric = chair.options[0]

  return (
    <div data-slot="buy-box" className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
          {chair.type}
        </p>
        <h1 className="font-serif text-2xl leading-tight md:text-3xl">
          {chair.title}
        </h1>
        <Rating value={chair.rating.average} count={chair.rating.count} />
      </div>
      <Price price={chair.price} className="text-xl" />
      <p className="text-sm text-pretty text-muted-foreground">{chair.blurb}</p>
      {fabric ? (
        <OptionRadios
          name="fbt-chair-fabric"
          option={fabric}
          value={options[fabric.name] ?? ""}
          onValueChange={(value) =>
            setOptions((current) => ({ ...current, [fabric.name]: value }))
          }
        />
      ) : null}
      <AddButton
        status={status}
        className="w-full"
        label={`Add to bag · ${formatMoney(chair.price)}`}
        onClick={() => {
          const chosen = options[fabric?.name ?? ""] ?? ""
          run(() => onAdd(chosen))
        }}
      />
      <p className="-mt-2 text-xs text-muted-foreground">
        Made to order. Delivered to your room in 3 to 4 weeks.
      </p>
    </div>
  )
}

export default function Preview() {
  const [count, setCount] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")
  const [addedIds, setAddedIds] = React.useState<string[]>([])
  const image = chair.images[0]

  return (
    <>
      <ShopHeader
        storeName={store.name}
        links={["Seating", "Lighting", "Ceramics", "Textiles"]}
        count={count}
        announcement={announcement}
      />
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-8 md:px-8 md:py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)] lg:gap-10">
        <div className="overflow-hidden rounded-lg bg-muted md:row-span-2 lg:row-span-1 lg:self-start">
          {image ? (
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="(min-width: 1024px) 420px, (min-width: 768px) 45vw, 100vw"
              maxWidth={1200}
              priority
              className="max-md:aspect-[3/2]"
            />
          ) : null}
        </div>
        <ChairBuyBox
          onAdd={(fabric) => {
            const total = count + 1
            setCount(total)
            setAnnouncement(
              `Added ${chair.title}, ${fabric}, for ${formatMoney(chair.price)}. Your bag has ${itemCount(total)}.`
            )
          }}
        />
        <CompleteTheLook
          addedIds={addedIds}
          onToggle={(product) => {
            const adding = !addedIds.includes(product.id)
            const total = count + (adding ? 1 : -1)
            setAddedIds((current) =>
              adding
                ? [...current, product.id]
                : current.filter((id) => id !== product.id)
            )
            setCount(total)
            setAnnouncement(
              adding
                ? `Added ${product.title} for ${formatMoney(product.price)}. Your bag has ${itemCount(total)}.`
                : `Removed ${product.title}. Your bag has ${itemCount(total)}.`
            )
          }}
        />
      </div>
    </>
  )
}
