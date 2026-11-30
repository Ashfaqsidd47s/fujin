import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "product-details",
  name: "Product details",
  category: "product",
  summary:
    "Description, materials, care and shipping, organised so the page stays short.",
  guidance: [
    "Every closed topic says something useful on its own: a one-line summary such as the dimensions or the delivery time, so many shoppers never need to open it.",
    "The answer most shoppers came for is visible on arrival: the description is open, the first tab is selected, the specifications are in view.",
    "Opening one topic never moves another out from under the pointer. Accordion rows open independently, tab panels share one fixed position, and drawers float above the page.",
    "Facts that are compared are tables or definition lists, not prose: measurements, composition, delivery prices, specifications.",
    "Everything opens from the keyboard and closes with Escape, and focus goes back to the row that opened it.",
    "Motion only shows where content came from: a height change, a sliding underline, a drawer from its edge. Under reduced motion it all happens at once.",
  ],
  variants: [
    {
      id: "accordion",
      name: "Accordion",
      description:
        "Collapsible rows under the buy column, with the description open and a one-line summary on every closed row (dimensions, materials, delivery time), so shoppers get the answer without opening anything. Several rows can be open at once. The default for most product pages.",
      motion:
        "A row opens by height (200ms, ease-out) and its chevron turns 180°. Nothing else moves. Reduced motion: rows open and close instantly.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "an accordion block of accordion rows inside the product information",
        },
        {
          theme: "Cornerstone",
          by: "Fluorescent Design Inc.",
          url: "https://themes.shopify.com/themes/cornerstone",
          note: "collapsible rows for product information (from its documentation)",
        },
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "accordion details on the product page",
        },
        {
          theme: "Futurer",
          by: "Xotiny",
          url: "https://themes.shopify.com/themes/futurer",
          note: "collapsible content rows on the product page",
        },
      ],
      height: 720,
    },
    {
      id: "tabs",
      name: "Tabs",
      description:
        "Benefits, how to use, ingredients and delivery as tabs under the price. Suits products whose details fall into a few parallel topics of similar length, such as skincare; avoid it when one topic is much longer than the rest or when shoppers need to compare two topics side by side.",
      motion:
        "The underline slides to the chosen tab (200ms, ease-out). The panels cross-fade in place: the new one fades in and drifts 8px from the side of the tab that was chosen (250ms, ease-out), the old one fades out (150ms, ease-in). Reduced motion: the underline jumps and panels swap instantly.",
      references: [
        {
          theme: "Avenue",
          by: "Red Plug Design Co.",
          url: "https://themes.shopify.com/themes/avenue",
          note: "description tabs (Description, Details, Returns, About) on the product page",
        },
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "a tab strip that scrolls sideways on phones instead of wrapping",
        },
      ],
      height: 720,
    },
    {
      id: "drawer-rows",
      name: "Drawer rows",
      description:
        "Short rows (size and fit, materials and care, shipping and returns) that each open a drawer with the full story: a fit scale and measurements table, composition and care, delivery prices. The page stays short, the drawer has room for tables, and previous and next buttons let shoppers read every topic without closing it. For fashion and anything with long, structured details.",
      motion:
        "The drawer slides in from the right on desktop and up from the bottom on phones, within thumb reach (300ms in, ease-out; 200ms out, ease-in), over a fading backdrop. Stepping to the previous or next topic slides the new content 12px from that side and fades it in (250ms, ease-out). The row chevron nudges 2px on hover. Reduced motion: the drawer and backdrop appear and leave at once, and topics swap with a short fade and no slide.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "a popup-link block that opens product content in a dialog (a drawer here)",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "product page popups for size charts and similar content",
        },
        {
          theme: "Cornerstone",
          by: "Fluorescent Design Inc.",
          url: "https://themes.shopify.com/themes/cornerstone",
          note: "an information popup for size charts and care guides (from its documentation)",
        },
      ],
      height: 720,
    },
    {
      id: "spec-columns",
      name: "Spec columns",
      description:
        "The product story on the left and a sticky card of grouped specifications on the right, so the numbers stay in view while shoppers read why they matter. Phones get the story first, with a link straight down to the specifications. For electronics, appliances and anything bought on specification; keep the card shorter than the screen.",
      motion:
        "None. The card sticks with native scrolling, so nothing animates on load or while reading. Reduced motion: unchanged.",
      references: [
        {
          theme: "Futurer",
          by: "Xotiny",
          url: "https://themes.shopify.com/themes/futurer",
          note: "specifications as labelled groups of label and value rows (the sticky column is ours)",
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: "specification cards beside product content (Harmony preset)",
        },
        {
          theme: "Avenue",
          by: "Red Plug Design Co.",
          url: "https://themes.shopify.com/themes/avenue",
          note: "spec rows such as material, fit and length in the product details",
        },
      ],
      height: 720,
    },
  ],
}
