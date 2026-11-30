"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowRightIcon, ChevronRightIcon } from "lucide-react"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/registry/fujin/ui/sheet"

import { Eyebrow, findProduct, PageHeader } from "./shared"
import { useMediaQuery } from "./use-media-query"

const store = stores.fashion
const product = findProduct(store, "hale-belted-wrap-coat")

const measurements = [
  { size: "XS", chest: 108, length: 118, sleeve: 60 },
  { size: "S", chest: 112, length: 119, sleeve: 61 },
  { size: "M", chest: 116, length: 120, sleeve: 62 },
  { size: "L", chest: 120, length: 121, sleeve: 63 },
  { size: "XL", chest: 124, length: 122, sleeve: 64 },
]

const fitStops = ["Close", "True to size", "Relaxed"] as const

function FitScale({ fit }: { fit: (typeof fitStops)[number] }) {
  const position = fitStops.indexOf(fit)
  return (
    <div
      role="img"
      aria-label={`Fit: ${fit.toLowerCase()}`}
      className="flex flex-col gap-2"
    >
      <div aria-hidden className="relative h-1 rounded-full bg-muted">
        <span
          className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground ring-4 ring-background"
          style={{ left: `${(position / (fitStops.length - 1)) * 100}%` }}
        />
      </div>
      <div
        aria-hidden
        className="flex justify-between text-xs text-muted-foreground"
      >
        {fitStops.map((stop) => (
          <span
            key={stop}
            className={stop === fit ? "font-medium text-foreground" : ""}
          >
            {stop}
          </span>
        ))}
      </div>
    </div>
  )
}

type Row = {
  id: string
  title: string
  summary: string
  content: React.ReactNode
}

const rows: Row[] = [
  {
    id: "size-and-fit",
    title: "Size and fit",
    summary: "Relaxed, with room for knitwear underneath",
    content: (
      <>
        <FitScale fit="Relaxed" />
        <p>
          Cut generously so it sits over a chunky knit. Take your usual size; if
          you are between sizes or prefer a closer line, take the smaller one.
        </p>
        <p>Ines is 175 cm (5′9″) and wears a size S.</p>
        <table className="w-full text-left text-sm tabular-nums">
          <caption className="mb-2 text-left text-xs text-muted-foreground">
            Garment measurements in centimetres, laid flat
          </caption>
          <thead>
            <tr className="border-b text-xs text-muted-foreground">
              <th scope="col" className="py-2 font-medium">
                Size
              </th>
              <th scope="col" className="py-2 font-medium">
                Chest
              </th>
              <th scope="col" className="py-2 font-medium">
                Length
              </th>
              <th scope="col" className="py-2 font-medium">
                Sleeve
              </th>
            </tr>
          </thead>
          <tbody>
            {measurements.map((row) => (
              <tr key={row.size} className="border-b last:border-b-0">
                <th scope="row" className="py-2 font-medium">
                  {row.size}
                </th>
                <td className="py-2">{row.chest}</td>
                <td className="py-2">{row.length}</td>
                <td className="py-2">{row.sleeve}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    ),
  },
  {
    id: "materials",
    title: "Materials and care",
    summary: "80% wool, 20% cashmere. Dry clean only.",
    content: (
      <>
        <p>
          A double-faced cloth of virgin wool and cashmere, woven in Biella and
          made up in Porto. Two layers are woven together, so the coat needs no
          lining and every edge can be finished by hand.
        </p>
        <dl className="flex flex-col">
          {[
            ["Outer", "80% virgin wool, 20% cashmere"],
            ["Weight", "620 g/m²"],
            ["Buttons", "Corozo nut"],
            ["Made in", "Portugal"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-4 border-b py-2.5"
            >
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-2">
          <h3 className="font-medium">Care</h3>
          <ul className="flex list-disc flex-col gap-1 pl-4 text-muted-foreground">
            <li>Dry clean only, no more than once a season.</li>
            <li>Brush down after wearing to lift dust from the nap.</li>
            <li>Rest it on a broad, shaped hanger between days.</li>
            <li>Steam out creases; do not press the face of the cloth.</li>
          </ul>
        </div>
      </>
    ),
  },
  {
    id: "shipping",
    title: "Shipping and returns",
    summary: "Free over $150. Returns within 30 days.",
    content: (
      <>
        <dl className="flex flex-col">
          {[
            ["Standard, 3 to 5 working days", "Free over $150, else $8"],
            ["Express, next working day", "$18"],
            ["International, 5 to 8 working days", "From $30"],
          ].map(([method, cost]) => (
            <div
              key={method}
              className="flex justify-between gap-4 border-b py-2.5"
            >
              <dt>{method}</dt>
              <dd className="text-right text-muted-foreground">{cost}</dd>
            </div>
          ))}
        </dl>
        <p className="text-muted-foreground">
          Express orders placed before 1 pm on a working day leave the same day.
          Every parcel is tracked and carbon-neutral.
        </p>
        <div className="flex flex-col gap-2">
          <h3 className="font-medium">Returns</h3>
          <p className="text-muted-foreground">
            Send back anything unworn, with its tags, within 30 days of
            delivery. Returns within the country are free: the prepaid label is
            in the box. Refunds reach your account within five working days of
            the parcel arriving with us.
          </p>
        </div>
      </>
    ),
  },
]

/*
 * One drawer serves every row. Previous and next buttons let a shopper read
 * through all three without closing and reopening, and the drawer always
 * hands focus back to the row it is showing when it closes.
 */
function ProductDetailsDrawerRows() {
  const desktop = useMediaQuery("(min-width: 768px)")
  const [open, setOpen] = React.useState(false)
  const [index, setIndex] = React.useState(0)
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const triggers = React.useRef<(HTMLButtonElement | null)[]>([])
  const title = React.useRef<HTMLHeadingElement>(null)
  const body = React.useRef<HTMLDivElement>(null)

  const row = rows[index] ?? rows[0]
  const previous = rows[(index - 1 + rows.length) % rows.length]
  const next = rows[(index + 1) % rows.length]

  const step = (delta: 1 | -1) => {
    setDirection(delta)
    setIndex((current) => (current + delta + rows.length) % rows.length)
    // After the new row renders: start it at the top and move focus to its
    // title, so a screen reader announces what the drawer now shows.
    requestAnimationFrame(() => {
      body.current?.scrollTo({ top: 0 })
      title.current?.focus()
    })
  }

  return (
    <>
      <ul data-slot="product-details" className="flex flex-col border-t">
        {rows.map((item, position) => (
          <li key={item.id} className="border-b">
            <button
              ref={(element) => {
                triggers.current[position] = element
              }}
              type="button"
              data-slot="product-details-row"
              aria-haspopup="dialog"
              className="group flex w-full cursor-pointer items-center gap-4 rounded-md py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => {
                setDirection(1)
                setIndex(position)
                setOpen(true)
              }}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-[15px] font-medium underline-offset-4 group-hover:underline">
                  {item.title}
                </span>
                <span className="text-sm text-muted-foreground">
                  {item.summary}
                </span>
              </span>
              <ChevronRightIcon
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </button>
          </li>
        ))}
      </ul>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          data-slot="product-details-drawer"
          side={desktop ? "right" : "bottom"}
          finalFocus={() => triggers.current[index] ?? true}
          className={
            desktop
              ? "w-full gap-0 overflow-hidden sm:max-w-md"
              : "max-h-[85dvh] gap-0 overflow-hidden rounded-t-2xl"
          }
        >
          <SheetHeader className="border-b px-6 pt-6 pb-4">
            <SheetDescription className="text-xs tracking-[0.14em] uppercase">
              {product.title}
            </SheetDescription>
            <SheetTitle
              ref={title}
              tabIndex={-1}
              className="w-fit rounded-sm font-serif text-2xl font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {row?.title}
            </SheetTitle>
          </SheetHeader>
          <div
            ref={body}
            data-slot="product-details-drawer-body"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5"
          >
            <motion.div
              key={row?.id}
              initial={{ opacity: 0, x: 12 * direction }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: duration.base, ease: ease.out }}
              className="flex flex-col gap-5 text-sm leading-relaxed"
            >
              {row?.content}
            </motion.div>
          </div>
          <nav
            aria-label="Other details"
            className="grid grid-cols-2 border-t text-sm"
          >
            <button
              type="button"
              className="flex min-h-16 cursor-pointer flex-col items-start justify-center gap-0.5 border-r px-6 py-3 text-left outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={() => step(-1)}
            >
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ArrowLeftIcon aria-hidden className="size-3.5" />
                Previous
              </span>
              <span className="font-medium">{previous?.title}</span>
            </button>
            <button
              type="button"
              className="flex min-h-16 cursor-pointer flex-col items-end justify-center gap-0.5 px-6 py-3 text-right outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={() => step(1)}
            >
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                Next
                <ArrowRightIcon aria-hidden className="size-3.5" />
              </span>
              <span className="font-medium">{next?.title}</span>
            </button>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  )
}

export default function Preview() {
  const image = product.images[0]

  return (
    <>
      <PageHeader
        storeName={store.name}
        links={["New in", "Outerwear", "Knitwear", "Shirts", "Journal"]}
      />
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 md:grid-cols-[1fr_1fr] md:gap-12 md:px-8 md:py-10">
        {image ? (
          <div className="aspect-[4/3] overflow-hidden rounded-lg md:sticky md:top-6 md:aspect-[4/5] md:self-start">
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="(min-width: 1152px) 540px, (min-width: 768px) 50vw, 100vw"
              className="object-[50%_25%]"
              priority
            />
          </div>
        ) : null}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Eyebrow>{product.type}</Eyebrow>
            <h1 className="font-serif text-3xl leading-tight md:text-4xl">
              {product.title}
            </h1>
            <Rating
              value={product.rating.average}
              count={product.rating.count}
            />
          </div>
          <Price price={product.price} className="text-xl" />
          <p className="leading-relaxed text-muted-foreground">
            {product.description}
          </p>
          <ProductDetailsDrawerRows />
        </div>
      </div>
    </>
  )
}
