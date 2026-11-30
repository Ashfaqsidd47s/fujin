"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GiftIcon,
  TruckIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { createLine } from "@/ecommerce/lib/use-demo-cart"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/registry/fujin/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import {
  CartDrawerHeader,
  CartLineItem,
  CartLineList,
  CartStatus,
  drawerMotion,
  EmptyCart,
  MiniProductCard,
  preventNavigation,
  productById,
} from "./cart-parts"
import { CartIconButton, ProductPage } from "./product-page"
import { useCartDrawer } from "./use-cart-drawer"

const store = stores.beauty
const product = productById(store, "beauty-golden-hour-face-oil")
const giftProduct = productById(store, "beauty-amber-body-oil")
const initialLines = [
  createLine(productById(store, "beauty-neroli-toning-mist"), 1),
  createLine(productById(store, "beauty-tinted-lip-balm"), 1),
]
const recommendations = [
  "beauty-bergamot-candle",
  "beauty-cedar-hand-wash",
  "beauty-rich-night-cream",
  "beauty-night-renewal-serum",
  "beauty-evening-ritual-set",
].map((id) => productById(store, id))

/*
 * Two rewards on one track. The free-shipping marker sits at its real
 * share of the gift threshold, so the bar is honest about the distance.
 */
const SHIPPING_AT = 75
const GIFT_AT = 150
const GIFT_NAME = "a travel-size Amber Body Oil"

function rewardMessage(subtotal: number) {
  if (subtotal < SHIPPING_AT) {
    return `Spend ${formatMoney(SHIPPING_AT - subtotal)} more for free shipping.`
  }
  if (subtotal < GIFT_AT) {
    return `Free shipping unlocked. Spend ${formatMoney(GIFT_AT - subtotal)} more for ${GIFT_NAME}.`
  }
  return `Free shipping and ${GIFT_NAME} are yours.`
}

function RewardsProgress({ subtotal }: { subtotal: number }) {
  const progress = Math.min(subtotal / GIFT_AT, 1)
  const tiers = [
    {
      at: SHIPPING_AT,
      label: "Free shipping",
      icon: TruckIcon,
      reached: subtotal >= SHIPPING_AT,
    },
    {
      at: GIFT_AT,
      label: "Free gift",
      icon: GiftIcon,
      reached: subtotal >= GIFT_AT,
    },
  ]

  return (
    <section
      data-slot="cart-rewards"
      aria-label="Rewards"
      className="shrink-0 border-b px-5 pt-4 pb-5"
    >
      <p className="text-sm text-pretty">{rewardMessage(subtotal)}</p>
      {/* The sentence above carries the meaning; the track only shows it. */}
      <div aria-hidden className="relative mt-4 mr-3 h-1.5">
        <div className="absolute inset-0 overflow-hidden rounded-full bg-muted">
          <div
            data-slot="cart-rewards-fill"
            className="ease-out-quint absolute inset-0 origin-left rounded-full bg-primary transition-transform duration-500 motion-reduce:transition-none"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
        {tiers.map((tier) => (
          <span
            key={tier.at}
            className={cn(
              "absolute top-1/2 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-colors duration-250",
              tier.reached
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground"
            )}
            style={{ left: `${(tier.at / GIFT_AT) * 100}%` }}
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={tier.reached ? "done" : "todo"}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ duration: duration.base, ease: ease.out }}
              >
                {tier.reached ? (
                  <CheckIcon className="size-3.5" />
                ) : (
                  <tier.icon className="size-3.5" />
                )}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </div>
      <div
        aria-hidden
        className="mt-3.5 mr-3 flex text-xs text-muted-foreground"
      >
        <span
          className="-translate-x-1/2 text-center whitespace-nowrap"
          style={{ marginLeft: `${(SHIPPING_AT / GIFT_AT) * 100}%` }}
        >
          Free shipping · {formatMoney(SHIPPING_AT)}
        </span>
        <span className="ml-auto translate-x-3 text-right whitespace-nowrap">
          Gift · {formatMoney(GIFT_AT)}
        </span>
      </div>
    </section>
  )
}

/* The gift line arrives and leaves on its own as the subtotal crosses. */
function GiftLine({ unlocked }: { unlocked: boolean }) {
  const reducedMotion = useReducedMotion()
  const image = giftProduct.images[0]

  return (
    <AnimatePresence initial={false}>
      {unlocked ? (
        <motion.div
          key="gift"
          data-slot="cart-gift-line"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: duration.base, ease: ease.out }
          }
          className="overflow-hidden"
        >
          <div className="flex items-center gap-4 border-t py-4">
            <div className="w-20 shrink-0 overflow-hidden rounded-md bg-muted">
              {image ? (
                <StoreImage image={image} ratio={4 / 5} sizes="80px" alt="" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Amber Body Oil, 30 ml</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Your free gift, added for orders over {formatMoney(GIFT_AT)}
              </p>
            </div>
            <p className="text-sm font-medium">Free</p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

function RecommendationRail({
  inCart,
  onAdd,
}: {
  inCart: (product: Product) => boolean
  onAdd: (product: Product) => void
}) {
  // Destructured so the lint rule sees `ref` as the only ref in the object.
  const { ref, canPrev, canNext, prev, next } =
    useSnapCarousel<HTMLUListElement>()
  const headingId = React.useId()
  const arrowClassName =
    "inline-flex size-8 cursor-pointer items-center justify-center rounded-full border transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"

  return (
    <section
      data-slot="cart-recommendations"
      aria-labelledby={headingId}
      className="border-t py-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 id={headingId} className="text-sm font-medium">
          Complete the ritual
        </h3>
        <div className="flex gap-1.5">
          <button
            type="button"
            aria-label="Previous products"
            className={arrowClassName}
            disabled={!canPrev}
            onClick={prev}
          >
            <ChevronLeftIcon aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next products"
            className={arrowClassName}
            disabled={!canNext}
            onClick={next}
          >
            <ChevronRightIcon aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      <ul
        ref={ref}
        className="-mx-5 mt-3 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-3 overflow-x-auto px-5 pb-1"
      >
        {recommendations.map((item) => (
          <li key={item.id} className="flex w-36 shrink-0 snap-start">
            <MiniProductCard
              product={item}
              inCart={inCart(item)}
              onAdd={onAdd}
              className="w-full"
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

function RewardsCartDrawer() {
  const cart = useCartDrawer(initialLines, { describe: rewardMessage })
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const empty = cart.lines.length === 0
  const shippingFree = cart.subtotal >= SHIPPING_AT

  return (
    <Sheet open={cart.open} onOpenChange={cart.setOpen}>
      <ProductPage
        store={store}
        product={product}
        onAdd={cart.addAndOpen}
        hint="The bag opens at $128: free shipping is unlocked and the gift is $22 away. Add the candle from the rail to reach it."
        cartControl={
          <SheetTrigger render={<CartIconButton count={cart.count} />} />
        }
      />

      <SheetContent
        data-slot="cart-drawer"
        showCloseButton={false}
        className={cn(drawerMotion, "w-full gap-0 sm:max-w-md")}
      >
        <CartDrawerHeader count={cart.count} titleRef={titleRef} />
        <SheetDescription className="sr-only">{cart.summary}</SheetDescription>
        <CartStatus message={cart.status} />

        {empty ? (
          <EmptyCart
            store={store}
            className="overflow-y-auto px-5 py-8"
            action={
              <SheetClose
                render={
                  <Button variant="outline" className="h-12 w-full text-base" />
                }
              >
                Continue shopping
              </SheetClose>
            }
          />
        ) : (
          <>
            <RewardsProgress subtotal={cart.subtotal} />
            <div className="min-h-0 flex-1 overflow-y-auto px-5">
              <CartLineList
                lines={cart.lines}
                renderLine={(line) => (
                  <CartLineItem
                    line={line}
                    highlight={line.id === cart.lastAddedId}
                    onQuantityChange={cart.changeQuantity}
                    onRemove={cart.remove}
                    onFocusLost={() => titleRef.current?.focus()}
                  />
                )}
              />
              <GiftLine unlocked={cart.subtotal >= GIFT_AT} />
              <RecommendationRail
                inCart={(item) =>
                  cart.lines.some((line) => line.product.id === item.id)
                }
                onAdd={(item) => cart.addFromDrawer(item)}
              />
            </div>

            <div
              data-slot="cart-drawer-footer"
              className="flex shrink-0 flex-col gap-2 border-t px-5 pt-4 pb-5"
            >
              <div className="flex items-baseline justify-between text-sm text-muted-foreground">
                <span>Shipping</span>
                <span>{shippingFree ? "Free" : "Worked out at checkout"}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-sm">Subtotal</span>
                <span className="text-lg font-medium tabular-nums">
                  {formatMoney(cart.subtotal)}
                </span>
              </div>
              <a
                href="#"
                onClick={preventNavigation}
                className={cn(buttonVariants(), "mt-2 h-12 w-full text-base")}
              >
                Checkout
              </a>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export default function Preview() {
  return <RewardsCartDrawer />
}
