"use client"

import * as React from "react"
import {
  ExternalLinkIcon,
  MonitorIcon,
  RotateCcwIcon,
  SmartphoneIcon,
  TabletIcon,
} from "lucide-react"

import type { Viewport } from "@/ecommerce/types"
import { cn } from "@/lib/utils"

/*
 * Every variant renders in an iframe, so it gets a real viewport: media
 * queries, `position: fixed` drawers, sticky headers and scroll-driven
 * motion all behave as they would on a storefront. When the frame is wider
 * than the space available it is scaled down, never reflowed, so "Desktop"
 * always shows the desktop layout.
 */

const VIEWPORT_WIDTH: Record<Viewport, number> = {
  desktop: 1280,
  tablet: 820,
  mobile: 390,
}

const VIEWPORTS = [
  { id: "desktop", label: "Desktop", icon: MonitorIcon },
  { id: "tablet", label: "Tablet", icon: TabletIcon },
  { id: "mobile", label: "Mobile", icon: SmartphoneIcon },
] as const

function useElementWidth<T extends HTMLElement>() {
  const ref = React.useRef<T | null>(null)
  const [width, setWidth] = React.useState<number | null>(null)

  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return [ref, width] as const
}

const toolbarButton =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-accent aria-pressed:text-accent-foreground [&_svg]:size-4"

type VariantFrameProps = {
  slug: string
  variant: string
  /** Accessible name for the iframe. */
  title: string
  height?: number
  defaultViewport?: Viewport
}

function VariantFrame({
  slug,
  variant,
  title,
  height = 720,
  defaultViewport = "desktop",
}: VariantFrameProps) {
  const [viewport, setViewport] = React.useState<Viewport>(defaultViewport)
  const [run, setRun] = React.useState(0)
  const [ref, available] = useElementWidth<HTMLDivElement>()

  const src = `/ecommerce/preview/${slug}/${variant}`
  // Desktop fills whatever room there is beyond its 1280px baseline.
  const frameWidth =
    viewport === "desktop"
      ? Math.max(VIEWPORT_WIDTH.desktop, available ?? 0)
      : VIEWPORT_WIDTH[viewport]
  const scale = available ? Math.min(1, available / frameWidth) : 1
  const offset = available ? (available - frameWidth * scale) / 2 : 0

  return (
    <div
      data-slot="variant-frame"
      className="overflow-hidden rounded-xl border bg-card"
    >
      <div className="flex items-center justify-between gap-2 border-b px-2 py-1.5">
        <div role="group" aria-label="Viewport" className="flex gap-0.5">
          {VIEWPORTS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-label={label}
              aria-pressed={viewport === id}
              title={label}
              className={toolbarButton}
              onClick={() => setViewport(id)}
            >
              <Icon aria-hidden />
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {Math.round(frameWidth)} × {height}
          {scale < 1 ? ` · ${Math.round(scale * 100)}%` : null}
        </span>
        <div className="flex gap-0.5">
          <button
            type="button"
            aria-label="Replay"
            title="Replay"
            className={toolbarButton}
            onClick={() => setRun((current) => current + 1)}
          >
            <RotateCcwIcon aria-hidden />
          </button>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            aria-label="Open in a new tab"
            title="Open in a new tab"
            className={toolbarButton}
          >
            <ExternalLinkIcon aria-hidden />
          </a>
        </div>
      </div>
      <div
        ref={ref}
        className="relative w-full overflow-hidden bg-[repeating-conic-gradient(var(--muted)_0_25%,transparent_0_50%)] bg-[length:16px_16px]"
        style={{ height: height * scale }}
      >
        {available === null ? null : (
          <iframe
            key={`${viewport}-${run}`}
            src={src}
            title={title}
            loading="lazy"
            className={cn("absolute top-0 origin-top-left bg-background")}
            style={{
              left: offset,
              width: frameWidth,
              height,
              transform: scale < 1 ? `scale(${scale})` : undefined,
            }}
          />
        )}
      </div>
    </div>
  )
}

type VariantThumbnailProps = {
  slug: string
  variant: string
}

// Rendered at a small desktop size so the miniature stays legible.
const THUMBNAIL_WIDTH = 1024
const THUMBNAIL_HEIGHT = 640

/*
 * A live, scaled-down preview for gallery cards. It is mounted only while
 * the card is near the viewport and removed again once it is far away, so a
 * long index never holds dozens of storefronts in memory. It is also inert:
 * the card's link is the interactive element, not the miniature.
 */
function VariantThumbnail({ slug, variant }: VariantThumbnailProps) {
  const [ref, available] = useElementWidth<HTMLDivElement>()
  const [near, setNear] = React.useState(false)
  const [loaded, setLoaded] = React.useState(false)

  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        setNear(entry.isIntersecting)
        // A frame that is removed has to load again when it comes back.
        if (!entry.isIntersecting) setLoaded(false)
      },
      { rootMargin: "600px 0px" }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  const scale = available ? available / THUMBNAIL_WIDTH : 0

  return (
    <div
      ref={ref}
      data-slot="variant-thumbnail"
      aria-hidden
      className="relative w-full overflow-hidden bg-muted"
      style={{ aspectRatio: `${THUMBNAIL_WIDTH} / ${THUMBNAIL_HEIGHT}` }}
    >
      {near && scale > 0 ? (
        <iframe
          src={`/ecommerce/preview/${slug}/${variant}`}
          title=""
          tabIndex={-1}
          data-loaded={loaded || undefined}
          className="pointer-events-none absolute top-0 left-0 origin-top-left bg-background opacity-0 transition-opacity duration-300 data-loaded:opacity-100 motion-reduce:transition-none"
          style={{
            width: THUMBNAIL_WIDTH,
            height: THUMBNAIL_HEIGHT,
            transform: `scale(${scale})`,
          }}
          onLoad={() => setLoaded(true)}
        />
      ) : null}
    </div>
  )
}

export { VariantFrame, VariantThumbnail }
