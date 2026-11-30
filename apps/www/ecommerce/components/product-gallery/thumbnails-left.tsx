"use client"

import * as React from "react"
import { Maximize2Icon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { BuyBoxStub } from "./buy-box-stub"
import { MediaViewer } from "./media-viewer"
import { useMediaQuery } from "./use-media-query"

const product = stores.beauty.products[0]!
// The product's three studio shots, then two in-use shots from the same
// shoot and story, so the strip has more than one angle of the routine.
const images: StoreImageData[] = [
  ...product.images,
  stores.beauty.lifestyle[5]!,
  stores.beauty.lifestyle[3]!,
]

const ZOOM = 2.2

/*
 * The magnifier: while a fine pointer hovers the main photo, the photo
 * scales up with its origin under the cursor, so moving the mouse moves
 * the view. The origin is written straight to CSS variables on every
 * pointermove instead of going through React state, which keeps it at the
 * display's frame rate.
 */
function HoverZoom({
  enabled,
  children,
}: {
  enabled: boolean
  children: React.ReactNode
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [zoomed, setZoomed] = React.useState(false)
  const active = enabled && zoomed

  const follow = (event: React.PointerEvent) => {
    const node = ref.current
    if (!node || event.pointerType !== "mouse") return
    const box = node.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 100
    const y = ((event.clientY - box.top) / box.height) * 100
    node.style.setProperty("--zoom-x", `${x}%`)
    node.style.setProperty("--zoom-y", `${y}%`)
  }

  return (
    <div
      ref={ref}
      data-slot="product-gallery-zoom"
      data-zoomed={active ? "" : undefined}
      className="ease-out-quint absolute inset-0 origin-[var(--zoom-x,50%)_var(--zoom-y,50%)] transition-transform duration-250"
      style={{ transform: active ? `scale(${ZOOM})` : undefined }}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return
        follow(event)
        setZoomed(true)
      }}
      onPointerMove={follow}
      onPointerLeave={() => setZoomed(false)}
    >
      {children}
    </div>
  )
}

function ThumbnailsLeftGallery() {
  const reducedMotion = useReducedMotion()
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)")
  const [index, setIndex] = React.useState(0)
  const [viewerOpen, setViewerOpen] = React.useState(false)
  const image = images[index]!

  return (
    <section
      data-slot="product-gallery"
      aria-label={`${product.title} photos`}
      className="flex flex-col gap-3 md:flex-row md:items-start md:gap-4"
    >
      <div data-slot="product-gallery-main" className="relative min-w-0 flex-1">
        <button
          type="button"
          className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={() => setViewerOpen(true)}
        >
          <span className="sr-only">
            Open photo {index + 1} of {images.length} full screen.
          </span>
          {/* Hover zoom is a pointer enhancement; under reduced motion a
              view that slides with the cursor is exactly what to avoid. */}
          <HoverZoom enabled={finePointer && !reducedMotion}>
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
                  priority={index === 0}
                  // Fetched at twice the slot width so the magnifier stays sharp.
                  sizes="(min-width: 1024px) 1000px, (min-width: 768px) 760px, 100vw"
                />
              </motion.div>
            </AnimatePresence>
          </HoverZoom>
          <span
            aria-hidden
            className="absolute right-3 bottom-3 inline-flex size-9 items-center justify-center rounded-full bg-black/45 text-white transition-opacity group-hover:opacity-0 [&_svg]:size-4"
          >
            <Maximize2Icon />
          </span>
        </button>
      </div>

      <ul
        data-slot="product-gallery-thumbnails"
        aria-label="Choose a photo"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:order-first md:mx-0 md:w-14 md:shrink-0 md:flex-col md:gap-2 md:overflow-visible md:p-0 lg:w-[72px]"
      >
        {images.map((thumbnail, position) => (
          <li key={thumbnail.src} className="shrink-0">
            <button
              type="button"
              aria-label={`Show photo ${position + 1}`}
              aria-current={position === index ? "true" : undefined}
              className={cn(
                "relative block w-16 cursor-pointer overflow-hidden rounded-md outline-none after:absolute after:inset-0 after:rounded-md after:border-2 after:border-transparent after:transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:w-full",
                position === index
                  ? "after:border-foreground"
                  : "opacity-70 transition-opacity hover:opacity-100"
              )}
              onClick={() => setIndex(position)}
            >
              <StoreImage image={thumbnail} ratio={4 / 5} sizes="80px" alt="" />
            </button>
          </li>
        ))}
      </ul>

      <MediaViewer
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        title={`${product.title} photos`}
        images={images}
        index={index}
        // The page follows the viewer, so closing it lands on the photo
        // the shopper was last looking at.
        onIndexChange={setIndex}
      />
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-10 md:px-8 md:py-10 lg:gap-16">
        <ThumbnailsLeftGallery />
        <div className="flex flex-col gap-6 md:pt-6">
          <BuyBoxStub product={product} />
          <PreviewHint className="mx-0 hidden md:block">
            Hover the photo to magnify. Click it to view full screen.
          </PreviewHint>
          <PreviewHint className="mx-0 md:hidden">
            Tap a thumbnail to change the photo, or the photo to open it full
            screen.
          </PreviewHint>
        </div>
      </div>
      <PageFiller rows={1} />
    </>
  )
}
