import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "announcement-bar",
  name: "Announcement bar",
  category: "navigation",
  summary:
    "The thin strip above the header for shipping thresholds, sale deadlines and store utilities.",
  guidance: [
    "Anything that moves on its own can be paused: by a visible button, by hovering and by keyboard focus (WCAG 2.2.2).",
    "Automatic rotation is not announced to screen readers; a message is only read out when the shopper asks for it.",
    "Dismissing the bar collapses its height gradually, so the page never jumps under the pointer.",
    "Reduced motion stops rotation and tickers entirely and leaves the first message in place.",
    "Every control is at least 24 by 24 pixels, even in a 36 pixel bar.",
  ],
  variants: [
    {
      id: "rotating",
      name: "Rotating messages",
      description:
        "Two to four messages take turns, each sliding up to replace the last. The default choice when a store has more to say than fits on one line: arrows let shoppers step through at their own pace.",
      motion:
        "Every 5s the current message slides up and out while the next rises in (400ms, ease-in-out). Stepping backwards reverses the direction. Hover, focus or the pause button holds rotation. Reduced motion: no rotation; arrows swap messages with a fade.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "multiple announcements with previous/next arrows and optional auto-rotate",
        },
      ],
      height: 420,
    },
    {
      id: "marquee",
      name: "Marquee ticker",
      description:
        "All messages run in one continuous line. It suits bold, promotional brands and short phrases; avoid it for anything a shopper must read in full, such as a discount code.",
      motion:
        "A linear, seamless loop at a constant, readable speed (about 50px per second). Pauses under the pointer and with the pause button. Edges fade into the bar. Reduced motion: the track stands still.",
      references: [
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "a ticker with a 44px pause toggle that carries aria-pressed, the model for this variant",
        },
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "announcement ticker with a pause-on-hover option and a two-row variant",
        },
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "a marquee section placed above the header",
        },
      ],
      height: 420,
    },
    {
      id: "countdown",
      name: "Sale countdown",
      description:
        "A deadline with a live timer, a one-tap discount code and a dismiss button. Use it for a real, dated campaign; a countdown that resets on every visit teaches shoppers to ignore it.",
      motion:
        "Digits roll upward as they change (400ms, ease-out); only the digits that changed move. The copy icon swaps to a tick with a quick scale-and-fade (150ms). Dismissing collapses the bar's height (400ms, ease-in-out). Reduced motion: digits and icon swap without movement.",
      references: [
        {
          theme: "Volume",
          by: "Staylime",
          url: "https://themes.shopify.com/themes/volume",
          note: "a product-drop countdown inside the announcement bar",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "a countdown offered as a header-bar variant, marked up with role=timer",
        },
      ],
      height: 420,
    },
    {
      id: "utility",
      name: "Utility bar",
      description:
        "A quieter three-column strip: store links on the left, a message in the centre and the country and currency selector on the right. For stores selling in several markets, where these utilities would otherwise crowd the header.",
      motion:
        "The centre message crossfades every 6s (400ms) and holds while hovered. The market menu scales and fades in from its trigger; its chevron turns 180°. Reduced motion: the message does not change on its own.",
      references: [
        {
          theme: "Foodie",
          by: "We are Underground",
          url: "https://themes.shopify.com/themes/foodie",
          note: "a three-column top bar with a currency picker",
        },
        {
          theme: "Poco",
          by: "Webibazaar Templates",
          url: "https://themes.shopify.com/themes/poco",
          note: "social links, an offer and the country selector in one strip",
        },
        {
          theme: "Tokyo",
          by: "Truly Fine Pixels",
          url: "https://themes.shopify.com/themes/tokyo",
          note: "a contact bar with phone, opening hours and address",
        },
      ],
      height: 420,
    },
  ],
}
