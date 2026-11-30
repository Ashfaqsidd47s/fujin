"use client"

import * as React from "react"
import { ScanIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { BuyBoxStub } from "./buy-box-stub"
import { MediaViewer } from "./media-viewer"
import { MAX_SCALE, useZoomPan, type ZoomPan } from "./use-zoom-pan"

const product = stores.fashion.products[0]!
// The coat's three photographs, then the same camel coat styled with a scarf.
const images: StoreImageData[] = [
  ...product.images,
  stores.fashion.lifestyle[0]!,
]

const PAN_STEP = 80

/*
 * One photo on the viewer's stage. Only the stage on screen is live: while
 * the previous photo slides out it keeps rendering at 1×, untouched by the
 * gestures meant for the new one.
 */
function ZoomStage({
  image,
  active,
  zoomPan,
}: {
  image: StoreImageData
  active: boolean
  zoomPan: ZoomPan
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const { attach } = zoomPan

  React.useEffect(() => {
    const node = ref.current
    if (!active || !node) return
    return attach(node)
  }, [active, attach])

  const zoom = active ? zoomPan.zoom : { scale: 1, x: 0, y: 0, animate: true }
  const swipeX = active ? zoomPan.swipeX : 0
  const following = !zoom.animate || swipeX !== 0

  return (
    <div
      ref={ref}
      data-slot="product-gallery-zoom-stage"
      data-active={active ? "" : undefined}
      data-zoomed={zoom.scale > 1 ? "" : undefined}
      tabIndex={active ? 0 : -1}
      aria-label={`${image.alt}. Press plus or minus to zoom, and the arrow keys to move around a zoomed photo.`}
      className={cn(
        "absolute inset-0 touch-none overflow-hidden outline-none select-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset",
        zoom.scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
      )}
      {...(active ? zoomPan.handlers : {})}
    >
      <div
        className={cn(
          "size-full will-change-transform",
          // Gestures follow the finger exactly; buttons, keys and
          // double-taps ease in (PhotoSwipe's 333ms curve).
          !following &&
            "transition-transform duration-[333ms] ease-[cubic-bezier(0.4,0,0.22,1)] motion-reduce:transition-none"
        )}
        style={{
          transform: `translate3d(${zoom.x + swipeX}px, ${zoom.y}px, 0) scale(${zoom.scale})`,
        }}
      >
        <StoreImage
          image={image}
          // Fetched wider than the screen so a 2.5× zoom stays sharp.
          sizes="(min-width: 768px) 150vw, 300vw"
          maxWidth={2400}
          className="size-full object-contain"
          style={{ backgroundColor: "transparent" }}
        />
      </div>
    </div>
  )
}

const toolbarButtonClassName =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-white transition-colors outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent [&_svg]:size-5"

function LightboxGallery() {
  const [open, setOpen] = React.useState(false)
  const [index, setIndex] = React.useState(0)
  const image = images[index]!

  // A new photo always opens at 1×.
  function show(next: number) {
    zoomPan.reset()
    setIndex((next + images.length) % images.length)
  }
  const zoomPan = useZoomPan({
    ratio: image.width / image.height,
    onSwipe: (direction) => show(index + direction),
  })

  const openAt = (position: number) => {
    zoomPan.reset()
    setIndex(position)
    setOpen(true)
  }

  return (
    <section data-slot="product-gallery" aria-label={`${product.title} photos`}>
      <ul className="grid grid-cols-2 gap-2 md:grid-cols-[2fr_1fr] md:grid-rows-2">
        {images.slice(0, 3).map((tile, position) => {
          const hidden = images.length - 3
          const lead = position === 0
          const last = position === 2 && hidden > 0
          return (
            <li
              key={tile.src}
              className={cn(
                lead
                  ? "col-span-2 md:col-span-1 md:row-span-2"
                  : "aspect-square md:aspect-auto"
              )}
            >
              <button
                type="button"
                className={cn(
                  "group relative block size-full cursor-zoom-in overflow-hidden rounded-md bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  lead && "aspect-[4/5]"
                )}
                onClick={() => openAt(position)}
              >
                <span className="sr-only">
                  Open photo {position + 1} of {images.length} full screen
                  {last ? `, ${hidden} more inside` : ""}.
                </span>
                <StoreImage
                  image={tile}
                  ratio={4 / 5}
                  priority={lead}
                  sizes={
                    lead
                      ? "(min-width: 1024px) 480px, (min-width: 768px) 40vw, 100vw"
                      : "(min-width: 768px) 240px, 50vw"
                  }
                  className="ease-out-quint transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                />
                {last ? (
                  <span
                    aria-hidden
                    className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/45 text-white"
                  >
                    <span className="font-serif text-3xl">+{hidden}</span>
                    <span className="text-xs tracking-wide">
                      View all {images.length}
                    </span>
                  </span>
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>

      <MediaViewer
        open={open}
        onOpenChange={setOpen}
        title={`${product.title} photos`}
        images={images}
        index={index}
        onIndexChange={show}
        initialFocus={() =>
          document.querySelector<HTMLElement>(
            '[data-slot="product-gallery-zoom-stage"][data-active]'
          )
        }
        renderStage={(stageImage, position) => (
          <ZoomStage
            image={stageImage}
            active={position === index}
            zoomPan={zoomPan}
          />
        )}
        onStageKeyDown={(event) => {
          if (event.key === "+" || event.key === "=") zoomPan.zoomIn()
          else if (event.key === "-" || event.key === "_") zoomPan.zoomOut()
          else if (event.key === "0") zoomPan.reset()
          else if (zoomPan.zoomed && event.key.startsWith("Arrow")) {
            // Zoomed in, the arrows move around the photo instead of
            // changing it: the keyboard's version of dragging.
            const dx =
              { ArrowLeft: PAN_STEP, ArrowRight: -PAN_STEP }[event.key] ?? 0
            const dy =
              { ArrowUp: PAN_STEP, ArrowDown: -PAN_STEP }[event.key] ?? 0
            zoomPan.panBy(dx, dy)
          } else return false
          event.preventDefault()
          return true
        }}
        toolbar={
          <div
            role="group"
            aria-label="Zoom"
            className="flex items-center gap-1 rounded-full bg-white/10 p-1"
          >
            <button
              type="button"
              aria-label="Zoom out"
              className={toolbarButtonClassName}
              disabled={!zoomPan.zoomed}
              onClick={zoomPan.zoomOut}
            >
              <ZoomOutIcon aria-hidden />
            </button>
            <span className="w-12 text-center text-sm text-white/80 tabular-nums">
              {Math.round(zoomPan.zoom.scale * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              className={toolbarButtonClassName}
              disabled={zoomPan.zoom.scale >= MAX_SCALE}
              onClick={zoomPan.zoomIn}
            >
              <ZoomInIcon aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Fit to screen"
              className={toolbarButtonClassName}
              disabled={!zoomPan.zoomed}
              onClick={zoomPan.reset}
            >
              <ScanIcon aria-hidden />
            </button>
          </div>
        }
      />
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-10 md:px-8 md:py-10 lg:gap-16">
        <LightboxGallery />
        <div className="flex flex-col gap-6 md:pt-4">
          <BuyBoxStub product={product} />
          <PreviewHint className="mx-0">
            Open a photo, then double-click, pinch or scroll to zoom. Drag to
            move around; the arrows and the plus and minus keys work too.
          </PreviewHint>
        </div>
      </div>
      <PageFiller rows={1} />
    </>
  )
}
