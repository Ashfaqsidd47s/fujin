"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

/*
 * Preview scaffolding shared by the variant-picker previews: the product
 * photo and the buy button around the picker, so every choice has somewhere
 * visible to land. The pickers themselves live in each variant's file.
 */

export function PickerLayout({
  media,
  children,
}: {
  media: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-6 md:grid-cols-2 md:items-start md:gap-12 md:px-8 md:py-10">
      <div className="md:sticky md:top-10">{media}</div>
      <div className="flex min-w-0 flex-col">{children}</div>
    </div>
  )
}

/** The product photo, crossfading whenever the shown image changes. */
export function PickerMedia({
  image,
  note,
  className,
}: {
  image: StoreImageData
  /** A small caption over the photo, e.g. "Shown in Pale yellow". */
  note?: string | null
  className?: string
}) {
  return (
    <div
      data-slot="variant-picker-media"
      className={cn(
        "relative aspect-[4/3] overflow-hidden rounded-lg bg-muted md:aspect-[4/5]",
        className
      )}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={image.src}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: duration.base, ease: ease.inOut }}
          className="absolute inset-0"
        >
          <StoreImage
            image={image}
            ratio={4 / 5}
            priority
            sizes="(min-width: 1024px) 460px, (min-width: 768px) 45vw, 100vw"
          />
        </motion.div>
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {note ? (
          <motion.p
            key={note}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.fast }}
            className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white"
          >
            {note}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

/** A value that fades over when it changes, without moving the layout. */
export function ChangingText({
  value,
  className,
}: {
  value: string
  className?: string
}) {
  return (
    <AnimatePresence initial={false} mode="wait">
      <motion.span
        key={value}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: duration.fast / 1.5, ease: ease.out }}
        className={className}
      >
        {value}
      </motion.span>
    </AnimatePresence>
  )
}

/*
 * The buy button. When the chosen combination is sold out it says so and is
 * disabled, so the shopper learns it before pressing, not after.
 */
export function AddToBagButton({
  label = "Add to bag",
  soldOut = false,
  summary,
  onAdd,
}: {
  label?: string
  soldOut?: boolean
  /** What was added, for the confirmation, e.g. "W1 Field Watch, Orange, 45 mm". */
  summary: string
  /** Return false to cancel (a form that failed validation). */
  onAdd?: () => boolean | void
}) {
  const [added, setAdded] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(null), 2400)
    return () => window.clearTimeout(timer)
  }, [added])

  return (
    <>
      <button
        type="button"
        data-slot="variant-picker-add"
        disabled={soldOut}
        className="relative inline-flex h-12 w-full cursor-pointer items-center justify-center overflow-hidden rounded-md bg-primary text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
        onClick={() => {
          if (onAdd?.() === false) return
          setAdded(summary)
        }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={soldOut ? "sold-out" : added ? "added" : "add"}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: duration.fast, ease: ease.out }}
            className="inline-flex items-center gap-2"
          >
            {soldOut ? (
              "Sold out"
            ) : added ? (
              <>
                <CheckIcon aria-hidden className="size-4" />
                Added to bag
              </>
            ) : (
              label
            )}
          </motion.span>
        </AnimatePresence>
      </button>
      <span role="status" className="sr-only">
        {added ? `Added to bag: ${added}` : null}
      </span>
    </>
  )
}
