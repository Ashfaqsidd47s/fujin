import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "quick-order-list",
  name: "Quick order list",
  category: "collection",
  summary:
    "A table of every variant with quantity fields, for wholesale and repeat buyers.",
  guidance: [
    "Every quantity field is named for its exact variant ('Quantity of Huila Pink Bourbon, 1 kg · Filter'), so a screen reader never hears a column of identical 'Quantity' fields.",
    "Live stock sits next to each field and caps it: typing more than is available stops at the limit and says so, instead of failing at checkout.",
    "Unavailable variants keep their place in the grid, clearly marked, so columns and rows never shift between products.",
    "A running total stays pinned to the bottom of the window with the one button that commits the order; it updates on every keystroke.",
    "The commit button never becomes disabled (that would drop focus); when nothing can be added yet it is aria-disabled and points at the sentence explaining why.",
    "After adding, quantities clear, the button confirms in place, the header count updates and one polite announcement says what went in.",
  ],
  variants: [
    {
      id: "variant-table",
      name: "Variant table",
      description:
        "One row per variant under a small product heading: size and grind, live stock ('Only 9 left'), price with a per-100 g unit price, a stepper and the line total. A sticky bar keeps the item count, subtotal and distance to free delivery beside 'Add all to cart'. On phones each row becomes a two-line card with the stepper on the right. Choose it for repeat and trade buyers of consumables, such as coffee, where one product comes in many packs and grinds.",
      motion:
        "Totals and the header count roll to their new value (250ms, ease-out). A row with a quantity takes a faint tint. 'Add all to cart' swaps its label for a tick and 'Added to cart' (150ms) for two seconds. Reduced motion: numbers change in place without rolling.",
      references: [
        {
          theme: "Keystone",
          by: "Brickspace Lab",
          url: "https://themes.shopify.com/themes/keystone",
          note: "featured_table: one row per variant with thumbnail, live stock, unit price and a quantity input",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "quick-order-list section",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "quick-order-list and bulk-quick-order-list sections for B2B ordering",
        },
      ],
      height: 720,
    },
    {
      id: "matrix",
      name: "Size and colour matrix",
      description:
        "A wholesale line sheet: each style shows its photo, wholesale price and RRP over a grid of colours by sizes, with stock under every cell, row totals and a '+1 each' size-run button. A per-style minimum is explained as the buyer goes, and the sticky bar names the style that still needs pieces. Choose it for wholesale apparel and footwear, where buyers order a spread of sizes in several colours at once.",
      motion:
        "Totals roll to their new value (250ms, ease-out) as cells change. 'Add to order' swaps its label for a tick and 'Added to order' (150ms). Nothing else moves: in a dense grid of fields, stillness is what keeps typing fast. Reduced motion: numbers change in place.",
      references: [
        {
          theme: "Keystone",
          by: "Brickspace Lab",
          url: "https://themes.shopify.com/themes/keystone",
          note: "built for wholesale and B2B storefronts; quantity inputs with live stock per variant",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "bulk-quick-order-list: a B2B bulk ordering table",
        },
      ],
      height: 720,
    },
  ],
}
