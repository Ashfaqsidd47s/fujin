"use client"

import type * as React from "react"

import { stores } from "@/ecommerce/data"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/fujin/ui/tabs"

import { Eyebrow, findProduct, PageHeader } from "./shared"

const store = stores.beauty
const product = findProduct(store, "night-renewal-serum")

const benefits = [
  {
    title: "Smoother by morning",
    text: "Bakuchiol encourages overnight renewal the way retinol does, without the flaking or the sun sensitivity.",
  },
  {
    title: "A more even tone",
    text: "Niacinamide at 4% softens the look of marks and redness over four to six weeks of nightly use.",
  },
  {
    title: "Firmer-looking skin",
    text: "A copper peptide supports the skin's own collagen, so fine lines look softer and less set.",
  },
]

const steps = [
  "Cleanse, then pat your skin almost dry.",
  "Warm three or four drops between your fingertips and press them into your face and neck.",
  "Wait a minute, then follow with your night cream.",
]

const keyIngredients = [
  ["Bakuchiol, 1%", "From babchi seeds. Renews like retinol, gently."],
  ["Copper tripeptide-1", "Supports firmness and recovery."],
  ["Niacinamide, 4%", "Evens tone and strengthens the barrier."],
] as const

const tabs: { value: string; label: string; content: React.ReactNode }[] = [
  {
    value: "benefits",
    label: "Benefits",
    content: (
      <ul className="flex flex-col gap-4">
        {benefits.map((benefit) => (
          <li key={benefit.title} className="flex flex-col gap-1">
            <span className="font-medium text-foreground">{benefit.title}</span>
            <span>{benefit.text}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    value: "how-to-use",
    label: "How to use",
    content: (
      <>
        <ol className="flex flex-col gap-3">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span
                aria-hidden
                className="flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium text-foreground tabular-nums"
              >
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-5 border-t pt-4">
          Use it every evening from the first week. It sits happily alongside
          vitamin C in the morning; patch test first if your skin is reactive.
        </p>
      </>
    ),
  },
  {
    value: "ingredients",
    label: "Ingredients",
    content: (
      <>
        <dl className="flex flex-col">
          {keyIngredients.map(([name, role]) => (
            <div
              key={name}
              className="flex flex-col gap-0.5 border-b py-2.5 first:pt-0 sm:flex-row sm:gap-4"
            >
              <dt className="font-medium text-foreground sm:w-44 sm:shrink-0">
                {name}
              </dt>
              <dd>{role}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs leading-relaxed">
          Aqua, Glycerin, Niacinamide, Propanediol, Caprylic/Capric
          Triglyceride, Bakuchiol, Squalane, Copper Tripeptide-1, Sodium
          Hyaluronate, Tocopherol, Xanthan Gum, Sodium Citrate, Citric Acid,
          Phenoxyethanol, Ethylhexylglycerin.
        </p>
      </>
    ),
  },
  {
    value: "delivery",
    label: "Delivery",
    content: (
      <>
        <dl className="flex flex-col">
          {[
            ["Standard, 2 to 4 working days", "$5, free over $60"],
            ["Next working day, order by 2 pm", "$9"],
          ].map(([method, cost]) => (
            <div
              key={method}
              className="flex justify-between gap-4 border-b py-2.5 first:pt-0"
            >
              <dt>{method}</dt>
              <dd className="shrink-0 text-foreground tabular-nums">{cost}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4">
          Return anything unopened within 30 days. If an opened product
          disagrees with your skin, tell us within the same 30 days and we will
          refund it; there is no need to send it back.
        </p>
      </>
    ),
  },
]

/*
 * The panels share one grid cell, so the outgoing panel can fade out while
 * the incoming one fades in, instead of the area blinking empty. Base UI
 * keeps a closing panel mounted until its transition ends and marks it
 * inert, so only the new panel is ever reachable.
 */
function ProductDetailsTabs() {
  return (
    <Tabs defaultValue="benefits" className="gap-5">
      {/* The strip scrolls sideways on small screens rather than wrapping. */}
      <div className="-mx-4 [scrollbar-width:none] overflow-x-auto px-4 md:mx-0 md:px-0">
        <TabsList
          variant="line"
          indicator
          // Panels show instantly, so arrow keys select as they move.
          activateOnFocus
          aria-label="Product details"
          className="w-full min-w-max gap-6"
        >
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="h-11 px-0 text-[15px]"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <div className="grid min-h-64">
        {tabs.map((tab) => (
          <TabsContent
            key={tab.value}
            value={tab.value}
            className="ease-out-quint data-[ending-style]:ease-in-quart col-start-1 row-start-1 leading-relaxed text-muted-foreground transition-[opacity,translate] duration-250 focus-visible:ring-offset-4 focus-visible:ring-offset-background data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[starting-style]:opacity-0 data-[activation-direction=left]:data-[starting-style]:-translate-x-2 data-[activation-direction=right]:data-[starting-style]:translate-x-2 motion-reduce:transition-none motion-reduce:data-[starting-style]:translate-x-0 motion-reduce:data-[starting-style]:opacity-100"
          >
            {tab.content}
          </TabsContent>
        ))}
      </div>
    </Tabs>
  )
}

export default function Preview() {
  const image = product.images[0]

  return (
    <>
      <PageHeader
        storeName={store.name}
        links={["Face", "Body", "Bath & hand", "Home fragrance", "Rituals"]}
      />
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12 md:px-8 md:py-10">
        {image ? (
          <div className="aspect-[4/3] overflow-hidden rounded-lg md:sticky md:top-6 md:aspect-[4/5] md:self-start">
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="(min-width: 1152px) 480px, (min-width: 768px) 44vw, 100vw"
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
            <p className="text-muted-foreground">{product.blurb}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Price
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              showSaving
              className="text-xl"
            />
            <Rating
              value={product.rating.average}
              count={product.rating.count}
            />
          </div>
          <div data-slot="product-details">
            <ProductDetailsTabs />
          </div>
        </div>
      </div>
    </>
  )
}
