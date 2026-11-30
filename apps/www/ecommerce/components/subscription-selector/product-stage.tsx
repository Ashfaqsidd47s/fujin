"use client"

import type * as React from "react"

import type { Product } from "@/ecommerce/data/types"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"

type ProductStageProps = {
  product: Product
  imageIndex?: number
  children: React.ReactNode
}

/*
 * Preview scaffolding: the product page the pricing sits on. On wide
 * screens the photograph holds the left column; on a phone it shrinks to a
 * thumbnail beside the title, so the choice the shopper came to make is in
 * the first screen rather than under a full-width photo.
 */
export function ProductStage({
  product,
  imageIndex = 0,
  children,
}: ProductStageProps) {
  const image = product.images[imageIndex] ?? product.images[0]

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-5 md:grid-cols-2 md:gap-10 md:px-8 md:py-8">
      <div className="hidden overflow-hidden rounded-lg bg-muted md:sticky md:top-8 md:block md:self-start">
        {image ? (
          <StoreImage
            image={image}
            ratio={1}
            sizes="(min-width: 1024px) 460px, 45vw"
            maxWidth={1200}
            priority
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex items-center gap-4">
          {image ? (
            <div className="w-16 shrink-0 overflow-hidden rounded-md bg-muted md:hidden">
              <StoreImage
                image={image}
                ratio={1}
                sizes="64px"
                maxWidth={200}
                alt=""
              />
            </div>
          ) : null}
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
              {product.vendor}
            </p>
            <h1 className="font-serif text-2xl leading-tight md:text-3xl">
              {product.title}
            </h1>
            <Rating
              value={product.rating.average}
              count={product.rating.count}
              className="text-xs md:text-sm"
            />
          </div>
        </div>
        {children}
      </div>
    </div>
  )
}
