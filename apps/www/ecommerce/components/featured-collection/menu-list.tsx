"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { stagger } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Reveal } from "@/ecommerce/ui/reveal"
import { cn } from "@/lib/utils"

import {
  AddIcon,
  pickProducts,
  ShelfPage,
  useShelfCart,
  useTransientFlag,
} from "./shared"

const store = stores.food

const groups = [
  {
    title: "Coffee",
    note: "Roasted to order every Tuesday and Friday",
    products: pickProducts(store, [
      "food-huila-pink-bourbon",
      "food-hearth-espresso",
    ]),
  },
  {
    title: "Tea & matcha",
    note: "Whole leaf, packed in tins",
    products: pickProducts(store, [
      "food-uji-ceremonial-matcha",
      "food-smoked-juniper-black-tea",
    ]),
  },
  {
    title: "Pantry",
    note: "From small producers we visit",
    products: pickProducts(store, [
      "food-early-harvest-olive-oil",
      "food-raw-wildflower-honey",
      "food-buckwheat-granola",
      "food-dark-milk-bar",
    ]),
  },
]

/* Coffee and tea fill the left column; the pantry, the right. */
const columns = [groups.slice(0, 2), groups.slice(2)]

type AddHandler = (product: Product, options: Record<string, string>) => void

function MenuItem({ product, onAdd }: { product: Product; onAdd: AddHandler }) {
  const sizeOption = product.options.find((option) => option.name === "Size")
  const [size, setSize] = React.useState(
    () => defaultOptions(product).Size ?? ""
  )
  const [added, flashAdded] = useTransientFlag()
  const id = React.useId()
  const lowStock = product.inventory > 0 && product.inventory <= 10

  return (
    <article data-slot="menu-item" className="py-5">
      {/* Name ··· price, joined by a dotted leader like a printed menu. */}
      <div className="flex items-baseline gap-3">
        <h4 className="font-serif text-xl leading-tight md:text-2xl">
          {product.title}
        </h4>
        <span
          aria-hidden
          className="min-w-6 flex-1 -translate-y-1 border-b border-dotted border-foreground/30"
        />
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="shrink-0 justify-end text-base"
        />
      </div>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
        {product.blurb}
      </p>
      {lowStock ? (
        <p className="mt-1 text-xs font-medium">
          Only {product.inventory} left
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        {sizeOption ? (
          <fieldset className="flex flex-wrap gap-1.5">
            <legend className="sr-only">Size for {product.title}</legend>
            {sizeOption.values.map((value) => {
              const unavailable = value.available === false
              return (
                <label
                  key={value.label}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-xs transition-colors duration-150",
                    "hover:border-foreground/50 has-checked:border-foreground has-checked:bg-foreground has-checked:text-background",
                    "has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background",
                    "has-disabled:cursor-not-allowed has-disabled:text-muted-foreground has-disabled:line-through has-disabled:hover:border-border"
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-size`}
                    value={value.label}
                    checked={size === value.label}
                    disabled={unavailable}
                    onChange={() => setSize(value.label)}
                    className="sr-only"
                  />
                  {value.label}
                  {unavailable ? (
                    <span className="sr-only">, sold out</span>
                  ) : null}
                </label>
              )
            })}
          </fieldset>
        ) : (
          <span />
        )}
        <button
          type="button"
          data-slot="menu-item-add"
          data-added={added || undefined}
          // The visible word ("Add", "Added") leads the name, then what it adds.
          aria-label={`${added ? "Added" : "Add"} ${product.title}, ${size}`}
          onClick={() => {
            onAdd(product, { ...defaultOptions(product), Size: size })
            flashAdded()
          }}
          className={cn(
            "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors duration-150 outline-none",
            "hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "data-added:border-primary data-added:bg-primary data-added:text-primary-foreground"
          )}
        >
          <AddIcon added={added} />
          <span aria-hidden>{added ? "Added" : "Add"}</span>
        </button>
      </div>
    </article>
  )
}

function MenuListFeaturedCollection({ onAdd }: { onAdd: AddHandler }) {
  return (
    <section
      data-slot="featured-collection"
      aria-labelledby="featured-menu-title"
      className="mx-auto max-w-6xl px-4 pt-8 pb-12 md:px-8 md:pt-12 md:pb-16"
    >
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          This week
        </p>
        <h2
          id="featured-menu-title"
          className="mt-2 font-serif text-3xl tracking-tight md:text-5xl"
        >
          From the roastery and the pantry
        </h2>
      </div>

      <div className="mt-8 grid gap-x-16 gap-y-10 md:mt-12 lg:grid-cols-2">
        {columns.map((column, columnIndex) => (
          <div key={columnIndex} className="flex flex-col gap-10">
            {column.map((group) => (
              <div key={group.title} data-slot="menu-group">
                <div className="flex items-baseline justify-between gap-4 border-b border-foreground pb-2">
                  <h3 className="text-xs font-semibold tracking-[0.2em] uppercase">
                    {group.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">{group.note}</p>
                </div>
                <ul className="divide-y divide-dashed">
                  {group.products.map((product, index) => (
                    <li key={product.id}>
                      {/* Lines arrive one after another, like a menu being written up. */}
                      <Reveal delay={index * stagger} distance={8}>
                        <MenuItem product={product} onAdd={onAdd} />
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Preview() {
  const cart = useShelfCart()

  return (
    <ShelfPage
      store={store}
      bagCount={cart.count}
      announcement={cart.announcement}
      hint="Pick a size, then add: the bag count in the header updates."
    >
      <MenuListFeaturedCollection
        onAdd={(product, options) => cart.addToBag(product, options)}
      />
    </ShelfPage>
  )
}
