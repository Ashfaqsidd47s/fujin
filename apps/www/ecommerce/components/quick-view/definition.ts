import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "quick-view",
  name: "Quick view",
  category: "collection",
  summary:
    "Choosing a variant and adding to the cart without leaving the collection.",
  guidance: [
    "The trigger is a visible button on every tile, never a hover-only overlay, and it names the product for screen readers ('Quick view, Hale Belted Wrap Coat').",
    "Focus moves into the overlay when it opens, is trapped while it is open, and returns to the exact trigger on Escape, the close button or an outside click.",
    "Options are native radio groups: arrow keys move within a group, the legend reads back the current choice, and sold-out values stay listed, struck through and disabled.",
    "Adding confirms inside the overlay, where focus already is: the button turns into a tick and 'Added to bag', and a reserved status line says what went in and the new bag total.",
    "The overlay never opens on its own and never steals focus on page load; nothing in it auto-advances.",
    "Every quick view links to the full product page, because it is a shortcut, not a replacement for size guides, reviews and delivery details.",
  ],
  variants: [
    {
      id: "modal",
      name: "Two-column modal",
      description:
        "A centred dialog with the gallery on the left and title, price, description, options, quantity and add to bag on the right. The most complete quick view, for considered purchases such as apparel and accessories where shoppers want the description and every option before committing. On a phone it stacks into one scrolling column.",
      motion:
        "The backdrop fades in and the dialog fades while scaling from 95% (150ms, ease-out); it leaves the same way. Thumbnails and colour choices cross-fade the photograph (250ms, ease-out). Adding swaps the bag icon for a tick (150ms) and the header count rolls up (250ms). Reduced motion: no scale; the dialog and photographs change without movement.",
      references: [
        {
          theme: "Toyo",
          url: "https://themes.shopify.com/themes/toyo",
          note: "quick-add modal opened from product cards",
        },
        {
          theme: "Zenith",
          url: "https://themes.shopify.com/themes/zenith",
          note: "quick-view modal with a portrait media ratio",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          note: "quick-add modal; focus moves in on open and back to the trigger",
        },
      ],
      height: 780,
    },
    {
      id: "drawer",
      name: "Side drawer",
      description:
        "The same content in a drawer from the right, with a peeking photo strip, the full description and features, and an add bar pinned to the bottom. The grid stays visible beside it, so shoppers keep their place in long collections; it suits furniture and homeware, where the details run long and the add button must stay in reach.",
      motion:
        "The drawer slides in from the right edge (300ms, ease-out) over a fading backdrop and leaves faster (200ms, ease-in). The photo strip scrolls natively, and the arrows and colour choices scroll it smoothly to a photograph. Adding swaps the bag icon for a tick (150ms) and the header count rolls up. Reduced motion: the drawer appears and disappears without sliding, and the strip jumps.",
      references: [
        {
          theme: "Exhibit",
          by: "Switch",
          url: "https://themes.shopify.com/themes/exhibit",
          note: "quick-view drawer (quickviewdrawer)",
        },
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "quick-view mode configurable as drawer or modal",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "drawer focus trapped and returned to the trigger on close",
        },
      ],
      height: 780,
    },
    {
      id: "bottom-sheet",
      name: "Bottom sheet",
      description:
        "A phone-first sheet that rises from the bottom with only what choosing needs: a small photograph, name and price at the top, 44px option pills in the middle, and quantity and add to bag at the bottom under the thumb. Choose it for mobile-heavy stores with several options per product, such as coffee by size and grind; on wide screens it stays a centred sheet.",
      motion:
        "The sheet slides up from the bottom edge (300ms, ease-out) over a fading backdrop and drops away faster (200ms, ease-in). Choosing a colour cross-fades the thumbnail (250ms). Adding swaps the bag icon for a tick (150ms) and the header count rolls up. There is no drag-to-dismiss, so the close button, Escape and the backdrop all close it. Reduced motion: the sheet appears without sliding.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          note: "quick-add control always visible on touch, so options are one tap from the card",
        },
        {
          theme: "Toyo",
          url: "https://themes.shopify.com/themes/toyo",
          note: "quick-add overlay for choosing options from the grid; here moved to the bottom edge for thumbs",
        },
      ],
      height: 780,
      viewport: "mobile",
    },
    {
      id: "popover",
      name: "Anchored popover",
      description:
        "A small panel that opens from the tile's Quick add button with just the options and an add button: no gallery, no description. The lightest quick view, for products where the photograph on the card already says enough and only a size or shade is missing, such as skin care, candles or basics. Sold-out products show a disabled 'Sold out' button instead of a trigger.",
      motion:
        "The panel scales from 95% and fades in from the side of its button (200ms, ease-out) and leaves faster (150ms, ease-in). Adding swaps the bag icon for a tick (150ms) and the header count rolls up. Escape, the close button or a click outside closes it and returns focus to the button. Reduced motion: the panel fades without scaling.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "quantity-popover: a small popover opened from a card's quick-add control",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          note: "quick-add from the card, visible on touch",
        },
      ],
      height: 780,
    },
  ],
}
