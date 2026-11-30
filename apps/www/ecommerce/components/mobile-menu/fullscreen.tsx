"use client"

import * as React from "react"
import { ArrowRightIcon, XIcon } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import {
  MenuButton,
  preventNavigation,
  StoreHeader,
  StorePage,
} from "./storefront"

const store = stores.beauty

function productById(id: string): Product {
  const found = store.products.find((item) => item.id === id)
  if (!found) throw new Error(`No product "${id}" in ${store.name}`)
  return found
}

const featured = productById("beauty-evening-ritual-set")
const secondaryLinks = ["Journal", "Stockists", "Account"]

/*
 * The overlay itself only fades: it is the whole screen, so sliding it would
 * move everything at once. The movement is saved for the links, which rise
 * 24px in a 50ms stagger. Five links finish by 450ms; the image block starts
 * with the last link, so the whole entrance is over in under half a second.
 */
const overlayMotion =
  "transition-opacity duration-250 ease-out-quint data-[ending-style]:translate-y-0 data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[ending-style]:ease-in-quart data-[starting-style]:translate-y-0 data-[starting-style]:opacity-0"

function FullscreenMenu() {
  const reducedMotion = useReducedMotion()
  const collections = store.collections
  const imageDelay = stagger * (collections.length - 1)

  // Reduced motion: everything is simply there when the overlay fades in.
  const rise = (index: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: duration.base,
            ease: ease.out,
            delay: stagger * index,
          },
        }

  return (
    <Sheet>
      <StorePage
        store={store}
        header={
          <StoreHeader
            store={store}
            menu={<SheetTrigger render={<MenuButton />} />}
          />
        }
        hint="Open the menu: the links arrive in a short stagger, and the close button sits exactly where the menu button was."
      />

      <SheetContent
        data-slot="mobile-menu"
        side="top"
        showCloseButton={false}
        className={cn(
          overlayMotion,
          "inset-0 h-dvh max-h-none gap-0 border-0 shadow-none"
        )}
      >
        {/* Same grid as the store header, so nothing jumps between them. */}
        <div
          data-slot="mobile-menu-header"
          className="mx-auto grid h-14 w-full max-w-6xl shrink-0 grid-cols-[1fr_auto_1fr] items-center px-4 md:h-16 md:px-8"
        >
          <div>
            <SheetClose
              aria-label="Close menu"
              className="-ml-2.5 inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              <XIcon aria-hidden className="size-5.5" />
            </SheetClose>
          </div>
          <span aria-hidden className="font-serif text-xl md:text-2xl">
            {store.name}
          </span>
        </div>
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">
          Shop {store.name} by collection.
        </SheetDescription>

        <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-8 overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:gap-16 md:px-8 md:pt-12">
          <nav aria-label="Main" className="flex flex-col gap-6 md:gap-10">
            {/* Hovering one link quietens the others, on fine pointers only. */}
            <ul className="group/links flex flex-col gap-1">
              {collections.map((collection, index) => (
                <motion.li key={collection.handle} {...rise(index)}>
                  <a
                    href="#"
                    onClick={preventNavigation}
                    className="inline-flex items-start gap-2 rounded-sm py-1 font-serif text-[2.25rem] leading-[1.1] tracking-tight transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-6xl pointer-fine:group-hover/links:text-muted-foreground pointer-fine:hover:text-foreground!"
                  >
                    {collection.title}
                    <sup className="mt-2 font-sans text-xs font-normal tracking-normal text-muted-foreground tabular-nums md:mt-3 md:text-sm">
                      <span className="sr-only">, </span>
                      {collection.count}
                      <span className="sr-only">
                        {collection.count === 1 ? " product" : " products"}
                      </span>
                    </sup>
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.ul
              {...rise(collections.length - 1)}
              className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground"
            >
              {secondaryLinks.map((label) => (
                <li key={label}>
                  <a
                    href="#"
                    onClick={preventNavigation}
                    className="inline-flex min-h-11 items-center rounded-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </motion.ul>
          </nav>

          <motion.a
            href="#"
            onClick={preventNavigation}
            {...(reducedMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 24 },
                  animate: { opacity: 1, y: 0 },
                  transition: {
                    duration: duration.base,
                    ease: ease.out,
                    delay: imageDelay,
                  },
                })}
            data-slot="mobile-menu-feature"
            className="group mt-auto flex flex-col gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background md:mt-0"
          >
            <span className="block aspect-video overflow-hidden rounded-lg bg-muted md:aspect-4/5">
              {featured.images[0] ? (
                <StoreImage
                  image={featured.images[0]}
                  ratio={16 / 9}
                  sizes="100vw"
                  maxWidth={1080}
                  className="md:hidden"
                  alt=""
                />
              ) : null}
              {featured.images[0] ? (
                <StoreImage
                  image={featured.images[0]}
                  ratio={4 / 5}
                  sizes="416px"
                  maxWidth={1080}
                  className="hidden md:block"
                  alt=""
                />
              ) : null}
            </span>
            <span className="flex items-end justify-between gap-4">
              <span className="flex flex-col gap-0.5">
                <span className="text-xs tracking-widest text-muted-foreground uppercase">
                  Limited · for the season
                </span>
                <span className="font-serif text-xl">{featured.title}</span>
                <span className="text-sm text-muted-foreground">
                  {featured.blurb}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2 text-sm">
                <Price price={featured.price} />
                <ArrowRightIcon
                  aria-hidden
                  className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </span>
            </span>
          </motion.a>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default function Preview() {
  return <FullscreenMenu />
}
