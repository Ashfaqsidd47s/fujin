"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { Button } from "@/registry/fujin/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/registry/fujin/ui/dialog"

export type CheckoutLine = {
  id: string
  product: Product
  quantity: number
  options: Record<string, string>
}

type CheckoutDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  lines: CheckoutLine[]
  /** Orders at or over this subtotal ship free. */
  freeShippingFrom?: number
  shipping?: number
  /** Prefix for the demo order number, e.g. "LO". */
  orderPrefix: string
}

/*
 * Stands in for the express checkout a "Buy it now" button would open: a
 * one-step summary and a confirmation, so the secondary button is not dead.
 */
export function CheckoutDialog({
  open,
  onOpenChange,
  lines,
  freeShippingFrom = 150,
  shipping = 12,
  orderPrefix,
}: CheckoutDialogProps) {
  const [state, setState] = React.useState<"review" | "placing" | "placed">(
    "review"
  )

  React.useEffect(() => {
    if (state !== "placing") return
    const timer = window.setTimeout(() => setState("placed"), 700)
    return () => window.clearTimeout(timer)
  }, [state])

  const subtotal = lines.reduce(
    (total, line) => total + line.product.price * line.quantity,
    0
  )
  const delivery = subtotal >= freeShippingFrom ? 0 : shipping
  const total = subtotal + delivery

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      // Reset once the exit animation has finished, so the confirmation
      // does not flick back to the summary while it fades out.
      onOpenChangeComplete={(next) => {
        if (!next) setState("review")
      }}
    >
      <DialogContent className="sm:max-w-md">
        {state === "placed" ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <CheckIcon aria-hidden className="size-6" />
            </span>
            <DialogTitle>Order {orderPrefix}-20418 is confirmed</DialogTitle>
            <DialogDescription>
              A receipt is on its way to your inbox. We will write again when it
              ships.
            </DialogDescription>
            <Button
              className="mt-2 h-11 w-full"
              onClick={() => onOpenChange(false)}
            >
              Done
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Express checkout</DialogTitle>
              <DialogDescription>
                Paying with your saved card and delivery address.
              </DialogDescription>
            </DialogHeader>
            <ul className="flex flex-col gap-3">
              {lines.map((line) => {
                const image = line.product.images[0]
                const details = Object.values(line.options).join(" · ")
                return (
                  <li key={line.id} className="flex items-center gap-3 text-sm">
                    {image ? (
                      <div className="w-12 shrink-0 overflow-hidden rounded-md">
                        <StoreImage
                          image={image}
                          ratio={1}
                          sizes="48px"
                          maxWidth={160}
                          alt=""
                        />
                      </div>
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {line.product.title}
                      </p>
                      <p className="truncate text-muted-foreground">
                        {details ? `${details} · ` : null}Qty {line.quantity}
                      </p>
                    </div>
                    <span className="tabular-nums">
                      {formatMoney(line.product.price * line.quantity)}
                    </span>
                  </li>
                )
              })}
            </ul>
            <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 border-t pt-4 text-sm">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="text-right tabular-nums">
                {formatMoney(subtotal)}
              </dd>
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="text-right tabular-nums">
                {delivery === 0 ? "Free" : formatMoney(delivery)}
              </dd>
              <dt className="pt-1.5 font-medium">Total</dt>
              <dd className="pt-1.5 text-right font-medium tabular-nums">
                {formatMoney(total)}
              </dd>
            </dl>
            <Button
              className="h-11 w-full"
              loading={state === "placing"}
              loadingText="Placing order"
              onClick={() => setState("placing")}
            >
              Pay {formatMoney(total)}
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
