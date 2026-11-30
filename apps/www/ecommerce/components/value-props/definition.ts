import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "value-props",
  name: "Value props",
  category: "sections",
  summary:
    "The short row of promises (shipping, returns, materials) that answers objections early.",
  guidance: [
    "Every promise is specific and true for this store (a threshold, a window, a material), never a generic 'premium quality'; three or four is enough.",
    "Icons are decorative and hidden from screen readers; the words carry the meaning and work on their own.",
    "Figures say where they come from, and only the final figure is ever announced, not the counting.",
    "Anything that moves on its own has a visible pause control and holds still under the pointer; under reduced motion it does not move at all and every promise is shown in full.",
    "Entrances play once, in under a second, and reserve their space, so nothing shifts while they arrive.",
  ],
  variants: [
    {
      id: "icon-row",
      name: "Icon row",
      description:
        "Three or four promises, each an icon, a short title and one line of detail, in a quiet band under the hero. The default for answering the usual objections (delivery, returns, materials, repair) before a shopper has to look for them; on phones it becomes a list with the icon beside the text.",
      motion:
        "The first time the band comes into view each promise rises 16px and fades in (700ms, ease-out), 50ms after the one before, so the row settles in under a second. It never animates again. Reduced motion: no rise; the promises only fade in.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "multicolumn: icon or image columns; scroll reveal runs once, 75ms cascade",
        },
        {
          theme: "Bullet",
          by: "OpenThinking",
          url: "https://themes.shopify.com/themes/bullet",
          note: "gs_guarantee: truck, refresh and coins icons for shipping, returns and payment",
        },
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "icons_row section",
        },
      ],
      height: 480,
    },
    {
      id: "ticker",
      name: "Promise ticker",
      description:
        "Five or six short promises, each with an icon, running in one continuous line across a bordered band. It fits more promises in less height than a row and suits brands with a lively voice; keep every phrase short and self-contained, because nobody reads a moving line twice, and never put anything a shopper must act on (a code, a deadline) in it.",
      motion:
        "A linear, seamless loop at a calm, constant speed (one run every 55s, roughly 35px a second); the edges fade into the band. Hovering holds it still, and the pause button stops it until pressed again. Reduced motion: there is no ticker; the same promises sit still, wrapped and centred, and the pause button is not shown.",
      references: [
        {
          theme: "Tokyo",
          by: "Truly Fine Pixels",
          url: "https://themes.shopify.com/themes/tokyo",
          note: "scrolling_elements: an icon-and-text USP ticker (top rated, best seller, free shipping, easy returns)",
        },
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "marquee-band with an explicit play/pause toggle",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "marquee animation exists only under prefers-reduced-motion: no-preference",
        },
      ],
      height: 480,
    },
    {
      id: "count-up-stats",
      name: "Count-up figures",
      description:
        "Three or four figures from the store's own records (orders shipped, repair turnaround, rating, reach), each with a plain label and a line saying where the numbers come from. For brands whose track record is the argument; use only figures the store can stand behind and say their source, never a survey of 32 people dressed up as a fact.",
      motion:
        "The first time a figure is mostly in view it counts up from zero to its value over 1.2s (ease-out, so it slows into the final number). The final figure is laid out invisibly underneath, so the counting never shifts the layout, and screen readers only ever hear the final figure. It never runs again. Reduced motion: the final figures are shown immediately.",
      references: [
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "gsp-counter: count-up figures with start, end, decimals and duration",
        },
        {
          theme: "Ignite",
          by: "Benchmark Themes",
          url: "https://themes.shopify.com/themes/ignite",
          note: "Peak preset, stats section: an animated stat-counter for products sold and territories",
        },
      ],
      height: 480,
    },
  ],
}
