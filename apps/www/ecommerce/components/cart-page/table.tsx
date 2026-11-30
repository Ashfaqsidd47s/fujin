"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { createLine, type CartLine } from "@/ecommerce/lib/use-demo-cart"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"

import {
  CartPageTitle,
  CartStatus,
  CheckoutLink,
  EmptyCartPage,
  LineThumb,
  linkClassName,
  optionSummary,
  preventNavigation,
  QuantityStepper,
  refocus,
  RemoveButton,
  RemovedRow,
  StockNote,
  StoreHeader,
  SummaryRow,
} from "./parts"
import { productById, rowKey, useCartPage, type CartRow } from "./use-cart-page"

const store = stores.home

const initialLines = [
  createLine(productById(store, "home-column-table-lamp"), 1, {
    Shade: "Charcoal Linen",
  }),
  createLine(productById(store, "home-merino-throw"), 1, { Colour: "Ivory" }),
  createLine(productById(store, "home-speckled-dinner-plate"), 2, {
    Glaze: "Sage Speckle",
    Size: "Set of four",
  }),
  createLine(productById(store, "home-turned-oak-planter"), 1, {
    Size: "Small, Ø 10 cm",
  }),
]

/*
 * A row that is replaced (by its "removed" stand-in, or back again) fades
 * in where it stands; the rows below glide to their new place with a
 * layout (transform) animation, so nothing jumps. MotionConfig turns the
 * layout animation off under reduced motion.
 */
const rowMotion = {
  layout: "position" as const,
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: {
    layout: spring.soft,
    opacity: { duration: duration.base, ease: ease.out },
  },
}

function ProductCell({
  line,
  onRemove,
}: {
  line: CartLine
  onRemove: (line: CartLine) => void
}) {
  return (
    <div className="flex gap-4">
      <LineThumb line={line} sizes="72px" className="w-18" />
      <div className="flex min-w-0 flex-col items-start">
        <a
          href="#"
          onClick={preventNavigation}
          className={`${linkClassName} font-medium`}
        >
          {line.product.title}
        </a>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {optionSummary(line)}
        </p>
        <StockNote line={line} />
        <RemoveButton line={line} onRemove={onRemove} className="mt-1" />
      </div>
    </div>
  )
}

function TableCartPage() {
  const cart = useCartPage(initialLines)
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const empty = cart.lines.length === 0

  const undo = () => {
    const id = cart.removed?.id ?? null
    cart.undo()
    refocus(listRef.current, id, titleRef.current)
  }
  const dismiss = () => {
    cart.dismissUndo()
    refocus(listRef.current, null, titleRef.current)
  }

  const removedRow = (row: CartRow) => (
    <RemovedRow line={row.line} onUndo={undo} onDismiss={dismiss} />
  )

  return (
    <div className="min-h-svh bg-background">
      <StoreHeader store={store} count={cart.count} />
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">
        <CartPageTitle count={cart.count} titleRef={titleRef} />
        <CartStatus message={cart.status} />

        <div ref={listRef} data-slot="cart-page">
          {/* From 768px: a real table, so columns are read with their headers. */}
          {cart.rows.length > 0 ? (
            <table
              data-slot="cart-table"
              className="mt-8 hidden w-full border-collapse md:table"
            >
              <caption className="sr-only">Items in your cart</caption>
              <thead>
                <tr className="border-b text-left text-xs tracking-wider text-muted-foreground uppercase">
                  <th scope="col" className="pb-3 font-normal">
                    Product
                  </th>
                  <th scope="col" className="w-32 pb-3 font-normal">
                    Price
                  </th>
                  <th scope="col" className="w-40 pb-3 font-normal">
                    Quantity
                  </th>
                  <th scope="col" className="w-28 pb-3 text-right font-normal">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {cart.rows.map((row) =>
                    row.kind === "removed" ? (
                      <motion.tr
                        key={rowKey(row)}
                        {...rowMotion}
                        className="border-b"
                      >
                        <td colSpan={4} className="py-3">
                          {removedRow(row)}
                        </td>
                      </motion.tr>
                    ) : (
                      <motion.tr
                        key={rowKey(row)}
                        {...rowMotion}
                        data-slot="cart-line"
                        className="border-b align-top"
                      >
                        <td className="py-5 pr-6">
                          <ProductCell line={row.line} onRemove={cart.remove} />
                        </td>
                        <td className="py-5 pr-4 text-sm">
                          <Price
                            price={row.line.product.price}
                            compareAtPrice={row.line.product.compareAtPrice}
                          />
                        </td>
                        <td className="py-4 pr-4">
                          <QuantityStepper
                            line={row.line}
                            onChange={(quantity) =>
                              cart.changeQuantity(row.line, quantity)
                            }
                          />
                        </td>
                        <td className="py-5 text-right font-medium tabular-nums">
                          {formatMoney(
                            row.line.product.price * row.line.quantity
                          )}
                        </td>
                      </motion.tr>
                    )
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          ) : null}

          {/* Below 768px: one column, read top to bottom, line total last. */}
          {cart.rows.length > 0 ? (
            <ul
              data-slot="cart-lines"
              className="mt-6 divide-y border-y md:hidden"
            >
              <AnimatePresence initial={false}>
                {cart.rows.map((row) => (
                  <motion.li
                    key={rowKey(row)}
                    {...rowMotion}
                    data-slot={row.kind === "line" ? "cart-line" : undefined}
                    className="py-4"
                  >
                    {row.kind === "removed" ? (
                      removedRow(row)
                    ) : (
                      <div className="flex gap-4">
                        <LineThumb
                          line={row.line}
                          sizes="88px"
                          className="w-22"
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <a
                              href="#"
                              onClick={preventNavigation}
                              className={`${linkClassName} text-sm font-medium`}
                            >
                              {row.line.product.title}
                            </a>
                            <span className="text-sm font-medium tabular-nums">
                              {formatMoney(
                                row.line.product.price * row.line.quantity
                              )}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {optionSummary(row.line)}
                          </p>
                          <Price
                            price={row.line.product.price}
                            compareAtPrice={row.line.product.compareAtPrice}
                            className="text-xs text-muted-foreground"
                          />
                          <StockNote line={row.line} />
                          <div className="mt-3 flex items-center justify-between gap-3">
                            <QuantityStepper
                              line={row.line}
                              size="touch"
                              onChange={(quantity) =>
                                cart.changeQuantity(row.line, quantity)
                              }
                            />
                            <RemoveButton
                              line={row.line}
                              onRemove={cart.remove}
                              className="h-11 px-1"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          ) : null}
        </div>

        {empty ? (
          <EmptyCartPage store={store} />
        ) : (
          <motion.div
            layout="position"
            transition={{ layout: spring.soft }}
            className="mt-8 flex flex-col gap-6 md:flex-row md:items-start md:justify-between"
          >
            <PreviewHint className="mx-0 hidden md:block">
              Change a quantity, remove a line, then undo it.
            </PreviewHint>
            <section
              data-slot="cart-summary"
              aria-label="Order summary"
              className="w-full md:max-w-sm"
            >
              <dl className="flex flex-col gap-2">
                <SummaryRow
                  label="Subtotal"
                  value={formatMoney(cart.subtotal)}
                  strong
                />
              </dl>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Taxes and shipping are calculated at checkout.
              </p>
              <CheckoutLink className="mt-5" />
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Free shipping over $250. Returns accepted within 30 days.
              </p>
            </section>
            <PreviewHint className="md:hidden">
              Change a quantity, remove a line, then undo it.
            </PreviewHint>
          </motion.div>
        )}
      </main>
    </div>
  )
}

export default function Preview() {
  return <TableCartPage />
}
