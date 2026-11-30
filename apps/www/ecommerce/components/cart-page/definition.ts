import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "cart-page",
  name: "Cart page",
  category: "cart",
  summary: "The full-page cart: editable line items beside an order summary.",
  guidance: [
    'Every change is announced politely in one sentence that names what changed and the new totals: "Merino Throw, quantity 2. 6 items, subtotal $671."',
    "Removing a line is undoable: a slim row with Undo takes its place and receives focus. Undo restores the line where it was and returns focus to it.",
    "Quantities never go below one with the stepper and never above the stock; removing is its own labelled button, and low stock is stated plainly only when it is real.",
    "Rows never jump: the rows and summary below a change glide to their new place with a layout (transform) animation, and do not move at all under reduced motion.",
    "Checkout is always within reach: a summary beside the lines on wide screens, and on phones either directly under the lines or pinned to the bottom until the summary arrives.",
    "An emptied cart offers collections to start again from, and focus moves to the page title rather than being lost.",
  ],
  variants: [
    {
      id: "table",
      name: "Classic table",
      description:
        "A real table of lines (product, unit price, quantity, line total) with the subtotal and checkout below it on the right, as in Dawn. Columns make prices easy to compare and are read with their headers by screen readers; below 768px the table becomes a one-column list with 44px steppers. A removed line leaves a slim row with Undo in its place. Choose it for catalogues where shoppers buy several items and check the arithmetic, such as homeware and ceramics.",
      motion:
        'Removing a line swaps it for its "removed" row, which fades in (250ms, ease-out) where the line stood; the rows and summary below glide to their new place with a soft spring on transform (layout animation), never by animating height. Undo reverses it. Reduced motion: rows change in place with a fade and nothing glides.',
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "cart page as main-cart-items (a table of lines) with main-cart-footer (subtotal, tax note and checkout) below",
        },
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "cart line items that animate when removed (cart-items-fade)",
        },
      ],
      height: 800,
    },
    {
      id: "cards",
      name: "Cards and sticky summary",
      description:
        "Each line is a card with a large photograph, its product type, a serif title and every chosen option spelled out, beside an order summary (subtotal, shipping, tax, total, checkout and the store's promises) that stays in view while the cards scroll. On phones the summary follows the cards and a slim total-and-checkout bar waits at the bottom until the summary arrives. Choose it for fashion and other image-led catalogues with few, considered items per order.",
      motion:
        'The summary is sticky (no animation). Removing a card swaps it for a "removed" row that fades in (250ms, ease-out) while the cards below glide up on a soft spring (layout transform). On phones the bottom bar slides away (200ms, ease-in-quart) when the summary scrolls into view and back up (300ms, ease-out-quint) when it leaves. Reduced motion: no glide or slide; rows fade and the bar appears and disappears in place.',
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "cart page split into line items and a cart footer with subtotal and checkout",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "a bottom bar that slides up with translateY and is driven by an IntersectionObserver (its sticky add-to-cart); used here for checkout",
        },
      ],
      height: 800,
    },
    {
      id: "editable",
      name: "Editable lines and shipping estimator",
      description:
        "Each line carries its own option selects, so a shopper changes size or grind without going back to the product page; prices follow the size, and choosing a variant that is already in the cart combines the two lines instead of leaving duplicates. Beside the lines, a shipping estimator takes country, state and ZIP, validates the format, and returns the real options as a choice that feeds the total. Choose it for consumables bought in several sizes or preparations, such as coffee, and for stores whose shipping cost decides the order.",
      motion:
        "A changed line total fades in at its new value (150ms). When two lines combine, the edited one leaves, the rows below glide up on a soft spring (layout transform) and the line it joined is tinted, the tint fading over 1.2s. Rates rise 6px and fade in under the form (250ms, ease-out) and fade out when the address changes. Reduced motion: values and rates swap in place, nothing glides or rises.",
      references: [
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "cart-shipping-calculator: country, province and ZIP in the cart",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "calculate-shipping estimator with country and province selects inside the cart",
        },
        {
          theme: "Vetro",
          by: "The4",
          url: "https://themes.shopify.com/themes/vetro",
          note: "shipping calculator alongside the order note and discount code in the cart",
        },
      ],
      height: 800,
    },
  ],
}
