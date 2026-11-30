import type * as React from "react"

import type { Product } from "@/ecommerce/data/types"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

type ProductRowProps = {
  product: Product
  /** A detail line under the title, e.g. the chosen colour. */
  detail?: string
  /** The button and anything that goes with it. */
  children: React.ReactNode
  className?: string
}

/*
 * Preview scaffolding: one product laid out in a row (image, facts, action),
 * so the button is judged where it usually lives rather than on its own.
 */
export function ProductRow({
  product,
  detail,
  children,
  className,
}: ProductRowProps) {
  const image = product.images[0]

  return (
    <article
      data-slot="product-row"
      className={cn(
        "grid w-full max-w-2xl grid-cols-[7rem_1fr] gap-4 rounded-xl border bg-background p-4 sm:grid-cols-[10rem_1fr] sm:gap-6 sm:p-5",
        className
      )}
    >
      {image ? (
        <div className="overflow-hidden rounded-lg">
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes="(min-width: 640px) 160px, 112px"
            maxWidth={480}
          />
        </div>
      ) : null}
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-xs text-muted-foreground">{product.vendor}</p>
          <h1 className="text-lg leading-snug font-medium">{product.title}</h1>
          {detail ? (
            <p className="text-sm text-muted-foreground">{detail}</p>
          ) : null}
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="text-sm"
          />
        </div>
        <p className="hidden text-sm text-muted-foreground sm:block">
          {product.blurb}
        </p>
        <div className="mt-auto">{children}</div>
      </div>
    </article>
  )
}
