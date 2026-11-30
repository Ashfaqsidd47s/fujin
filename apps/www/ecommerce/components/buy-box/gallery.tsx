"use client"

import { AnimatePresence, motion } from "motion/react"

import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

type GalleryProps = {
  images: StoreImageData[]
  index: number
  onIndexChange: (index: number) => void
  /** Crop for the main image, as width / height. */
  ratio?: number
  /** Aspect classes for the frame, e.g. "aspect-square md:aspect-[4/5]". */
  frameClassName?: string
  sizes: string
  /** Thumbnails in a column on the left from `lg` up, instead of a row. */
  rail?: boolean
  className?: string
}

/*
 * Preview scaffolding: a plain main image with thumbnails, so the buy box
 * has a gallery to drive. Picking a swatch or a thumbnail crossfades the
 * main image (250ms); the frame never changes size.
 */
export function Gallery({
  images,
  index,
  onIndexChange,
  ratio = 4 / 5,
  frameClassName = "aspect-[4/5]",
  sizes,
  rail = false,
  className,
}: GalleryProps) {
  const current = images[index] ?? images[0]

  return (
    <div
      data-slot="gallery"
      className={cn(
        "flex flex-col gap-3",
        rail && "lg:flex-row-reverse lg:items-start",
        className
      )}
    >
      <div
        className={cn(
          "relative min-w-0 flex-1 overflow-hidden rounded-lg bg-muted",
          frameClassName
        )}
      >
        <AnimatePresence initial={false}>
          {current ? (
            <motion.div
              key={current.src}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: duration.base, ease: ease.inOut }}
              className="absolute inset-0"
            >
              <StoreImage
                image={current}
                ratio={ratio}
                sizes={sizes}
                priority={index === 0}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
      {images.length > 1 ? (
        <div className={cn("flex gap-2", rail && "lg:flex-col")}>
          {images.map((image, position) => (
            <button
              key={image.src}
              type="button"
              aria-label={`Show image ${position + 1} of ${images.length}`}
              aria-pressed={position === index}
              className={cn(
                "w-14 cursor-pointer overflow-hidden rounded-md ring-offset-2 ring-offset-background transition-shadow outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-16",
                position === index
                  ? "ring-2 ring-foreground"
                  : "opacity-70 hover:opacity-100"
              )}
              onClick={() => onIndexChange(position)}
            >
              <StoreImage
                image={image}
                ratio={1}
                sizes="64px"
                maxWidth={200}
                alt=""
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
