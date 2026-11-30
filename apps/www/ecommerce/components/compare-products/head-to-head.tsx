"use client"

import * as React from "react"
import { ArrowLeftRightIcon, CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Product } from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Button } from "@/registry/fujin/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/fujin/ui/select"

import {
  AddToBagButton,
  ProductHeading,
  SpecCell,
  stayOnPage,
  StoreBar,
  useCompareBag,
} from "./parts"
import { audioProducts, audioSpecs } from "./specs"

const items = audioProducts.map((product) => ({
  value: product.id,
  label: product.title,
}))

function productById(id: string) {
  return audioProducts.find((product) => product.id === id) ?? audioProducts[0]!
}

type Side = "left" | "right"

function ProductPicker({
  side,
  product,
  other,
  onChange,
}: {
  side: Side
  product: Product
  other: Product
  onChange: (product: Product) => void
}) {
  return (
    <Select
      items={items}
      value={product.id}
      onValueChange={(value) => {
        if (typeof value === "string") onChange(productById(value))
      }}
    >
      <SelectTrigger
        aria-label={side === "left" ? "First product" : "Second product"}
        className="h-10 w-full min-w-0 bg-background"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {audioProducts.map((item) => (
          <SelectItem
            key={item.id}
            value={item.id}
            // The product already on the other side cannot be picked twice.
            disabled={item.id === other.id}
            className="min-h-9"
          >
            {item.title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function HeadToHead() {
  const bag = useCompareBag()
  const [left, setLeft] = React.useState(audioProducts[0]!)
  const [right, setRight] = React.useState(audioProducts[1]!)
  const [message, setMessage] = React.useState("")

  const sameCount = audioSpecs.filter(
    (row) => (row.values[left.id] ?? null) === (row.values[right.id] ?? null)
  ).length

  const change = (side: Side, product: Product) => {
    if (side === "left") setLeft(product)
    else setRight(product)
    const [a, b] = side === "left" ? [product, right] : [left, product]
    setMessage(`Comparing ${a.title} with ${b.title}.`)
  }

  const swap = () => {
    setLeft(right)
    setRight(left)
    setMessage(`Swapped. ${right.title} is now first.`)
  }

  const onAdd = (product: Product) => {
    bag.addToBag(product)
    setMessage(`${product.title} added to your bag.`)
  }

  const sides: [Side, Product, Product][] = [
    ["left", left, right],
    ["right", right, left],
  ]

  return (
    <div className="min-h-svh bg-background">
      <StoreBar bagCount={bag.count} />
      <main className="mx-auto max-w-4xl px-4 pt-6 pb-16 md:px-8 md:pt-8">
        <p className="text-xs text-muted-foreground">
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Audio
          </a>
          <span aria-hidden className="px-1.5">
            /
          </span>
          Head to head
        </p>
        <section data-slot="compare-products" aria-labelledby="h2h-title">
          <h1
            id="h2h-title"
            className="mt-2 font-serif text-3xl text-balance md:text-4xl"
          >
            Head to head
          </h1>
          <p className="mt-2 max-w-xl text-sm text-pretty text-muted-foreground">
            Pick any two and read them line by line. Where they match, we say so
            once.
          </p>
          <PreviewHint className="mx-0 mt-4 text-left">
            Change either product from its menu, or swap the two sides.
          </PreviewHint>

          <div className="relative mt-8 grid grid-cols-2 gap-x-4 md:gap-x-12">
            {sides.map(([side, product, other]) => (
              <div
                key={side}
                data-slot="compare-products-side"
                className="flex min-w-0 flex-col gap-4"
              >
                <ProductPicker
                  side={side}
                  product={product}
                  other={other}
                  onChange={(next) => change(side, next)}
                />
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.div
                    key={product.id}
                    // The same product keeps one identity across sides, so a
                    // swap glides each one to its new column.
                    layoutId={`h2h-${product.id}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: { duration: duration.base, ease: ease.out },
                    }}
                    exit={{
                      opacity: 0,
                      transition: { duration: duration.fast, ease: ease.in },
                    }}
                    transition={{ layout: spring.soft }}
                  >
                    <ProductHeading
                      wide
                      product={product}
                      action={
                        <AddToBagButton
                          product={product}
                          onAdd={onAdd}
                          className="mt-1 w-full"
                        />
                      }
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            ))}
            <div className="pointer-events-none absolute top-0 left-1/2 flex h-10 -translate-x-1/2 items-center">
              <Button
                variant="outline"
                size="icon"
                aria-label="Swap sides"
                onClick={swap}
                className="pointer-events-auto hidden size-9 rounded-full bg-background md:inline-flex"
              >
                <ArrowLeftRightIcon aria-hidden />
              </Button>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={swap}
            className="mt-5 h-10 w-full md:hidden"
          >
            <ArrowLeftRightIcon aria-hidden />
            Swap sides
          </Button>

          <p className="mt-10 border-b pb-3 text-sm text-muted-foreground">
            {audioSpecs.length - sameCount} differences, {sameCount} in common
          </p>

          <dl data-slot="compare-products-rows">
            {audioSpecs.map((row) => {
              const a = row.values[left.id] ?? null
              const b = row.values[right.id] ?? null
              const same = a === b
              return (
                <div
                  key={row.id}
                  className="grid grid-cols-2 gap-x-4 border-b py-3.5 md:gap-x-12"
                >
                  <dt className="col-span-2 mb-1.5 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {row.label}
                  </dt>
                  {same ? (
                    <dd className="col-span-2 flex items-center justify-center gap-1.5 text-center text-sm">
                      <SpecCell value={a} />
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <CheckIcon aria-hidden className="size-3.5" />
                        both
                      </span>
                    </dd>
                  ) : (
                    [
                      { product: left, value: a },
                      { product: right, value: b },
                    ].map(({ product, value }) => (
                      <dd
                        key={product.id}
                        className="min-w-0 text-sm text-pretty"
                      >
                        <span className="sr-only">{product.title}: </span>
                        <AnimatePresence initial={false} mode="popLayout">
                          <motion.span
                            key={product.id}
                            layoutId={`h2h-${row.id}-${product.id}`}
                            initial={{ opacity: 0 }}
                            animate={{
                              opacity: 1,
                              transition: {
                                duration: duration.base,
                                ease: ease.out,
                              },
                            }}
                            exit={{
                              opacity: 0,
                              transition: {
                                duration: duration.fast,
                                ease: ease.in,
                              },
                            }}
                            transition={{ layout: spring.soft }}
                            className="block"
                          >
                            <SpecCell value={value} />
                          </motion.span>
                        </AnimatePresence>
                      </dd>
                    ))
                  )}
                </div>
              )
            })}
          </dl>
        </section>
      </main>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  )
}

export default function Preview() {
  return <HeadToHead />
}
