import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "cart-extras",
  name: "Cart extras",
  category: "cart",
  summary: "Gift wrap, order notes and discount codes.",
  guidance: [
    "Every extra is optional and starts off or empty. Nothing that costs money is ever pre-selected.",
    "Say what the shopper gets before they choose it: the price, what is included, and anything that changes (prices left off the packing slip).",
    "Never discard what was typed. Hiding a field keeps its text, an error keeps the entered code, and a character limit is shown and explained rather than enforced by cutting text or blocking paste.",
    "Every change that moves the total shows up as its own row in the totals and is announced politely with the new total.",
    "Errors appear under the field they belong to, are read out once, and move focus back to the field so it can be corrected.",
    "Fields open and close with a height disclosure of 250ms or less; under reduced motion they appear in place.",
  ],
  variants: [
    {
      id: "gift-wrap",
      name: "Gift wrap",
      description:
        "A switch with its price and a plain description (undyed cotton, a hand-tied ribbon, and prices left off the packing slip). Switching it on opens a gift message with a character count and an optional From field, and adds a Gift wrap row to the totals. Switching it off keeps the message, in case the shopper changes their mind. Choose it for giftable catalogues such as jewellery and knitwear.",
      motion:
        "The switch thumb slides (Fujin Switch). The message fields open their height and fade in (250ms, ease-out) and close in 250ms with ease-in; the Gift wrap row in the totals opens and closes the same way. Reduced motion: fields and rows appear in place.",
      references: [
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: 'cart-gift-wrapping: "Includes gift wrap and ribbon. Also hides the product\'s prices", with a separate gift note',
        },
        {
          theme: "Sleek",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/sleek",
          note: "gift-wrapping and gift-note blocks in the cart drawer",
        },
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "gift-wrapping offered in the cart",
        },
      ],
      height: 520,
    },
    {
      id: "order-note",
      name: "Order note",
      description:
        'A collapsed row ("Add a note to your order") that opens to a textarea with a character count and saves itself when the shopper pauses or leaves the field, saying Saving… then Saved with a tick. Closed again, the row shows the saved note, so it can be checked without opening it. Choose it when notes are common but not central, such as delivery instructions for a food order.',
      motion:
        "The panel opens its height (250ms, ease-out-quint) and the chevron turns 180°. The save state crossfades (150ms) and the tick draws along its path (250ms, ease-out). Reduced motion: the panel opens instantly and the tick appears drawn.",
      references: [
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "the order note kept behind its own control in the cart (cart-note-dialog)",
        },
        {
          theme: "Hyper (Ceramide preset)",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "the order note as a sub-panel inside the cart (cart-addon-modal)",
        },
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "an order note in its own panel in the cart footer (cart-footer-modal)",
        },
      ],
      height: 520,
    },
    {
      id: "discount-code",
      name: "Discount code",
      description:
        "A labelled field with Apply. Applying shows a short busy state on the button, then either a removable chip (the code and its percentage) with a Discount row in the totals, or an inline error that keeps the code in the field: unknown, expired, empty, already applied, or a second code. The demo accepts HALVARD10 for 10% off; WELCOME5 is an expired code. Choose it for any store that runs codes; keep it out of the way for stores that don't.",
      motion:
        "Apply shows the button's spinner for the length of the request (600ms here). The chip's row opens its height (250ms, ease-out) while the chip settles from 92% scale; the Discount row in the totals opens the same way. Removing reverses both. Reduced motion: no scale, rows appear in place.",
      references: [
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "a discount field and a discount banner in the cart drawer (cart-discount-field, cart-discount-banner)",
        },
        {
          theme: "Vetro",
          by: "The4",
          url: "https://themes.shopify.com/themes/vetro",
          note: "discount code in the cart beside the order note and shipping calculator",
        },
        {
          theme: "Seventh",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/seventh",
          note: "cart-discounts listed in the cart",
        },
      ],
      height: 520,
    },
  ],
}
