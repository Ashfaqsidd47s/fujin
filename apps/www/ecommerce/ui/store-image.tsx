import type * as React from "react"

import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { imageSrcSet, imageUrl } from "@/ecommerce/lib/image"
import { cn } from "@/lib/utils"

type StoreImageProps = Omit<
  React.ComponentProps<"img">,
  "src" | "srcSet" | "alt" | "width" | "height"
> & {
  image: StoreImageData
  /**
   * Crop ratio as width / height (e.g. `4 / 5`). Omit to keep the
   * photograph's own ratio.
   */
  ratio?: number
  /**
   * The `sizes` attribute: how wide the image renders at each breakpoint.
   * Always set it for anything narrower than the viewport.
   */
  sizes?: string
  /** Largest width worth fetching. Defaults to 1920. */
  maxWidth?: number
  /** Load eagerly and with high priority. Use for the hero image only. */
  priority?: boolean
  /** Override the stored alt text. Pass `""` for decorative images. */
  alt?: string
}

/*
 * The one place the gallery renders a photograph. It always reserves the
 * image's box (width/height attributes), so nothing shifts when it loads,
 * and paints the photo's dominant colour until then.
 */
function StoreImage({
  image,
  ratio,
  sizes = "100vw",
  maxWidth = 1920,
  priority = false,
  alt,
  className,
  style,
  ...props
}: StoreImageProps) {
  const aspect = ratio ?? image.width / image.height
  const width = Math.min(maxWidth, image.width)

  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote CDN image with its own srcset; next/image adds nothing here.
    <img
      data-slot="store-image"
      src={imageUrl(image, { width: Math.min(width, 1080), ratio })}
      srcSet={imageSrcSet(image, { ratio, maxWidth })}
      sizes={sizes}
      alt={alt ?? image.alt}
      width={width}
      height={Math.round(width / aspect)}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      draggable={false}
      className={cn("block size-full object-cover", className)}
      style={{ backgroundColor: image.color, ...style }}
      {...props}
    />
  )
}

export { StoreImage, type StoreImageProps }
