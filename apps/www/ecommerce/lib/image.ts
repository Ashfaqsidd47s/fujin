import type { StoreImage } from "@/ecommerce/data/types"

type ImageUrlOptions = {
  /** Rendered width in CSS pixels. */
  width: number
  /** Crop to this ratio (width / height). Omit to keep the original ratio. */
  ratio?: number
  quality?: number
}

// Only Unsplash's CDN resizes and crops on request. Any other source (the
// video posters, for instance) is a fixed file and is used as it is.
const isResizable = (image: StoreImage) =>
  image.src.startsWith("https://images.unsplash.com/")

/**
 * Builds a sized, cropped, format-negotiated Unsplash CDN URL. An image from
 * any other host is returned unchanged.
 */
export function imageUrl(
  image: StoreImage,
  { width, ratio, quality = 75 }: ImageUrlOptions
) {
  if (!isResizable(image)) return image.src
  const params = new URLSearchParams({
    auto: "format",
    fit: "crop",
    q: String(quality),
    w: String(Math.round(width)),
  })
  if (ratio) params.set("h", String(Math.round(width / ratio)))
  return `${image.src}?${params.toString()}`
}

const SRCSET_WIDTHS = [320, 480, 640, 828, 1080, 1440, 1920, 2400] as const

/**
 * A `srcset` up to `maxWidth`, so small slots never fetch large files.
 * `undefined` for an image that cannot be resized.
 */
export function imageSrcSet(
  image: StoreImage,
  { ratio, maxWidth = 1920 }: { ratio?: number; maxWidth?: number } = {}
) {
  if (!isResizable(image)) return undefined
  const cap = Math.min(maxWidth, image.width)
  const widths = SRCSET_WIDTHS.filter((width) => width <= cap)
  const list = widths.length > 0 ? widths : [SRCSET_WIDTHS[0]]
  return list
    .map((width) => `${imageUrl(image, { width, ratio })} ${width}w`)
    .join(", ")
}
