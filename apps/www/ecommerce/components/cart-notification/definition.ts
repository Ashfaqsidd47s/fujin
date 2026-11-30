import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "cart-notification",
  name: "Cart notification",
  category: "cart",
  summary:
    "Lightweight confirmation that something was added, for stores that keep shoppers browsing.",
  guidance: [
    "Say what was added, with its photo, chosen options and price, so a wrong size is caught now rather than at checkout.",
    "Always offer the next step and the way back: the bag, checkout, and a plain way to carry on browsing.",
    "Anything that dismisses itself stays at least five seconds, holds while it is hovered or focused, and has a close button; nothing important lives only in a timed message.",
    "Confirmations are announced politely and never steal focus from a shopper who is still choosing; overlays that do take focus give it back to Add to cart when they close.",
    "Recommendations inside a confirmation ask for a size before adding; they never guess one.",
    "Motion explains where the message came from, from the bag icon or the bottom edge, and drops to a fade under reduced motion.",
  ],
  variants: [
    {
      id: "header-popover",
      name: "Header popover",
      description:
        "A compact panel drops from the bag icon with the item just added, View bag and Checkout. The page stays visible and usable around it, so it suits stores whose shoppers usually add one thing at a time and keep reading the product page. Closes on Escape, a click outside, the close button or Continue shopping.",
      motion:
        "Drops 8px from under the bag icon and fades in (250ms, ease-out-quint); leaves in 150ms (ease-in-quart). The bag count pops to its new value (250ms). Reduced motion: a 250ms fade, no movement.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "cart-notification: a panel under the header showing the added product with View cart and Checkout",
        },
        {
          theme: "Whisk",
          note: "cart notification popover used instead of a drawer",
        },
        {
          theme: "Zenith",
          note: "cart-notification-item: the added line shown in the confirmation",
        },
        {
          theme: "Blum",
          url: "https://themes.shopify.com/themes/blum",
          note: "a drop-down confirmation on mobile as an alternative to opening the drawer",
        },
      ],
      height: 640,
    },
    {
      id: "toast",
      name: "Undo toast",
      description:
        "Quick add from a collection grid confirms with a small message at the bottom: thumbnail, what was added, and Undo, which takes that one unit back and confirms the change in place. Several adds stack, up to three. Choose it for grids with quick add and baskets built from many small items, where a drawer opening on every add would get in the way.",
      motion:
        "Each message rises 16px and fades in (250ms, ease-out-quint) and fades out in 150ms (ease-in-quart). It stays 6 seconds (5 after Undo), and every timer holds while the stack is hovered or holds focus. It can also be swiped down or right, but the close button is always there. Reduced motion: fade only.",
      references: [
        {
          theme: "Combine",
          note: 'a stacked "added to cart" mini popup that hides itself after 6 seconds',
        },
        {
          theme: "Shine",
          url: "https://themes.shopify.com/themes/shine",
          note: 'an "added to cart" toast instead of opening the drawer',
        },
      ],
      height: 640,
    },
    {
      id: "dialog-with-recs",
      name: "Dialog with pairings",
      description:
        'A centred "Added to your bag" dialog that confirms the item, then offers two pieces that wear well with it, each with its own size select and Add button, before View bag and Checkout. Choose it when cross-selling matters more than speed, such as apparel with obvious outfit pairings; it interrupts more than the other two, so do not use it for quick add from a grid.',
      motion:
        "The dialog scales up from 95% and fades in over a dimmed page (250ms, ease-out-quint) and closes in 150ms (ease-in-quart). An added pairing's button swaps to a tick without moving. Reduced motion: the dialog appears in place.",
      references: [
        {
          theme: "Symmetry",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/symmetry",
          note: "cross-sell offered at the point of adding to cart (cc-cart-cross-sell); the dialog form is our own",
        },
        {
          theme: "Whisk",
          note: "small product cards with their own add buttons offered alongside the cart",
        },
      ],
      height: 640,
    },
  ],
}
