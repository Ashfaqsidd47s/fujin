import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "stock-and-delivery",
  name: "Stock and delivery",
  category: "product",
  summary: "How many are left, when it arrives and where it can be collected.",
  guidance: [
    "Every figure is real: stock comes from the chosen variant, dates from the store's own clock and its published cut-off. Nothing restarts for a new visitor and nothing is invented to hurry people.",
    "The message follows the selection: it changes in place, in space reserved for it, and is read out politely when the shopper changes a variant.",
    'Scarcity is stated plainly and only below a fixed threshold. Above it, "In stock" is the whole message.',
    "Anything that depends on the time appears only once the shopper's browser knows it, in space held for it, so a cached page never shows a date that is already wrong.",
    "Details that need room, such as other shops and their hours, open in a drawer from the line that mentions them, and focus returns to that line.",
    "Nothing moves continuously: no ticking seconds, flipping digits or endless pulses.",
  ],
  variants: [
    {
      id: "stock-meter",
      name: "Stock meter",
      description:
        'A stock line and a short meter driven by the chosen variant\'s real count: "In stock" when there are plenty, the number when there are twenty or fewer, "Only 4 left" at five or fewer, and a disabled button when a combination is gone. Choose it for products whose variants run out unevenly, such as switches and layouts.',
      motion:
        "Changing a variant slides the old message up and the new one in (150ms, ease-out) and rescales the bar from its left edge (400ms, ease-in-out). When stock turns low the dot pulses three times and stops. Reduced motion: no pulse, and the bar and message change at once.",
      references: [
        {
          theme: "Reformation",
          by: "Fuel Themes",
          url: "https://themes.shopify.com/themes/reformation",
          note: "a stock-level bar with a pulsing dot (here it pulses three times and stops)",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "an inventory pulse on the product page",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "a product inventory block that updates with the variant",
        },
      ],
      height: 560,
    },
    {
      id: "delivery-countdown",
      name: "Delivery countdown",
      description:
        "\"Order within 2 h 13 min for delivery by Thursday, December 3\", worked out from the roastery's own clock and its daily 1 pm cut-off, skipping weekends, with the cut-off also shown in the shopper's time when they are elsewhere. Two delivery speeds show their own arrival dates and choosing one updates the sentence. After the cut-off it says when the parcel will leave instead of counting. For anything dispatched daily where speed sells: coffee, gifts, replacements.",
      motion:
        "None while counting: the minutes simply change, once a minute, with no ticking seconds or flipping digits. Choosing another speed replaces the sentence with a 4px rise and fade (150ms, ease-out). Reduced motion: the sentence swaps with a fade only.",
      references: [
        {
          theme: "Flux",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux",
          note: "a delivery estimator in the buy box",
        },
        {
          theme: "Xtra",
          by: "Someone You Know",
          url: "https://themes.shopify.com/themes/xtra",
          note: "delivery promises such as next-day delivery shown with the product",
        },
        {
          theme: "Blaze",
          by: "Almost Perfect Studio",
          url: "https://themes.shopify.com/themes/blaze",
          note: "tagged for shipping and delivery information. No theme in the research ships a working cut-off countdown; that logic is built from first principles",
        },
      ],
      height: 560,
    },
    {
      id: "pickup",
      name: "Pickup",
      description:
        "A line under the button saying whether the chosen shade can be collected from the shopper's shop today. It opens a drawer of every shop with its stock for that shade, whether it is open right now on the shop's clock, the week's hours and the address; any shop can become the shopper's own. For stores with shops, and for bulky or urgent things people would rather collect.",
      motion:
        "Changing the shade or the shop replaces the line with a 4px rise and fade (150ms, ease-out). The drawer slides in from the right on desktop and up from the bottom on phones (300ms in, ease-out; 200ms out, ease-in); the hours chevron turns 180° (200ms). Reduced motion: the drawer appears at once and the line swaps with a fade.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "local pickup status on the product page, with a drawer of locations",
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: "pickup availability with a preview below the buy box",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "pickup availability with a preview",
        },
        {
          theme: "Foodie",
          by: "We are Underground",
          url: "https://themes.shopify.com/themes/foodie",
          note: "store availability inside its quick-shop drawer",
        },
      ],
      height: 560,
    },
    {
      id: "preorder",
      name: "Pre-order",
      description:
        "An expected dispatch date, how many pieces of this run are unclaimed, and the run's production stages on a line (woven, cut, sewing now, finishing, dispatch), with the payment and cancellation terms beside the button. A row on wide screens, a vertical timeline on phones. For made-to-order and small-batch goods, where seeing the work in progress makes the wait feel real.",
      motion:
        'The progress line fills from the left (top on phones) to the current stage once, when it first comes into view (700ms, ease-out); nothing loops or pulses. The button\'s label rises and fades through "Adding" to "Pre-ordered" (150ms, ease-out). Reduced motion: the line is drawn at its value from the start.',
      references: [
        {
          theme: "Flux",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux",
          note: "a pre-order information block in the buy box",
        },
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "tagged for pre-orders. The production line has no theme precedent in the research",
        },
      ],
      height: 560,
    },
  ],
}
