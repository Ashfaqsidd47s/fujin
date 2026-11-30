"use client"

import type * as React from "react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/fujin/ui/accordion"

import { Eyebrow, findProduct, PageHeader } from "./shared"

const store = stores.home
const product = findProduct(store, "arlo-boucle-lounge-chair")

type Row = {
  id: string
  title: string
  /** One line in the closed row, so shoppers can scan without opening. */
  summary?: string
  content: React.ReactNode
}

const dimensions = [
  ["Width", "72 cm"],
  ["Depth", "78 cm"],
  ["Height", "86 cm"],
  ["Seat height", "44 cm"],
  ["Seat depth", "52 cm"],
  ["Weight", "19 kg"],
] as const

function rowsFor(item: Product): Row[] {
  return [
    {
      id: "description",
      title: "Description",
      content: (
        <>
          <p>{item.description}</p>
          <p className="mt-3">
            Made to order in our workshop in Leicestershire. Each chair is
            upholstered by one person from frame to final button.
          </p>
        </>
      ),
    },
    {
      id: "dimensions",
      title: "Dimensions",
      summary: "W 72 × D 78 × H 86 cm",
      content: (
        <>
          <dl className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
            {dimensions.map(([label, value]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-3 border-b border-dashed py-2"
              >
                <dt>{label}</dt>
                <dd className="text-foreground tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3">
            Arrives fully assembled. It needs a doorway at least 74 cm wide.
          </p>
        </>
      ),
    },
    {
      id: "materials",
      title: "Materials and care",
      summary: "Wool-blend bouclé, beech frame, solid oak legs",
      content: (
        <>
          <ul className="flex list-disc flex-col gap-1 pl-4">
            {item.features.slice(1, 4).map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
            <li>FSC-certified beech frame, glued and dowelled</li>
          </ul>
          <p className="mt-3">
            Vacuum weekly on a low setting with a soft brush. Blot spills at
            once with a dry cloth; do not rub. The covers are not removable.
          </p>
        </>
      ),
    },
    {
      id: "delivery",
      title: "Delivery and returns",
      summary: "Free two-person delivery in 3 to 4 weeks",
      content: (
        <>
          <p>
            Two people bring it to the room you choose, unwrap it and take the
            packaging away. We call two days ahead to agree a two-hour slot.
          </p>
          <p className="mt-3">
            Changed your mind? Return it within 30 days and we collect it free
            of charge.
          </p>
        </>
      ),
    },
  ]
}

/*
 * Several rows can be open at once. In a single-open accordion, opening a
 * row collapses the one above it, and the row the shopper just pressed jumps
 * up the page away from their pointer.
 */
function ProductDetailsAccordion({ product }: { product: Product }) {
  const rows = rowsFor(product)

  return (
    <Accordion multiple defaultValue={["description"]} className="border-t">
      {rows.map((row) => (
        <AccordionItem key={row.id} value={row.id}>
          <AccordionTrigger className="py-4 text-[15px] hover:no-underline [&:hover_[data-slot=product-details-title]]:underline">
            <span className="flex min-w-0 flex-col gap-1">
              <span
                data-slot="product-details-title"
                className="underline-offset-4"
              >
                {row.title}
              </span>
              {row.summary ? (
                <span
                  data-slot="product-details-summary"
                  className="text-sm font-normal text-muted-foreground"
                >
                  {row.summary}
                </span>
              ) : null}
            </span>
          </AccordionTrigger>
          <AccordionContent className="pb-5 leading-relaxed text-muted-foreground">
            {row.content}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

export default function Preview() {
  const image = product.images[0]

  return (
    <>
      <PageHeader
        storeName={store.name}
        links={["Living", "Dining", "Bedroom", "Lighting", "Journal"]}
      />
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 md:grid-cols-[1.1fr_1fr] md:gap-12 md:px-8 md:py-10">
        {image ? (
          <div className="aspect-[4/3] overflow-hidden rounded-lg md:sticky md:top-6 md:aspect-[4/5] md:self-start">
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="(min-width: 1152px) 560px, (min-width: 768px) 52vw, 100vw"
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
          <section data-slot="product-details" aria-label="Product details">
            <ProductDetailsAccordion product={product} />
          </section>
        </div>
      </div>
    </>
  )
}
