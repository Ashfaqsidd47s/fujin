import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "cart-drawer",
  name: "Cart drawer",
  category: "cart",
  summary:
    "The slide-out cart: line items, quantities, totals and checkout without a page load.",
  guidance: [
    "Open from a real action (Add to cart or the bag icon), never on page load. Focus moves into the drawer, is trapped there, and returns to whatever opened it.",
    'Totals are announced politely after every change, naming what changed: "Lip Balm, quantity 2. 4 items, subtotal $146." Opening the drawer reads the summary once, through its description.',
    "Quantities never go below one with the stepper; removing is its own labelled button. When a row goes, focus moves to the next row's Remove, or to the drawer title if nothing is left.",
    "The subtotal and checkout are pinned below the scrolling list, so they are visible however many lines there are.",
    "A removed line fades, then closes its height, so the rows below slide up instead of jumping. Under reduced motion the panel and rows change instantly.",
    "Emptying the bag leaves somewhere to go: collection links and a Continue shopping button, not a dead end.",
  ],
  variants: [
    {
      id: "classic",
      name: "Classic drawer",
      description:
        "The dependable default: a right-hand panel with line items, a stepper per line, an order note tucked behind a disclosure, the subtotal and one checkout button pinned to the bottom. Emptying it leaves collection tiles to start again from. Choose it when the cart only needs to confirm and total, with nothing to sell.",
      motion:
        "Add to cart slides the panel in from the right (400ms, ease-out-quint) over a fading scrim; it leaves in 250ms with ease-in-quart. The line just added is tinted, and the tint fades over 1.2s once the panel has landed. A removed line fades out (150ms, ease-in), then its height closes (250ms, ease-in-out) so the lines below slide up. The note opens with a height disclosure (250ms) and its chevron turns. The header count pops in at its new value (250ms, ease-out). Reduced motion: the panel appears in place and removals are instant.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "right-hand cart drawer with trapped focus that returns to the trigger, Escape and scrim to close",
        },
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "line items that animate out when removed (cartItemRemoved)",
        },
        {
          theme: "Hyper (Ceramide preset)",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "order note inside the drawer and collection cards in the empty state",
        },
      ],
      height: 800,
    },
    {
      id: "rewards",
      name: "Rewards drawer",
      description:
        "A drawer that sells the next step: one track with two rewards on it (free shipping at $75, a free gift at $150), a sentence that says exactly how far away the next one is, and a rail of products that close the gap. The gift line adds and removes itself as the subtotal crosses the threshold. Choose it for stores with a rewards ladder and a low average order value.",
      motion:
        "The panel slides in from the right (400ms, ease-out-quint) and out in 250ms (ease-in-quart). The track fills with a scaleX transform (500ms, ease-out-quint), never by animating width; a reached marker swaps its icon for a tick with a scale-and-fade (250ms). The gift line opens and closes its height (250ms, ease-out). The rail scrolls natively with arrow buttons. Reduced motion: the fill, the gift line and the panel change instantly.",
      references: [
        {
          theme: "Wonder",
          url: "https://themes.shopify.com/themes/wonder",
          note: "tiered discount meter in the cart (discount-progress-bar), not only a free-shipping bar",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "free-shipping goal and product recommendations inside the cart drawer",
        },
        {
          theme: "Whisk",
          note: "a slider of best-seller mini cards with add buttons inside the drawer",
        },
      ],
      height: 800,
    },
    {
      id: "two-panel",
      name: "Two-panel drawer",
      description:
        "On wide screens the drawer doubles in width: the cart keeps its usual place at the screen edge and a second panel of pieces that suit the bag opens beside it, each with a one-tap add that drops the piece straight into the list. Below 1024px it folds back to a single column with the pairings after the lines. Choose it for considered, higher-priced catalogues where styling advice sells, such as furniture and interiors.",
      motion:
        "The whole drawer slides in from the right (400ms, ease-out-quint) and out in 250ms (ease-in-quart). Once it is moving, the pairing rows fade in and drift 12px from the left, 50ms apart, starting at 250ms, so the eye lands on the cart first. An added pairing opens its row in the list (250ms height, then a fade) and is tinted briefly. Reduced motion: no drift or slide; the rows simply fade.",
      references: [
        {
          theme: "Symmetry",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/symmetry",
          note: "cross-sell inside the cart (cc-cart-cross-sell); the side-by-side panel layout is our own",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "product recommendations rendered inside the cart drawer",
        },
        {
          theme: "Reformation",
          url: "https://themes.shopify.com/themes/reformation",
          note: "a cart side panel that carries more than the cart (side-panel-content-tabs)",
        },
      ],
      height: 800,
    },
    {
      id: "mobile-sheet",
      name: "Mobile bottom sheet",
      description:
        "Built for the thumb: the bag rises from the bottom as a near full-height sheet, every control is at least 44px, and the subtotal and checkout button are pinned to the bottom edge so they never scroll away. On larger screens it becomes a centred sheet of the same shape. Choose it for mobile-heavy stores with repeat, multi-item baskets such as coffee and pantry.",
      motion:
        "The sheet rises from below (400ms, ease-out-quint) and drops back in 250ms (ease-in-quart). Removing a line fades it, then closes the gap (250ms) while the pinned footer stays still. Reduced motion: the sheet appears in place and rows are removed instantly.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "modal drawer with an expo-out entrance and a quicker standard-curve exit",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "focus moved into the cart on open, trapped, and returned to the trigger; scroll locked behind",
        },
      ],
      height: 800,
      viewport: "mobile",
    },
  ],
}
