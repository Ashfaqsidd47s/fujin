import type * as React from "react"

import { discountPercent, formatMoney } from "@/ecommerce/lib/format"
import { cn } from "@/lib/utils"

type PriceProps = React.ComponentProps<"span"> & {
  price: number
  compareAtPrice?: number
  /** Appends "Save 20%" after a discounted price. */
  showSaving?: boolean
}

/*
 * Screen readers hear "Sale price $96, regular price $120" instead of two
 * bare numbers, one of them struck through.
 */
function Price({
  price,
  compareAtPrice,
  showSaving = false,
  className,
  ...props
}: PriceProps) {
  const saving = discountPercent(price, compareAtPrice)

  return (
    <span
      data-slot="price"
      data-on-sale={saving ? "" : undefined}
      className={cn(
        "inline-flex flex-wrap items-baseline gap-x-2 tabular-nums",
        className
      )}
      {...props}
    >
      {saving ? <span className="sr-only">Sale price</span> : null}
      <span
        data-slot="price-current"
        className={cn(saving && "text-destructive")}
      >
        {formatMoney(price)}
      </span>
      {saving && compareAtPrice ? (
        <>
          <span className="sr-only">Regular price</span>
          <s
            data-slot="price-compare"
            className="font-normal text-muted-foreground"
          >
            {formatMoney(compareAtPrice)}
          </s>
          {showSaving ? (
            <span
              data-slot="price-saving"
              className="text-[0.85em] font-medium text-destructive"
            >
              Save {saving}%
            </span>
          ) : null}
        </>
      ) : null}
    </span>
  )
}

export { Price, type PriceProps }
