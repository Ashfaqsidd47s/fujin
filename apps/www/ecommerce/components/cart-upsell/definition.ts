import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "cart-upsell",
  name: "Cart upsell",
  category: "cart",
  summary: "Recommendations and add-ons offered inside the cart.",
  guidance: [
    "Offer what belongs with this bag and can be bought now: no sold-out pieces, no items already in the bag, and say why a suggestion fits.",
    "One tap adds the exact variant shown, without leaving the cart. The new line appears in the lines above, is briefly tinted, and the change is announced with the new subtotal.",
    "Paid add-ons start switched off and show their price before they are chosen; each one chosen becomes its own row in the totals.",
    "Upsells sit below the lines and above the totals, never between the shopper and Checkout, and never in a popup.",
    "Every control works without a pointer: rail arrows beside native scrolling, buttons for adding, switches for add-ons, and focus moves to a sensible neighbour when the pressed control leaves.",
  ],
  variants: [
    {
      id: "rail",
      name: "Recommendation rail",
      description:
        "A compact, horizontally scrolling rail of landscape mini cards between the lines and the totals: photo, name, price and a round add button. The second card is always cut off by the edge, which invites a scroll; arrow buttons page through for mouse and keyboard users. Choose it when there are many sensible add-ons at low prices, such as pantry items next to coffee.",
      motion:
        "The rail scrolls natively with snap points; the arrows scroll by one view smoothly. An add turns its button into a filled tick (scale-and-fade, 150ms) for 1.6s, while the new line opens its height in the cart (250ms, ease-out) and is tinted, the tint fading over 1.2s. Reduced motion: the arrows jump, the line appears without opening, and the tick swaps with a fade.",
      references: [
        {
          theme: "Whisk",
          by: "Coquelicot",
          url: "https://themes.shopify.com/themes/whisk",
          note: "a slider of best-seller mini cards with add buttons inside the cart drawer",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "product recommendations rendered inside the cart drawer (cart-drawer-products-recommendation)",
        },
        {
          theme: "Symmetry",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/symmetry",
          note: "cross-sell inside the cart (cc-cart-cross-sell)",
        },
      ],
      height: 560,
    },
    {
      id: "one-tap-list",
      name: "One-tap list",
      description:
        'Three short rows under the lines, each with the exact variant it will add ("Rich Night Cream · 50 ml"), one line on why it belongs with this bag, the price and an Add button. A tap adds it without leaving the cart; the row then leaves the list and the next suggestion takes its place. Removing the piece from the bag brings the suggestion back. Choose it for routines and regimens where a few specific companions make sense, such as skin care.',
      motion:
        "On Add the row fades (150ms, ease-in) and closes its height (250ms, ease-in-out) while the new line opens in the bag above (250ms, ease-out) and is tinted briefly; the next suggestion opens in at the bottom the same way. The button dips to 97% while pressed. Reduced motion: rows appear and disappear in place, with no press scale.",
      references: [
        {
          theme: "Seventh",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/seventh",
          note: "recommendations rendered inside the cart (cart-recommendations)",
        },
        {
          theme: "Paper",
          by: "Brickspace Lab",
          url: "https://themes.shopify.com/themes/paper",
          note: "a short list of upsell items (gift card, pin pack, sticker pack) inside the cart",
        },
      ],
      height: 560,
    },
    {
      id: "add-ons",
      name: "Add-on toggles",
      description:
        'Two services rather than products, each a row with an icon, a plain description, its price and a switch: shipping protection (2% of the order, at least $2.50, with a "What\'s covered" panel) and a gift box. Both start off, and each one switched on appears as its own row in the totals. Choose it for fragile or giftable goods, such as ceramics, where the add-on solves a real worry.',
      motion:
        "The switch thumb slides across (Fujin Switch). A chosen add-on's row in the totals opens its height and fades in (250ms, ease-out) and closes the same way when switched off; the row card's border and tint change colour. The coverage panel scales and fades from its link. Reduced motion: totals rows appear in place.",
      references: [
        {
          theme: "Paper",
          by: "Brickspace Lab",
          url: "https://themes.shopify.com/themes/paper",
          note: "a shipping protection add-on ($4) inside the cart drawer",
        },
        {
          theme: "Vetro",
          by: "The4",
          url: "https://themes.shopify.com/themes/vetro",
          note: "shipping protection offered in the cart against damage, loss and theft",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "cart-addon-modal for add-ons such as gift wrap and shipping protection",
        },
      ],
      height: 560,
    },
  ],
}
