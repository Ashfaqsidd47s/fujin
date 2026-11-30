"use client"

import * as React from "react"
import { ArrowRightIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import {
  CopyCode,
  PreviewControl,
  previewButtonClassName,
  StorePage,
  stayOnPage,
} from "./shared"

const store = stores.beauty
const faceOil = store.products.find(
  (product) => product.handle === "golden-hour-face-oil"
)!
const heroImage = store.heroes[2] ?? store.heroes[0]!
const products = store.products.slice(0, 4)

const SAMPLE_CODE = "GOLDENHOUR"
const SCROLL_DEPTH = 0.4

/** How far down the page the shopper has scrolled, from 0 to 1. */
function scrollDepth() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight
  return scrollable <= 0 ? 1 : window.scrollY / scrollable
}

function CornerCard({ onClose }: { onClose: () => void }) {
  const reducedMotion = useReducedMotion()

  // Not modal, so Escape is heard from anywhere on the page while the card
  // is up: the shopper should not have to find the card to dismiss it.
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) onClose()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [onClose])

  const image = faceOil.images[0]

  return (
    <motion.section
      data-slot="promo-corner-card"
      aria-labelledby="corner-card-title"
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: duration.slow, ease: ease.out },
      }}
      exit={
        reducedMotion
          ? { opacity: 0, transition: { duration: duration.fast } }
          : {
              opacity: 0,
              y: 16,
              transition: { duration: duration.base, ease: ease.in },
            }
      }
      className="fixed inset-x-3 bottom-3 z-40 rounded-xl border bg-background p-4 shadow-lg sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[23rem]"
    >
      <div className="flex gap-4 pr-8">
        {image ? (
          <div className="w-20 shrink-0 overflow-hidden rounded-md sm:w-24">
            <StoreImage image={image} ratio={4 / 5} sizes="96px" alt="" />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
            With your first order
          </p>
          <h2
            id="corner-card-title"
            className="font-serif text-xl leading-snug text-balance"
          >
            A Golden Hour sample, on us
          </h2>
          <p className="text-sm leading-snug text-pretty text-muted-foreground">
            Add the code at checkout on any order over $40 and a 5 ml bottle of
            the face oil goes in the box.
          </p>
        </div>
      </div>

      <CopyCode code={SAMPLE_CODE} className="mt-4" />

      <a
        href="#"
        onClick={stayOnPage}
        className="mt-3 inline-flex min-h-6 items-center gap-1.5 rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
      >
        Shop face oils
        <ArrowRightIcon aria-hidden className="size-4" />
      </a>

      <button
        type="button"
        aria-label="Close offer"
        className="absolute top-2 right-2 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onClose}
      >
        <XIcon aria-hidden className="size-4" />
      </button>
    </motion.section>
  )
}

export default function Preview() {
  const [open, setOpen] = React.useState(false)
  const [armed, setArmed] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")
  const showButtonRef = React.useRef<HTMLButtonElement>(null)

  // The real trigger, armed on request: once the shopper has scrolled 40%
  // of the page the card slides in. It fires once, like a store's would.
  React.useEffect(() => {
    if (!armed) return
    const onScroll = () => {
      if (scrollDepth() < SCROLL_DEPTH) return
      setArmed(false)
      setOpen(true)
      // Focus stays where the shopper is; the card is announced instead.
      setAnnouncement(
        "Offer: a free Golden Hour Face Oil sample with your first order. It is in the bottom corner of the page."
      )
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [armed])

  const close = React.useCallback(() => {
    setOpen(false)
    setAnnouncement("")
    // Closing from inside the card would leave focus on nothing, so hand it
    // to the control that opened it.
    if (document.activeElement?.closest('[data-slot="promo-corner-card"]')) {
      showButtonRef.current?.focus()
    }
  }, [])

  return (
    <StorePage
      store={store}
      links={["Face", "Body", "Bath & Hand", "Gift sets", "Rituals"]}
      hero={{
        image: heroImage,
        eyebrow: "New: Golden Hour Face Oil",
        title: "Skin care for the slow hours",
        text: "Squalane, sea buckthorn and rosehip in amber glass. Blended in small batches and sent out the week they are made.",
      }}
      products={products}
      control={
        <PreviewControl note="In a store this card slides in after 40% scroll on a product page, once every 14 days. It never covers the page.">
          <button
            ref={showButtonRef}
            type="button"
            className={previewButtonClassName}
            onClick={() => {
              setArmed(false)
              setOpen(true)
            }}
          >
            Show the card
          </button>
          <button
            type="button"
            aria-pressed={armed}
            className={cn(
              previewButtonClassName,
              armed && "border-solid bg-accent"
            )}
            onClick={() => {
              setOpen(false)
              setArmed((current) => !current)
            }}
          >
            {armed
              ? "Armed: scroll down the page"
              : "Arm the 40% scroll trigger"}
          </button>
        </PreviewControl>
      }
    >
      <AnimatePresence>
        {open ? <CornerCard key="card" onClose={close} /> : null}
      </AnimatePresence>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </StorePage>
  )
}
