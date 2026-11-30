import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "add-to-cart-button",
  name: "Add to cart button",
  category: "product",
  summary: "The moment of commitment and the feedback that confirms it.",
  guidance: [
    "The button never changes size: every state (label, working, done) shares one slot, so nothing beside it moves.",
    "A press while the request is in flight does nothing, and repeated presses replace pending timers rather than stacking them.",
    "Feedback is honest: it starts on the press, follows the request, and confirms only once the item is in the cart.",
    "The header count changes when the item lands, and a polite live region says what was added and the new total.",
    "Focus is never dropped: when a control turns into another one, focus moves to its natural successor.",
    "Under reduced motion the outcome is identical and only the movement goes: no flight, no sweep, no drawing.",
  ],
  variants: [
    {
      id: "check-morph",
      name: "Check morph",
      description:
        'The label lifts away for a spinner, and the spinner gives way to a tick that draws itself with "Added". It holds for 800ms after the drawing ends, then the label returns. The quiet default for a product page: it confirms without sending the shopper anywhere.',
      motion:
        "Press: the label exits upward (150ms, ease-in) as the spinner rises in (150ms, ease-out). On success the circle draws (250ms, ease-out) and the tick follows 150ms later, then the state resets 800ms after the drawing finishes. Press feedback is a 0.98 scale. Reduced motion: faces crossfade, the tick appears fully drawn, no press scale.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "label-to-check sequence; the added state resets 800ms after the animation ends and earlier timeouts are cleared",
        },
        {
          theme: "Symmetry",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/symmetry",
          note: "the add-to-cart button turns into a tick (atc-tick-activated)",
        },
        {
          theme: "Vetro",
          note: "add-to-cart tick animation",
        },
      ],
      height: 520,
    },
    {
      id: "fly-to-cart",
      name: "Fly to cart",
      description:
        'A copy of the product photo travels on a curve to the bag, which nudges as the count changes. It answers "where did it go?" on listing pages and quick-add grids, where there is no cart drawer to open. Several can be in the air at once; each counts when it lands.',
      motion:
        "600ms. x eases in (slow start) while y eases out (fast start), so the path rises and then sweeps across; scale runs on its own ease-in-out down to the icon's size and the copy fades over the last quarter. On landing the bag nudges to 1.18× and back (250ms) and the badge pops on a snappy spring. Reduced motion: skipped entirely; the count changes at once and is announced.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "fly-to-cart: a fixed copy of the variant image with separate x, y and scale curves, 600ms from the product form",
        },
      ],
      height: 520,
    },
    {
      id: "fill",
      name: "Fill",
      description:
        'An outlined button that fills from left to right for as long as the request takes, then reads "Added to bag". The filled layer is a clipped copy of the label, so the text inverts exactly at the fill\'s edge. Choose it where requests can be slow (bundles, personalised items) and the shopper should see progress rather than a spinner.',
      motion:
        "Press: a clip-path sweep across the button over the request (700ms here, ease-in-out). On success the label changes under the full fill; after 1.6s the fill fades away (250ms, ease-in) and the outline returns. Reduced motion: the fill appears at once, no sweep.",
      references: [
        {
          theme: "Flux",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux",
          note: "an atc-fill keyframe in its add-to-cart animation set",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "button background sweep (features--button-transition), here driven by the request instead of hover",
        },
      ],
      height: 520,
    },
    {
      id: "stepper",
      name: "Stepper",
      description:
        "After the first add the button becomes − n + in the same footprint, as grocery and pantry stores do. Shoppers build a basket without leaving the shelf, the header shows the running total, and stock caps the line with a note. Use it for consumables bought in multiples; it suits poorly anything with options to choose first.",
      motion:
        "Add to stepper: a scale-and-fade swap (0.96 to 1) on a snappy spring while − and + slide 16px out from the centre. The number rolls up when it rises and down when it falls (250ms, ease-out). Reduced motion: the swap and the number change fade without movement.",
      references: [
        {
          theme: "Cornerstone",
          by: "Fluorescent Design Inc.",
          url: "https://themes.shopify.com/themes/cornerstone",
          note: "quantity selector directly on the product card for large catalogues",
        },
        {
          theme: "Poco",
          by: "Webibazaar Templates",
          url: "https://themes.shopify.com/themes/poco",
          note: "quick-add-bulk: − and + quantity on the card, for quick commerce",
        },
      ],
      height: 520,
    },
  ],
}
